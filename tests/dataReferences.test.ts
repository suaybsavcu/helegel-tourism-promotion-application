import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LOCATIONS } from '../src/data/places.ts';
import { SUR_TOURS } from '../src/data/tours.ts';
import { MUSEUM_VENUES, PHOTO_SPOTS } from '../src/data/culture.ts';

// Rehber kartları "Haritada Gör" ve plana ekle düğmelerini LOCATIONS içinde id arayarak gösterir;
// eşleşmeyen bir id düğmeleri sessizce gizler ya da tur rotasından durak düşürür.
const ids = new Set(LOCATIONS.map((l) => l.id));

test('every Sur tour stop exists in the place catalog', () => {
  const missing = SUR_TOURS.flatMap((t) => t.stopIds.filter((id) => !ids.has(id)).map((id) => `${t.id}: ${id}`));
  assert.deepEqual(missing, []);
});

test('every museum venue locationId, when given, exists in the place catalog', () => {
  const missing = MUSEUM_VENUES.filter((v) => v.locationId && !ids.has(v.locationId)).map(
    (v) => `${v.id}: ${v.locationId}`,
  );
  assert.deepEqual(missing, []);
});

test('every photo spot points to a place in the catalog', () => {
  const missing = PHOTO_SPOTS.filter((s) => !ids.has(s.locationId)).map((s) => `${s.id}: ${s.locationId}`);
  assert.deepEqual(missing, []);
});
