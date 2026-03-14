// MCP client initialization and execution (server-side only)
// Uses @modelcontextprotocol/sdk for HTTP transport connections

import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {SSEClientTransport} from '@modelcontextprotocol/sdk/client/sse.js';

// Service-specific MCP server endpoints
// In production, these would be configurable per deployment
const MCP_SERVER_URLS: Record<string, string> = {
  github: 'https://mcp.github.com/sse',
  jira: 'https://mcp.atlassian.com/sse',
  figma: 'https://mcp.figma.com/sse',
  googlecalendar: 'https://mcp.googleapis.com/calendar/sse',
};

export interface MCPCallResult {
  service: string;
  action: string;
  params: Record<string, unknown>;
  result: unknown;
  duration_ms: number;
}

/**
 * Initialize an MCP client for a specific service.
 * Per-request lifecycle: create, use, dispose.
 */
async function createMCPClient(
  serviceName: string,
  credentials: Record<string, unknown>,
): Promise<Client> {
  const serverUrl = MCP_SERVER_URLS[serviceName];

  if (!serverUrl) {
    throw new Error(`Unsupported MCP service: ${serviceName}`);
  }

  const client = new Client(
    {
      name: `mcp-agent-${serviceName}`,
      version: '1.0.0',
    },
    {
      capabilities: {},
    },
  );

  const url = new URL(serverUrl);

  // Add credentials as headers for authentication
  const token = (credentials.token ?? credentials.api_key ?? credentials.access_token) as string;
  const headers: Record<string, string> = {};

  if (serviceName === 'github') {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (serviceName === 'jira') {
    const email = credentials.email as string;
    headers['Authorization'] = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
  } else if (serviceName === 'figma') {
    headers['X-FIGMA-TOKEN'] = token;
  } else if (serviceName === 'googlecalendar') {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const transport = new SSEClientTransport(url, {
    requestInit: {headers},
  });

  await client.connect(transport);
  return client;
}

/**
 * Execute an MCP tool call against a specific service.
 * Handles client lifecycle: create -> execute -> dispose.
 */
export async function executeMCPCall(
  serviceName: string,
  query: string,
  credentials: Record<string, unknown>,
): Promise<MCPCallResult> {
  const startTime = Date.now();
  let client: Client | null = null;

  try {
    client = await createMCPClient(serviceName, credentials);

    // List available tools from the MCP server
    const {tools} = await client.listTools();

    if (!tools || tools.length === 0) {
      throw new Error(`No tools available for ${serviceName}`);
    }

    // Select the most relevant tool based on the query
    // For MVP, use the first available tool that matches the action
    const tool = selectTool(tools, query, serviceName);

    // Execute the tool
    const result = await client.callTool({
      name: tool.name,
      arguments: extractParams(query, serviceName),
    });

    const duration_ms = Date.now() - startTime;

    return {
      service: serviceName,
      action: tool.name,
      params: extractParams(query, serviceName),
      result: result.content,
      duration_ms,
    };
  } catch (error) {
    const duration_ms = Date.now() - startTime;
    throw Object.assign(
      new Error(
        `MCP call failed for ${serviceName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      ),
      {duration_ms, service: serviceName},
    );
  } finally {
    if (client) {
      try {
        await client.close();
      } catch {
        // Ignore close errors
      }
    }
  }
}

interface MCPTool {
  name: string;
  description?: string;
}

/**
 * Select the most appropriate tool from available MCP tools based on the query.
 */
function selectTool(
  tools: MCPTool[],
  query: string,
  serviceName: string,
): MCPTool {
  const lowerQuery = query.toLowerCase();

  // Try to match tool by name/description relevance
  const scored = tools.map((tool) => {
    let score = 0;
    const toolName = tool.name.toLowerCase();
    const toolDesc = (tool.description ?? '').toLowerCase();

    // Check for action keywords in the query
    if (lowerQuery.includes('create') || lowerQuery.includes('add') || lowerQuery.includes('new')) {
      if (toolName.includes('create') || toolDesc.includes('create')) score += 10;
    }
    if (lowerQuery.includes('update') || lowerQuery.includes('edit') || lowerQuery.includes('modify')) {
      if (toolName.includes('update') || toolDesc.includes('update')) score += 10;
    }
    if (lowerQuery.includes('delete') || lowerQuery.includes('remove')) {
      if (toolName.includes('delete') || toolDesc.includes('delete')) score += 10;
    }
    if (lowerQuery.includes('list') || lowerQuery.includes('get') || lowerQuery.includes('show')) {
      if (toolName.includes('list') || toolName.includes('get')) score += 10;
    }

    // Service-specific keyword matching
    if (serviceName === 'github') {
      if (lowerQuery.includes('issue') && toolName.includes('issue')) score += 5;
      if (lowerQuery.includes('pr') || lowerQuery.includes('pull request')) {
        if (toolName.includes('pull') || toolName.includes('pr')) score += 5;
      }
    } else if (serviceName === 'jira') {
      if (lowerQuery.includes('ticket') && toolName.includes('issue')) score += 5;
    } else if (serviceName === 'googlecalendar') {
      if (lowerQuery.includes('event') || lowerQuery.includes('meeting')) {
        if (toolName.includes('event') || toolName.includes('calendar')) score += 5;
      }
    }

    return {tool, score};
  });

  scored.sort((a, b) => b.score - a.score);

  // Return highest scored tool, or first tool if no matches
  return scored[0].tool;
}

/**
 * Extract parameters from the query for the MCP tool call.
 * Basic extraction for MVP - future versions could use LLM parsing.
 */
function extractParams(
  query: string,
  serviceName: string,
): Record<string, unknown> {
  const params: Record<string, unknown> = {};

  // Extract quoted strings as titles/descriptions
  const quotedMatch = query.match(/"([^"]+)"|'([^']+)'/);
  if (quotedMatch) {
    const quoted = quotedMatch[1] ?? quotedMatch[2];
    if (serviceName === 'github' || serviceName === 'jira') {
      params.title = quoted;
    } else if (serviceName === 'googlecalendar') {
      params.summary = quoted;
    } else {
      params.name = quoted;
    }
  }

  // Extract "titled X" or "called X" patterns
  const titledMatch = query.match(/titled\s+"?([^"]+)"?/i);
  if (titledMatch) {
    params.title = titledMatch[1].trim();
  }

  return params;
}
