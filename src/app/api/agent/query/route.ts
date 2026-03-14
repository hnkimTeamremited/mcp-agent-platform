import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthenticatedUser} from '@/lib/api-auth';
import {parseQuery} from '@/lib/query-parser';
import {checkRateLimit} from '@/lib/rate-limit';
import {executeMCPCall, type MCPCallResult} from '@/lib/mcp-client';
import {decryptMCPCredentials} from '@/lib/mcp-credentials';
import {
  getMCPConnectionRepository,
  getActionHistoryRepository,
} from '@/lib/db/repositories';
import type {ExecutedAction} from '@/lib/db/types';

const MCP_TIMEOUT_MS = 8000;
const RATE_LIMIT_ENDPOINT = '/api/agent/query';

const querySchema = z.object({
  query: z.string().min(1).max(1000),
  agent_config_id: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    // Rate limiting (10 requests per hour)
    const rateLimit = await checkRateLimit(user.id, RATE_LIMIT_ENDPOINT);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {error: 'Rate limit exceeded', message: 'Please try again later.'},
        {
          status: 429,
          headers: {'Retry-After': String(rateLimit.retryAfter ?? 3600)},
        },
      );
    }

    const body = await request.json();
    const parsed = querySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {error: 'Invalid request', details: parsed.error.flatten()},
        {status: 400},
      );
    }

    const {query, agent_config_id} = parsed.data;

    // Parse query to determine target services
    const {services, confidence} = parseQuery(query);

    if (services.length === 0) {
      return NextResponse.json(
        {
          error: 'No matching services',
          message: 'Could not determine which service to use from your query.',
          confidence,
        },
        {status: 400},
      );
    }

    // Fetch user's active MCP connections
    const connRepo = getMCPConnectionRepository();
    const connections = await connRepo.getConnectionsByUserId(user.id);
    const activeConnections = connections.filter((c) => c.is_active);

    // Filter to only services the user has connected
    const availableServices = services.filter((s) =>
      activeConnections.some((c) => c.service_name === s),
    );

    if (availableServices.length === 0) {
      const missingServices = services.filter(
        (s) => !activeConnections.some((c) => c.service_name === s),
      );
      return NextResponse.json(
        {
          error: 'Services not connected',
          message: `The following services are not connected: ${missingServices.join(', ')}`,
          requiredServices: missingServices,
        },
        {status: 400},
      );
    }

    // Decrypt credentials and execute MCP calls in parallel with timeout
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('MCP_TIMEOUT')), MCP_TIMEOUT_MS),
    );

    const mcpCalls = availableServices.map(async (serviceName) => {
      const connection = activeConnections.find(
        (c) => c.service_name === serviceName,
      )!;

      // Decrypt credentials for this service
      const credentials = await decryptMCPCredentials(
        user.dbUser,
        connection.encrypted_credentials,
        connection.encryption_iv,
      );

      return executeMCPCall(serviceName, query, credentials);
    });

    let results: PromiseSettledResult<MCPCallResult>[];

    try {
      // Race between parallel MCP calls and timeout
      results = await Promise.race([
        Promise.allSettled(mcpCalls),
        timeout,
      ]) as PromiseSettledResult<MCPCallResult>[];
    } catch (error) {
      if (error instanceof Error && error.message === 'MCP_TIMEOUT') {
        // Log timeout in action history
        const historyRepo = getActionHistoryRepository();
        await historyRepo.createHistoryEntry({
          user_id: user.id,
          agent_config_id,
          query,
          executed_actions: [],
          status: 'failed',
          error_message: 'Request timed out after 8 seconds',
        });

        return NextResponse.json(
          {
            error: 'Request timeout',
            message: 'MCP calls exceeded 8s limit. Try a simpler query.',
          },
          {status: 504},
        );
      }
      throw error;
    }

    // Process results
    const fulfilled: MCPCallResult[] = [];
    const errors: Array<{service: string; error: string}> = [];

    for (const result of results) {
      if (result.status === 'fulfilled') {
        fulfilled.push(result.value);
      } else {
        const reason = result.reason;
        errors.push({
          service: reason?.service ?? 'unknown',
          error: reason instanceof Error ? reason.message : 'Unknown error',
        });
      }
    }

    const status: 'success' | 'partial' | 'failed' =
      errors.length === 0
        ? 'success'
        : fulfilled.length > 0
          ? 'partial'
          : 'failed';

    // Convert to ExecutedAction format for storage
    const executedActions: ExecutedAction[] = fulfilled.map((r) => ({
      service: r.service,
      action: r.action,
      params: r.params,
      result: r.result,
      duration_ms: r.duration_ms,
    }));

    // Log to action_history
    const historyRepo = getActionHistoryRepository();
    await historyRepo.createHistoryEntry({
      user_id: user.id,
      agent_config_id,
      query,
      executed_actions: executedActions,
      status,
      error_message: errors.length > 0 ? JSON.stringify(errors) : undefined,
    });

    return NextResponse.json({
      success: status !== 'failed',
      status,
      results: fulfilled.map((r) => ({
        service: r.service,
        action: r.action,
        result: r.result,
        duration_ms: r.duration_ms,
      })),
      errors,
      confidence,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({error: 'Unauthorized'}, {status: 401});
    }
    console.error('Agent query error:', error);
    return NextResponse.json(
      {error: 'Internal server error'},
      {status: 500},
    );
  }
}
