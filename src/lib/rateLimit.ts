/**
 * Small in-memory fixed-window rate limiter.
 *
 * Every /api/plan-itinerary call spends Gemini quota, so a single client should not
 * be able to drain it by hammering the endpoint. This is per-process memory, which is
 * enough for one server instance; a multi-instance deployment would need a shared store.
 */
export interface RateLimitDecision {
  allowed: boolean;
  /** Requests left in the current window (0 when blocked). */
  remaining: number;
  /** Seconds until the current window resets (>= 1 when blocked). */
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  /** Max requests per key in one window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
  /** Clock override for tests. */
  now?: () => number;
}

export class FixedWindowRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;
  private readonly windows = new Map<string, { start: number; count: number }>();

  constructor({ limit, windowMs, now = Date.now }: RateLimiterOptions) {
    if (!Number.isInteger(limit) || limit < 1) {
      throw new RangeError(`limit must be a positive integer, got ${limit}`);
    }
    if (!(windowMs > 0)) {
      throw new RangeError(`windowMs must be positive, got ${windowMs}`);
    }
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  /** Records one request for `key` and says whether it may proceed. */
  hit(key: string): RateLimitDecision {
    const t = this.now();
    let w = this.windows.get(key);
    if (!w || t - w.start >= this.windowMs) {
      w = { start: t, count: 0 };
      this.windows.set(key, w);
      this.prune(t);
    }
    const retryAfterSeconds = Math.max(1, Math.ceil((w.start + this.windowMs - t) / 1000));
    if (w.count >= this.limit) {
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }
    w.count += 1;
    return { allowed: true, remaining: this.limit - w.count, retryAfterSeconds };
  }

  /** Number of keys currently tracked (exposed for tests). */
  get size(): number {
    return this.windows.size;
  }

  /** Drops expired windows so memory does not grow with every distinct client. */
  private prune(t: number): void {
    for (const [key, w] of this.windows) {
      if (t - w.start >= this.windowMs) this.windows.delete(key);
    }
  }
}

/** Reads a positive integer from an env value, falling back to `fallback`. */
export function positiveIntFromEnv(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}
