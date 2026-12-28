import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LOCATIONS } from '../src/data/places.ts';

// Diyarbakır ili ve listede yer alan Hasankeyf (Batman) dahil bölgeyi kapsayan geniş sınır.
// Enlem/boylam yer değiştirirse ya da bir rakam kayarsa nokta haritada başka bir şehre düşer.
const BOUNDS = { minLat: 37.4, maxLat: 38.8, minLng: 39.2, maxLng: 41.6 };

test('place ids are unique, so the planner and map never resolve to the wrong place', () => {
  const seen = new Set<string>();
  const duplicates = LOCATIONS.map((l) => l.id).filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  assert.deepEqual(duplicates, []);
});

test('place ids are lowercase slugs', () => {
  const bad = LOCATIONS.filter((l) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.id)).map((l) => l.id);
  assert.deepEqual(bad, []);
});

test('every place has coordinates inside the Diyarbakır region', () => {
  const outside = LOCATIONS.filter(
    (l) =>
      !Number.isFinite(l.lat) ||
      !Number.isFinite(l.lng) ||
      l.lat < BOUNDS.minLat ||
      l.lat > BOUNDS.maxLat ||
      l.lng < BOUNDS.minLng ||
      l.lng > BOUNDS.maxLng,
  ).map((l) => `${l.id} (${l.lat}, ${l.lng})`);
  assert.deepEqual(outside, []);
});

test('every place has a name, description and address', () => {
  const missing = LOCATIONS.filter(
    (l) => !l.name.trim() || !l.description.trim() || !l.address.trim(),
  ).map((l) => l.id);
  assert.deepEqual(missing, []);
});

test('ratings, when given, are between 0 and 5', () => {
  const bad = LOCATIONS.filter((l) => l.rating !== undefined && !(l.rating >= 0 && l.rating <= 5)).map(
    (l) => `${l.id}: ${l.rating}`,
  );
  assert.deepEqual(bad, []);
});
