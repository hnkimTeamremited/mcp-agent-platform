// Vendor-agnostic database repository interfaces
// All database operations go through these interfaces to reduce lock-in.
// To migrate from Supabase, implement new adapters without changing consumers.

import type {
  User,
  MCPConnection,
  CreateConnectionData,
  AgentConfig,
  CreateAgentConfigData,
  ActionHistory,
  CreateHistoryData,
} from './types';

export interface IUserRepository {
  getUserById(id: string): Promise<User | null>;
  updateUserDEK(
    id: string,
    encryptedDEK: string,
    dekIV: string,
    dekSalt: string,
  ): Promise<void>;
}

export interface IMCPConnectionRepository {
  getConnectionsByUserId(userId: string): Promise<MCPConnection[]>;
  getConnectionById(
    id: string,
    userId: string,
  ): Promise<MCPConnection | null>;
  createConnection(data: CreateConnectionData): Promise<MCPConnection>;
  updateConnection(
    id: string,
    userId: string,
    data: Partial<Pick<MCPConnection, 'encrypted_credentials' | 'encryption_iv' | 'is_active'>>,
  ): Promise<MCPConnection>;
  deleteConnection(id: string, userId: string): Promise<void>;
}

export interface IAgentConfigRepository {
  getConfigsByUserId(userId: string): Promise<AgentConfig[]>;
  getDefaultConfig(userId: string): Promise<AgentConfig | null>;
  createConfig(data: CreateAgentConfigData): Promise<AgentConfig>;
  updateConfig(
    id: string,
    userId: string,
    data: Partial<Pick<AgentConfig, 'name' | 'system_prompt' | 'allowed_services' | 'is_default'>>,
  ): Promise<AgentConfig>;
  deleteConfig(id: string, userId: string): Promise<void>;
}

export interface IActionHistoryRepository {
  getHistoryByUserId(
    userId: string,
    limit: number,
    offset?: number,
  ): Promise<ActionHistory[]>;
  createHistoryEntry(data: CreateHistoryData): Promise<ActionHistory>;
}

export interface IRateLimitRepository {
  checkRateLimit(
    userId: string,
    endpoint: string,
    maxRequests: number,
    windowMs: number,
  ): Promise<{ allowed: boolean; remaining: number; resetAt: Date }>;
  incrementRateLimit(userId: string, endpoint: string): Promise<void>;
}
