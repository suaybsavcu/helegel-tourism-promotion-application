import { test } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_PLAN_TITLE, parsePlannerResponse } from '../src/lib/plannerResponse.ts';

const ids = new Set(['sur', 'ulu-cami']);
const stop = (locationId: string, extra: Record<string, unknown> = {}) => ({
  day: 1, time: '09:00', title: 'Durak', locationId, category: 'historic', tip: '', ...extra,
});

test('empty and whitespace replies map to EMPTY_RESPONSE', () => {
  for (const raw of ['', '   ', undefined, null]) {
    const r = parsePlannerResponse(raw, ids, 1);
    assert.equal(r.ok, false);
    if (!r.ok) assert.deepEqual([r.status, r.code], [502, 'EMPTY_RESPONSE']);
  }
});

test('invalid JSON and wrong JSON shapes map to MALFORMED_RESPONSE instead of throwing', () => {
  for (const raw of ['{not json', 'null', '[]', '"text"', '42', '{"title":"x"}', '{"stops":{"0":{}}}']) {
    const r = parsePlannerResponse(raw, ids, 1);
    assert.equal(r.ok, false, raw);
    if (!r.ok) assert.equal(r.code, 'MALFORMED_RESPONSE', raw);
  }
});

test('non-object stop entries are dropped and counted', () => {
  const raw = JSON.stringify({ title: 'Plan', stops: [null, 'sur', 7, stop('sur')] });
  const r = parsePlannerResponse(raw, ids, 1);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.stops.length, 1);
    assert.equal(r.droppedInvalidStops, 3);
  }
});

test('only unknown place ids results in NO_STOPS', () => {
  const r = parsePlannerResponse(JSON.stringify({ title: 'Plan', stops: [stop('mars')] }), ids, 1);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.code, 'NO_STOPS');
});

test('valid reply keeps known stops, counts unknown ids and trims the title', () => {
  const raw = JSON.stringify({ title: '  Sur Turu  ', stops: [stop('ulu-cami', { time: '14:00' }), stop('sur'), stop('mars')] });
  const r = parsePlannerResponse(raw, ids, 2);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.title, 'Sur Turu');
    assert.deepEqual(r.stops.map((s) => s.locationId), ['sur', 'ulu-cami']);
    assert.equal(r.droppedUnknownIds, 1);
    assert.equal(r.droppedInvalidStops, 0);
  }
});

test('missing or non-string title falls back to the default and is capped at 120 chars', () => {
  const r1 = parsePlannerResponse(JSON.stringify({ title: 5, stops: [stop('sur')] }), ids, 1);
  assert.ok(r1.ok && r1.title === DEFAULT_PLAN_TITLE);
  const r2 = parsePlannerResponse(JSON.stringify({ title: 'a'.repeat(300), stops: [stop('sur')] }), ids, 1);
  assert.ok(r2.ok && r2.title.length === 120);
});

test('catalog map overrides the category the model returned', () => {
  const catalog = new Map([['sur', 'historic']]);
  const r = parsePlannerResponse(JSON.stringify({ title: 'Plan', stops: [stop('sur', { category: 'regional' })] }), catalog, 1);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.stops[0].category, 'historic');
});
