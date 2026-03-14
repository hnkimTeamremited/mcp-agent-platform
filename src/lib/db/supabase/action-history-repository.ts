import type { SupabaseClient } from '@supabase/supabase-js';
import type { IActionHistoryRepository } from '../interfaces';
import type { ActionHistory, CreateHistoryData } from '../types';
import { getServiceClient } from './client';

export class SupabaseActionHistoryRepository implements IActionHistoryRepository {
  private client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getServiceClient();
  }

  async getHistoryByUserId(
    userId: string,
    limit: number,
    offset = 0,
  ): Promise<ActionHistory[]> {
    const { data, error } = await this.client
      .from('action_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new Error(`Failed to get action history: ${error.message}`);
    }

    return (data ?? []) as ActionHistory[];
  }

  async createHistoryEntry(data: CreateHistoryData): Promise<ActionHistory> {
    const { data: created, error } = await this.client
      .from('action_history')
      .insert({
        user_id: data.user_id,
        agent_config_id: data.agent_config_id ?? null,
        query: data.query,
        executed_actions: data.executed_actions,
        status: data.status,
        error_message: data.error_message ?? null,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create history entry: ${error.message}`);
    }

    return created as ActionHistory;
  }
}
