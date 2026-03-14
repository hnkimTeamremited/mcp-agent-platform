// Helper functions for encrypting/decrypting MCP credentials using user's DEK

import { encryptCredentials, decryptCredentials } from './encryption';
import { getUserDEK } from './key-derivation';
import type { User } from './db/types';

const MASTER_KEK = process.env.MASTER_KEK;

function getMasterKEK(): string {
  if (!MASTER_KEK) {
    throw new Error('MASTER_KEK environment variable is not set');
  }
  return MASTER_KEK;
}

type UserWithDEK = Pick<User, 'encrypted_dek' | 'dek_iv' | 'dek_salt'>;

async function resolveUserDEK(user: UserWithDEK): Promise<string> {
  if (!user.encrypted_dek || !user.dek_iv || !user.dek_salt) {
    throw new Error('User encryption keys not initialized');
  }

  return getUserDEK(
    getMasterKEK(),
    user.encrypted_dek,
    user.dek_iv,
    user.dek_salt,
  );
}

/**
 * Encrypt MCP service credentials for storage.
 * Retrieves the user's DEK from their encrypted storage, then uses it
 * to encrypt the service credentials.
 */
export async function encryptMCPCredentials(
  user: UserWithDEK,
  credentials: Record<string, unknown>,
): Promise<{ encrypted: string; iv: string }> {
  const dek = await resolveUserDEK(user);
  return encryptCredentials(credentials, dek);
}

/**
 * Decrypt MCP service credentials for use.
 * Only called server-side in API routes. Plaintext credentials are
 * never persisted and are disposed after the MCP call completes.
 */
export async function decryptMCPCredentials(
  user: UserWithDEK,
  encryptedCredentials: string,
  credentialIV: string,
): Promise<Record<string, unknown>> {
  const dek = await resolveUserDEK(user);
  return decryptCredentials(encryptedCredentials, credentialIV, dek);
}
