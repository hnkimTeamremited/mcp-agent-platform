// Natural language query parser with synonym matching
// Maps user queries to target MCP services with confidence scoring

interface ServiceKeywords {
  keywords: string[];
  confidence: { exact: number; synonym: number };
}

const SERVICE_SYNONYMS: Record<string, ServiceKeywords> = {
  github: {
    keywords: [
      'create issue',
      'open issue',
      'file issue',
      'make issue',
      'add issue',
      'new issue',
      'github issue',
      'close issue',
      'list issues',
      'pull request',
      'create pr',
      'open pr',
      'merge pr',
      'github',
    ],
    confidence: { exact: 1.0, synonym: 0.8 },
  },
  jira: {
    keywords: [
      'create ticket',
      'update ticket',
      'modify ticket',
      'change ticket',
      'edit ticket',
      'jira ticket',
      'add ticket',
      'new ticket',
      'close ticket',
      'assign ticket',
      'move ticket',
      'jira',
    ],
    confidence: { exact: 1.0, synonym: 0.8 },
  },
  googlecalendar: {
    keywords: [
      'add event',
      'create event',
      'schedule meeting',
      'calendar event',
      'book time',
      'new meeting',
      'schedule event',
      'set up meeting',
      'plan meeting',
      'google calendar',
      'calendar',
    ],
    confidence: { exact: 1.0, synonym: 0.8 },
  },
  figma: {
    keywords: [
      'update design',
      'figma',
      'design file',
      'modify figma',
      'get design',
      'list components',
      'export design',
      'figma file',
      'design components',
      'design styles',
    ],
    confidence: { exact: 1.0, synonym: 0.8 },
  },
};

export interface ParsedQuery {
  services: string[];
  confidence: number;
  matchedKeywords: Array<{ service: string; keyword: string; confidence: number }>;
}

/**
 * Parse a natural language query to determine which MCP services to invoke.
 * Supports multi-service queries split by "and".
 */
export function parseQuery(query: string): ParsedQuery {
  const lowerQuery = query.toLowerCase().trim();
  const matchedKeywords: Array<{ service: string; keyword: string; confidence: number }> = [];

  // Split by "and" to detect multi-service queries
  const parts = lowerQuery.split(/\s+and\s+/);

  for (const part of parts) {
    const trimmedPart = part.trim();

    for (const [service, config] of Object.entries(SERVICE_SYNONYMS)) {
      for (const keyword of config.keywords) {
        if (trimmedPart.includes(keyword)) {
          // Check if it's an exact match (whole part matches keyword)
          const isExact = trimmedPart === keyword;
          matchedKeywords.push({
            service,
            keyword,
            confidence: isExact ? config.confidence.exact : config.confidence.synonym,
          });
          break; // Only match first keyword per service per part
        }
      }
    }
  }

  // Deduplicate services, keeping highest confidence per service
  const serviceConfidence = new Map<string, number>();
  for (const match of matchedKeywords) {
    const existing = serviceConfidence.get(match.service) ?? 0;
    if (match.confidence > existing) {
      serviceConfidence.set(match.service, match.confidence);
    }
  }

  const services = [...serviceConfidence.keys()];
  const avgConfidence =
    services.length > 0
      ? [...serviceConfidence.values()].reduce((sum, c) => sum + c, 0) / services.length
      : 0;

  return {
    services,
    confidence: avgConfidence,
    matchedKeywords,
  };
}
