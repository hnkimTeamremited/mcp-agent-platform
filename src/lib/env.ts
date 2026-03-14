// Environment variable validation - fails fast on missing required vars

const requiredServerVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'MASTER_KEK',
] as const;

const requiredPublicVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
] as const;

export function validateServerEnv(): void {
  const missing: string[] = [];

  for (const key of requiredServerVars) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  // Validate MASTER_KEK is valid hex of correct length (32 bytes = 64 hex chars)
  const kek = process.env.MASTER_KEK!;
  if (!/^[0-9a-fA-F]{64}$/.test(kek)) {
    throw new Error(
      'MASTER_KEK must be a 64-character hex string (32 bytes)',
    );
  }
}

export function validatePublicEnv(): void {
  const missing: string[] = [];

  for (const key of requiredPublicVars) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required public environment variables: ${missing.join(', ')}`,
    );
  }
}

export function getEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    masterKEK: process.env.MASTER_KEK!,
  } as const;
}
