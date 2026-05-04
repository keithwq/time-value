import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export function createRateLimiter(
  maxRequests: number,
  windowMs: number
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || 'unknown';
    const now = Date.now();

    if (!store[key] || now > store[key].resetTime) {
      store[key] = {
        count: 1,
        resetTime: now + windowMs,
      };
      next();
      return;
    }

    if (store[key].count >= maxRequests) {
      res.status(429).json(error(429, 'Too many requests, please try again later'));
      return;
    }

    store[key].count++;
    next();
  };
}

export const authRateLimiter = createRateLimiter(100, 60 * 1000);
export const apiRateLimiter = createRateLimiter(200, 60 * 1000);
export const generateRateLimiter = createRateLimiter(10, 60 * 60 * 1000);
