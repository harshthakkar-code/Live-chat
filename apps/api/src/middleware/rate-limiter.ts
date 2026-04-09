import type { MiddlewareHandler } from "hono";
import { RateLimitError } from "../lib/errors.js";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}, WINDOW_MS);

export const rateLimiter: MiddlewareHandler = async (c, next) => {
  const key = c.req.header("x-user-id") ?? c.req.header("x-forwarded-for") ?? "anonymous";
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    c.header("X-RateLimit-Remaining", String(MAX_REQUESTS - 1));
    return next();
  }

  if (entry.count >= MAX_REQUESTS) {
    throw new RateLimitError();
  }

  entry.count++;
  c.header("X-RateLimit-Remaining", String(MAX_REQUESTS - entry.count));
  return next();
};
