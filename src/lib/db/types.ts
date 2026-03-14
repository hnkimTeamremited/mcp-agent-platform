// Database entity types used across the application

export interface User {
  id: string;
  email: string;
  encrypted_dek: string | null;
  dek_iv: string | null;
  dek_salt: string | null;
  created_at: string;
}

export interface MCPConnection {
  id: string;
  user_id: string;
  service_name: string;
  encrypted_credentials: string;
  encryption_iv: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateConnectionData {
  user_id: string;
  service_name: string;
  encrypted_credentials: string;
  encryption_iv: string;
}

export interface AgentConfig {
  id: string;
  user_id: string;
  name: string;
  system_prompt: string | null;
  allowed_services: string[];
  is_default: boolean;
  created_at: string;
}

export interface CreateAgentConfigData {
  user_id: string;
  name: string;
  system_prompt?: string;
  allowed_services: string[];
  is_default?: boolean;
}

export interface ActionHistory {
  id: string;
  user_id: string;
  agent_config_id: string | null;
  query: string;
  executed_actions: ExecutedAction[];
  status: 'success' | 'partial' | 'failed';
  error_message: string | null;
  created_at: string;
}

export interface ExecutedAction {
  service: string;
  action: string;
  params: Record<string, unknown>;
  result: unknown;
  duration_ms: number;
}

export interface CreateHistoryData {
  user_id: string;
  agent_config_id?: string;
  query: string;
  executed_actions: ExecutedAction[];
  status: 'success' | 'partial' | 'failed';
  error_message?: string;
}

export interface RateLimit {
  id: string;
  user_id: string;
  endpoint: string;
  count: number;
  window_start: string;
  created_at: string;
}
