// AES-256-GCM encryption/decryption for MCP credentials using user's DEK

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

export function encryptCredentials(
  credentials: Record<string, unknown>,
  dek: string,
): { encrypted: string; iv: string } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = Buffer.from(dek, 'hex');
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const plaintext = JSON.stringify(credentials);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf-8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  // Store ciphertext + authTag together
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    encrypted: combined.toString('hex'),
    iv: iv.toString('hex'),
  };
}

export function decryptCredentials(
  encrypted: string,
  iv: string,
  dek: string,
): Record<string, unknown> {
  const encryptedBuffer = Buffer.from(encrypted, 'hex');
  const key = Buffer.from(dek, 'hex');

  // Split ciphertext and auth tag
  const ciphertext = encryptedBuffer.subarray(0, encryptedBuffer.length - AUTH_TAG_LENGTH);
  const authTag = encryptedBuffer.subarray(encryptedBuffer.length - AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(authTag);

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString('utf-8');

  return JSON.parse(plaintext) as Record<string, unknown>;
}
