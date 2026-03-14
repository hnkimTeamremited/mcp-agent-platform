import type { SupabaseClient } from '@supabase/supabase-js';
import type { IUserRepository } from '../interfaces';
import type { User } from '../types';
import { getServiceClient } from './client';

export class SupabaseUserRepository implements IUserRepository {
  private client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getServiceClient();
  }

  async getUserById(id: string): Promise<User | null> {
    // User profile data stored in a public.user_profiles table
    // that mirrors relevant auth.users fields we need
    const { data, error } = await this.client
      .from('user_profiles')
      .select('id, email, encrypted_dek, dek_salt, dek_iv, created_at')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to get user: ${error.message}`);
    }

    return data as User;
  }

  async updateUserDEK(
    id: string,
    encryptedDEK: string,
    dekIV: string,
    dekSalt: string,
  ): Promise<void> {
    const { error } = await this.client
      .from('user_profiles')
      .update({
        encrypted_dek: encryptedDEK,
        dek_iv: dekIV,
        dek_salt: dekSalt,
      })
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to update user DEK: ${error.message}`);
    }
  }
}
