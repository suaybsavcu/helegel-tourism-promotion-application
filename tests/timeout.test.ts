import { test } from 'node:test';
import assert from 'node:assert/strict';

import { classifyPlannerError } from '../src/lib/plannerErrors.ts';
import { withTimeout } from '../src/lib/timeout.ts';

test('returns the task result when it finishes in time', async () => {
  const value = await withTimeout(async () => 'ok', 1000);
  assert.equal(value, 'ok');
});

test('rejects with AbortError and aborts the signal when the deadline passes', async () => {
  let seenSignal: AbortSignal | undefined;
  const hanging = (signal: AbortSignal) => {
    seenSignal = signal;
    return new Promise<string>(() => {});
  };
  await assert.rejects(withTimeout(hanging, 20), (err: Error) => {
    assert.equal(err.name, 'AbortError');
    assert.equal(classifyPlannerError(err).code, 'UPSTREAM_TIMEOUT');
    return true;
  });
  assert.equal(seenSignal?.aborted, true);
});

test('task errors propagate unchanged', async () => {
  const boom = new Error('boom');
  await assert.rejects(withTimeout(async () => { throw boom; }, 1000), boom);
});

test('rejects invalid timeouts', async () => {
  await assert.rejects(withTimeout(async () => 1, 0), RangeError);
  await assert.rejects(withTimeout(async () => 1, Number.NaN), RangeError);
});
