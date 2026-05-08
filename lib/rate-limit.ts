import { NextRequest, NextResponse } from 'next/server';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export function rateLimit(
  req: NextRequest,
  limit: number = 5,
  windowMs: number = 60 * 1000 // 1 minute
) {
  // Try to get IP from x-forwarded-for header or fallback to 'anonymous'
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
  const now = Date.now();
  const windowStart = now - windowMs;

  // Clean up old entries
  Object.keys(store).forEach((key) => {
    if (store[key].resetTime < windowStart) {
      delete store[key];
    }
  });

  // Initialize or get current count
  if (!store[ip]) {
    store[ip] = {
      count: 0,
      resetTime: now + windowMs,
    };
  }

  // Increment count
  store[ip].count++;

  // Check if rate limit exceeded
  if (store[ip].count > limit) {
    return {
      success: false,
      limit,
      remaining: 0,
      reset: store[ip].resetTime,
    };
  }

  return {
    success: true,
    limit,
    remaining: limit - store[ip].count,
    reset: store[ip].resetTime,
  };
} 