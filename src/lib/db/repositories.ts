// Repository factory - single entry point for all database operations.
// API routes import from here, never from @supabase/supabase-js directly.
// To swap database backends, replace the adapter implementations below.

import type {
  IUserRepository,
  IMCPConnectionRepository,
  IAgentConfigRepository,
  IActionHistoryRepository,
  IRateLimitRepository,
} from './interfaces';
import { SupabaseUserRepository } from './supabase/user-repository';
import { SupabaseMCPConnectionRepository } from './supabase/mcp-connection-repository';
import { SupabaseAgentConfigRepository } from './supabase/agent-config-repository';
import { SupabaseActionHistoryRepository } from './supabase/action-history-repository';
import { SupabaseRateLimitRepository } from './supabase/rate-limit-repository';

export function getUserRepository(): IUserRepository {
  return new SupabaseUserRepository();
}

export function getMCPConnectionRepository(): IMCPConnectionRepository {
  return new SupabaseMCPConnectionRepository();
}

export function getAgentConfigRepository(): IAgentConfigRepository {
  return new SupabaseAgentConfigRepository();
}

export function getActionHistoryRepository(): IActionHistoryRepository {
  return new SupabaseActionHistoryRepository();
}

export function getRateLimitRepository(): IRateLimitRepository {
  return new SupabaseRateLimitRepository();
}
