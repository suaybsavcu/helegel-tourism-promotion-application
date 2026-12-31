import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isMidday, middayOutdoorStops } from '../src/lib/heatCheck.ts';
import type { ItineraryStop } from '../src/lib/itinerary.ts';
import { parsePlannerResponse } from '../src/lib/plannerResponse.ts';

const stop = (category: string, time: string, locationId = category): ItineraryStop => ({
  day: 1, time, title: 'Durak', locationId, category, tip: '',
});

test('midday window includes both edges and excludes morning and evening', () => {
  assert.equal(isMidday('12:00'), true);
  assert.equal(isMidday('15:30'), true);
  assert.equal(isMidday('13:15'), true);
  assert.equal(isMidday('11:59'), false);
  assert.equal(isMidday('15:31'), false);
  assert.equal(isMidday('09:00'), false);
});

test('only open-air categories in the midday window are flagged', () => {
  const stops = [
    stop('park', '13:00'),
    stop('regional', '14:30'),
    stop('park', '09:00'),
    stop('cafe', '13:00'),
    stop('historic', '13:00'), // museums share this category, so it is never flagged
  ];
  assert.deepEqual(middayOutdoorStops(stops).map((s) => `${s.category}@${s.time}`), ['park@13:00', 'regional@14:30']);
  assert.deepEqual(middayOutdoorStops(stops, new Set(['historic'])).length, 1);
});

test('planner response reports midday open-air stops using catalog categories', () => {
  const catalog = new Map([['hevsel', 'park'], ['kahve', 'cafe']]);
  const raw = JSON.stringify({
    title: 'Plan',
    stops: [
      // The model calls Hevsel a cafe, but the catalog category (park) decides.
      { day: 1, time: '13:00', title: 'Hevsel', locationId: 'hevsel', category: 'cafe', tip: '' },
      { day: 1, time: '14:00', title: 'Kahve', locationId: 'kahve', category: 'cafe', tip: '' },
    ],
  });
  const r = parsePlannerResponse(raw, catalog, 1);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.middayOutdoorStops, 1);
});
