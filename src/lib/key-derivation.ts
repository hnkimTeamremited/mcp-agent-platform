// KEK/DEK key derivation using Argon2id
// - KEK (Key Encryption Key): master key from environment, encrypts DEKs
// - DEK (Data Encryption Key): per-user key, encrypts credentials

import argon2 from 'argon2';
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const DEK_LENGTH = 32; // 256 bits

/** Generate a random DEK for a new user */
export function generateDEK(): string {
  return crypto.randomBytes(DEK_LENGTH).toString('hex');
}

/** Generate a random salt for key derivation */
export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Derive a 32-byte key from the master KEK and user salt using Argon2id.
 * This derived key is used to encrypt/decrypt the user's DEK.
 */
export async function deriveKeyFromKEK(
  masterKEK: string,
  userSalt: string,
): Promise<Buffer> {
  const saltBuffer = Buffer.from(userSalt, 'hex');

  const hash = await argon2.hash(masterKEK, {
    type: argon2.argon2id,
    salt: saltBuffer,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4,
    hashLength: 32,
    raw: true,
  });

  return Buffer.from(hash);
}

/** Encrypt a user's DEK with a key derived from the master KEK */
export function encryptDEK(
  dek: string,
  derivedKey: Buffer,
): { encryptedDEK: string; iv: string } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, derivedKey, iv);

  const encrypted = Buffer.concat([
    cipher.update(dek, 'utf-8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    encryptedDEK: combined.toString('hex'),
    iv: iv.toString('hex'),
  };
}

/** Decrypt a user's DEK with a key derived from the master KEK */
export function decryptDEK(
  encryptedDEK: string,
  iv: string,
  derivedKey: Buffer,
): string {
  const encryptedBuffer = Buffer.from(encryptedDEK, 'hex');
  const ciphertext = encryptedBuffer.subarray(0, encryptedBuffer.length - AUTH_TAG_LENGTH);
  const authTag = encryptedBuffer.subarray(encryptedBuffer.length - AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    derivedKey,
    Buffer.from(iv, 'hex'),
  );
  decipher.setAuthTag(authTag);

  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString('utf-8');
}

/**
 * High-level helper: encrypt a new user's DEK during signup.
 * Returns encrypted DEK and salt to store in the database.
 */
export async function createUserEncryptionKeys(
  masterKEK: string,
): Promise<{
  dek: string;
  encryptedDEK: string;
  dekIV: string;
  dekSalt: string;
}> {
  const dek = generateDEK();
  const salt = generateSalt();
  const derivedKey = await deriveKeyFromKEK(masterKEK, salt);
  const { encryptedDEK, iv } = encryptDEK(dek, derivedKey);

  return {
    dek,
    encryptedDEK,
    dekIV: iv,
    dekSalt: salt,
  };
}

/**
 * High-level helper: retrieve a user's plaintext DEK.
 * Used during credential encryption/decryption flows.
 */
export async function getUserDEK(
  masterKEK: string,
  encryptedDEK: string,
  dekIV: string,
  dekSalt: string,
): Promise<string> {
  const derivedKey = await deriveKeyFromKEK(masterKEK, dekSalt);
  return decryptDEK(encryptedDEK, dekIV, derivedKey);
}
