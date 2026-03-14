// Supabase client utilities for server-side repository adapters.
// Uses @supabase/supabase-js for service role access (bypasses RLS).
// For user-scoped access (respects RLS), use createClient from @/lib/supabase/server.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let serviceClient: SupabaseClient | null = null;

/**
 * Get a Supabase client using the service role key.
 * This client bypasses RLS and should only be used for system-level
 * operations (rate limiting, user profile updates from API routes).
 */
export function getServiceClient(): SupabaseClient {
  if (serviceClient) return serviceClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables',
    );
  }

  serviceClient = createClient(url, key, {
    auth: { persistSession: false },
  });

  return serviceClient;
}
