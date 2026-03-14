// Rate limiting middleware using the database abstraction layer
// Default: 10 requests per hour per user per endpoint

import {getRateLimitRepository} from './db/repositories';

const DEFAULT_MAX_REQUESTS = 10;
const DEFAULT_WINDOW_MS = 3600000; // 1 hour

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter?: number;
  resetAt: Date;
}

/**
 * Check and increment rate limit for a user/endpoint combination.
 * Returns whether the request is allowed and retry info if not.
 */
export async function checkRateLimit(
  userId: string,
  endpoint: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS,
  windowMs: number = DEFAULT_WINDOW_MS,
): Promise<RateLimitResult> {
  const rateLimitRepo = getRateLimitRepository();

  const {allowed, remaining, resetAt} = await rateLimitRepo.checkRateLimit(
    userId,
    endpoint,
    maxRequests,
    windowMs,
  );

  if (!allowed) {
    const retryAfter = Math.ceil((resetAt.getTime() - Date.now()) / 1000);
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.max(retryAfter, 1),
      resetAt,
    };
  }

  await rateLimitRepo.incrementRateLimit(userId, endpoint);

  return {
    allowed: true,
    remaining: remaining - 1,
    resetAt,
  };
}
