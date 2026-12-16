import { test } from 'node:test';
import assert from 'node:assert/strict';

import { classifyPlannerError } from '../src/lib/plannerErrors.ts';

test('quota errors map to 429 by status or message', () => {
  assert.equal(classifyPlannerError(Object.assign(new Error('x'), { status: 429 })).code, 'UPSTREAM_RATE_LIMITED');
  const r = classifyPlannerError(new Error('got status: RESOURCE_EXHAUSTED for project 1234'));
  assert.equal(r.status, 429);
  assert.equal(r.code, 'UPSTREAM_RATE_LIMITED');
});

test('rejected API key becomes 503, not a client-side 403', () => {
  const r = classifyPlannerError(new Error('API_KEY_INVALID: API key not valid'));
  assert.deepEqual([r.status, r.code], [503, 'UPSTREAM_AUTH_FAILED']);
  assert.equal(classifyPlannerError(Object.assign(new Error('denied'), { status: 403 })).status, 503);
});

test('timeouts map to 504', () => {
  const abort = new Error('aborted');
  abort.name = 'AbortError';
  assert.equal(classifyPlannerError(abort).code, 'UPSTREAM_TIMEOUT');
  assert.equal(classifyPlannerError(new Error('DEADLINE_EXCEEDED')).status, 504);
});

test('unknown errors are generic and never echo the raw message', () => {
  const secret = 'connect ECONNREFUSED 10.0.0.5:443 key=abc123';
  const r = classifyPlannerError(new Error(secret));
  assert.deepEqual([r.status, r.code], [500, 'INTERNAL_ERROR']);
  assert.ok(!r.error.includes('10.0.0.5'));
  assert.equal(classifyPlannerError('boom').status, 500);
  assert.equal(classifyPlannerError(undefined).status, 500);
});

test('numbers inside other words do not trigger a match', () => {
  assert.equal(classifyPlannerError(new Error('item 4290 failed')).code, 'INTERNAL_ERROR');
});
