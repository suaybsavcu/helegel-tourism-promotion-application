import { test } from 'node:test';
import assert from 'node:assert/strict';

import { normalizeTime, sanitizeStops } from '../src/lib/itinerary.ts';

const ids = new Set(['ulu-camii', 'hevsel', 'zerzevan']);

test('drops stops with locationIds not in the catalog', () => {
  const { stops, droppedUnknownIds } = sanitizeStops(
    [
      { day: 1, time: '09:00', title: 'Ulu Camii', locationId: 'ulu-camii' },
      { day: 1, time: '10:00', title: 'Uydurma yer', locationId: 'made-up-place' },
    ],
    ids,
    1,
  );
  assert.equal(droppedUnknownIds, 1);
  assert.deepEqual(stops.map((s) => s.locationId), ['ulu-camii']);
});

test('clamps day into [1, days] and sorts chronologically', () => {
  const { stops } = sanitizeStops(
    [
      { day: 5, time: '17:00', locationId: 'hevsel' },
      { day: 2, time: '09:30', locationId: 'zerzevan' },
      { day: 0, time: '9:05', locationId: 'ulu-camii' },
    ],
    ids,
    2,
  );
  assert.deepEqual(
    stops.map((s) => [s.day, s.time, s.locationId]),
    [
      [1, '09:05', 'ulu-camii'],
      [2, '09:30', 'zerzevan'],
      [2, '17:00', 'hevsel'],
    ],
  );
});

test('applies defaults and length limits', () => {
  const { stops } = sanitizeStops([{ locationId: 'hevsel', tip: 'x'.repeat(500) }], ids, 1);
  assert.equal(stops[0].title, 'Diyarbakır Durağı');
  assert.equal(stops[0].category, 'historic');
  assert.equal(stops[0].time, '10:00');
  assert.equal(stops[0].tip.length, 240);
});

test('normalizeTime rejects invalid values', () => {
  assert.equal(normalizeTime('25:00'), '10:00');
  assert.equal(normalizeTime('öğlen'), '10:00');
  assert.equal(normalizeTime(undefined), '10:00');
  assert.equal(normalizeTime('8:15'), '08:15');
});

test('handles missing stops array', () => {
  assert.deepEqual(sanitizeStops(undefined, ids, 1), { stops: [], droppedUnknownIds: 0, droppedDuplicates: 0 });
});

test('keeps only the earliest visit to a place on the same day', () => {
  const { stops, droppedDuplicates } = sanitizeStops(
    [
      { day: 1, time: '15:00', locationId: 'hevsel' },
      { day: 1, time: '09:00', locationId: 'hevsel' },
      { day: 2, time: '11:00', locationId: 'hevsel' },
      { day: 1, time: '12:00', locationId: 'ulu-camii' },
    ],
    ids,
    2,
  );
  assert.equal(droppedDuplicates, 1);
  assert.deepEqual(
    stops.map((s) => [s.day, s.time, s.locationId]),
    [
      [1, '09:00', 'hevsel'],
      [1, '12:00', 'ulu-camii'],
      [2, '11:00', 'hevsel'],
    ],
  );
});

test('takes each stop category from the catalog when given an id -> category map', () => {
  const catalog = new Map([
    ['hevsel', 'park'],
    ['ulu-camii', 'historic'],
  ]);
  const { stops } = sanitizeStops(
    [
      { day: 1, time: '09:00', locationId: 'hevsel', category: 'food' },
      { day: 1, time: '11:00', locationId: 'ulu-camii' },
    ],
    catalog,
    1,
  );
  assert.deepEqual(stops.map((s) => s.category), ['park', 'historic']);
});
