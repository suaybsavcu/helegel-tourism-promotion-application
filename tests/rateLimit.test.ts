import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FixedWindowRateLimiter, positiveIntFromEnv } from '../src/lib/rateLimit.ts';

function clock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => { t += ms; } };
}

test('allows up to the limit, then blocks with Retry-After', () => {
  const c = clock();
  const rl = new FixedWindowRateLimiter({ limit: 2, windowMs: 60_000, now: c.now });
  assert.deepEqual(rl.hit('a'), { allowed: true, remaining: 1, retryAfterSeconds: 60 });
  assert.equal(rl.hit('a').allowed, true);
  c.advance(15_000);
  assert.deepEqual(rl.hit('a'), { allowed: false, remaining: 0, retryAfterSeconds: 45 });
});

test('keys are limited independently', () => {
  const rl = new FixedWindowRateLimiter({ limit: 1, windowMs: 1000, now: () => 0 });
  assert.equal(rl.hit('a').allowed, true);
  assert.equal(rl.hit('a').allowed, false);
  assert.equal(rl.hit('b').allowed, true);
});

test('window resets after windowMs and expired keys are pruned', () => {
  const c = clock();
  const rl = new FixedWindowRateLimiter({ limit: 1, windowMs: 1000, now: c.now });
  rl.hit('a');
  rl.hit('b');
  assert.equal(rl.hit('a').allowed, false);
  c.advance(1000);
  assert.equal(rl.hit('a').allowed, true);
  assert.equal(rl.size, 1, 'expired window for b should be pruned');
});

test('rejects invalid configuration', () => {
  assert.throws(() => new FixedWindowRateLimiter({ limit: 0, windowMs: 1000 }), RangeError);
  assert.throws(() => new FixedWindowRateLimiter({ limit: 1.5, windowMs: 1000 }), RangeError);
  assert.throws(() => new FixedWindowRateLimiter({ limit: 1, windowMs: 0 }), RangeError);
});

test('positiveIntFromEnv falls back on missing or invalid values', () => {
  assert.equal(positiveIntFromEnv('5', 10), 5);
  assert.equal(positiveIntFromEnv(undefined, 10), 10);
  assert.equal(positiveIntFromEnv('abc', 10), 10);
  assert.equal(positiveIntFromEnv('-3', 10), 10);
  assert.equal(positiveIntFromEnv('2.5', 10), 10);
});
