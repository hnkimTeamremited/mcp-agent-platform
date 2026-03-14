import type { SupabaseClient } from '@supabase/supabase-js';
import type { IRateLimitRepository } from '../interfaces';
import { getServiceClient } from './client';

const DEFAULT_MAX_REQUESTS = 10;
const DEFAULT_WINDOW_MS = 3600000; // 1 hour

export class SupabaseRateLimitRepository implements IRateLimitRepository {
  private client: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.client = client ?? getServiceClient();
  }

  async checkRateLimit(
    userId: string,
    endpoint: string,
    maxRequests: number = DEFAULT_MAX_REQUESTS,
    windowMs: number = DEFAULT_WINDOW_MS,
  ): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const windowStart = new Date(Date.now() - windowMs);

    const { data, error } = await this.client
      .from('rate_limits')
      .select('count, window_start')
      .eq('user_id', userId)
      .eq('endpoint', endpoint)
      .gte('window_start', windowStart.toISOString())
      .order('window_start', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to check rate limit: ${error.message}`);
    }

    if (!data) {
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetAt: new Date(Date.now() + windowMs),
      };
    }

    const currentCount = data.count;
    const resetAt = new Date(new Date(data.window_start).getTime() + windowMs);

    return {
      allowed: currentCount < maxRequests,
      remaining: Math.max(0, maxRequests - currentCount),
      resetAt,
    };
  }

  async incrementRateLimit(userId: string, endpoint: string): Promise<void> {
    const windowMs = DEFAULT_WINDOW_MS;
    const windowStart = new Date(Date.now() - windowMs);

    // Try to update existing window
    const { data: existing } = await this.client
      .from('rate_limits')
      .select('id, count')
      .eq('user_id', userId)
      .eq('endpoint', endpoint)
      .gte('window_start', windowStart.toISOString())
      .order('window_start', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      const { error } = await this.client
        .from('rate_limits')
        .update({ count: existing.count + 1 })
        .eq('id', existing.id);

      if (error) {
        throw new Error(`Failed to increment rate limit: ${error.message}`);
      }
    } else {
      // Create new window
      const { error } = await this.client
        .from('rate_limits')
        .insert({
          user_id: userId,
          endpoint,
          count: 1,
          window_start: new Date().toISOString(),
        });

      if (error) {
        throw new Error(`Failed to create rate limit entry: ${error.message}`);
      }
    }
  }
}
