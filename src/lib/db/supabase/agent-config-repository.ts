import type { SupabaseClient } from '@supabase/supabase-js';
import type { IAgentConfigRepository } from '../interfaces';
import type { AgentConfig, CreateAgentConfigData } from '../types';
import { getServiceClient } from './client';

export class SupabaseAgentConfigRepository implements IAgentConfigRepository {
  private client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getServiceClient();
  }

  async getConfigsByUserId(userId: string): Promise<AgentConfig[]> {
    const { data, error } = await this.client
      .from('agent_configs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get agent configs: ${error.message}`);
    }

    return (data ?? []) as AgentConfig[];
  }

  async getDefaultConfig(userId: string): Promise<AgentConfig | null> {
    const { data, error } = await this.client
      .from('agent_configs')
      .select('*')
      .eq('user_id', userId)
      .eq('is_default', true)
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to get default config: ${error.message}`);
    }

    return (data as AgentConfig) ?? null;
  }

  async createConfig(data: CreateAgentConfigData): Promise<AgentConfig> {
    const { data: created, error } = await this.client
      .from('agent_configs')
      .insert({
        user_id: data.user_id,
        name: data.name,
        system_prompt: data.system_prompt ?? null,
        allowed_services: data.allowed_services,
        is_default: data.is_default ?? false,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create agent config: ${error.message}`);
    }

    return created as AgentConfig;
  }

  async updateConfig(
    id: string,
    userId: string,
    data: Partial<Pick<AgentConfig, 'name' | 'system_prompt' | 'allowed_services' | 'is_default'>>,
  ): Promise<AgentConfig> {
    const { data: updated, error } = await this.client
      .from('agent_configs')
      .update(data)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update agent config: ${error.message}`);
    }

    return updated as AgentConfig;
  }

  async deleteConfig(id: string, userId: string): Promise<void> {
    const { error } = await this.client
      .from('agent_configs')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete agent config: ${error.message}`);
    }
  }
}
