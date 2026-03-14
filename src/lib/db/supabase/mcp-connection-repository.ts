import type { SupabaseClient } from '@supabase/supabase-js';
import type { IMCPConnectionRepository } from '../interfaces';
import type { MCPConnection, CreateConnectionData } from '../types';
import { getServiceClient } from './client';

export class SupabaseMCPConnectionRepository implements IMCPConnectionRepository {
  private client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getServiceClient();
  }

  async getConnectionsByUserId(userId: string): Promise<MCPConnection[]> {
    const { data, error } = await this.client
      .from('mcp_connections')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get connections: ${error.message}`);
    }

    return (data ?? []) as MCPConnection[];
  }

  async getConnectionById(
    id: string,
    userId: string,
  ): Promise<MCPConnection | null> {
    const { data, error } = await this.client
      .from('mcp_connections')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to get connection: ${error.message}`);
    }

    return data as MCPConnection;
  }

  async createConnection(data: CreateConnectionData): Promise<MCPConnection> {
    const { data: created, error } = await this.client
      .from('mcp_connections')
      .insert({
        user_id: data.user_id,
        service_name: data.service_name,
        encrypted_credentials: data.encrypted_credentials,
        encryption_iv: data.encryption_iv,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create connection: ${error.message}`);
    }

    return created as MCPConnection;
  }

  async updateConnection(
    id: string,
    userId: string,
    data: Partial<Pick<MCPConnection, 'encrypted_credentials' | 'encryption_iv' | 'is_active'>>,
  ): Promise<MCPConnection> {
    const { data: updated, error } = await this.client
      .from('mcp_connections')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update connection: ${error.message}`);
    }

    return updated as MCPConnection;
  }

  async deleteConnection(id: string, userId: string): Promise<void> {
    const { error } = await this.client
      .from('mcp_connections')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete connection: ${error.message}`);
    }
  }
}
