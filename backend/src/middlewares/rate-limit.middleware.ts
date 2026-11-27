import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message: string;
  keyPrefix: string;
}

const stores = new Map<string, Map<string, RateLimitEntry>>();

/**
 * In-memory sliding-window rate limiter middleware.
 * Used to protect login, checkout, and QR scan endpoints against brute-force or flooding.
 */
export const createRateLimiter = (options: RateLimitOptions) => {
  const store = new Map<string, RateLimitEntry>();
  stores.set(options.keyPrefix, store);

  // Periodic cleanup of expired entries every 5 minutes
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const identifier = req.user?.userId ? `user:${req.user.userId}` : `ip:${req.ip || 'unknown'}`;
    const key = `${options.keyPrefix}:${identifier}`;
    const now = Date.now();

    const existing = store.get(key);
    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + options.windowMs });
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(options.maxRequests - 1));
      return next();
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return next(new AppError(options.message, 429));
    }

    existing.count += 1;
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(options.maxRequests - existing.count));
    next();
  };
};

export const loginRateLimiter = createRateLimiter({
  keyPrefix: 'login',
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 15,
  message: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.',
});

export const checkoutRateLimiter = createRateLimiter({
  keyPrefix: 'checkout',
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10,
  message: 'Terlalu banyak permintaan checkout. Silakan tunggu 1 menit.',
});

export const scanRateLimiter = createRateLimiter({
  keyPrefix: 'scan',
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 120,
  message: 'Terlalu banyak permintaan scan dalam 1 menit.',
});

export const publicRateLimiter = createRateLimiter({
  keyPrefix: 'public',
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60,
  message: 'Terlalu banyak permintaan ke endpoint publik. Silakan coba lagi sebentar.',
});
