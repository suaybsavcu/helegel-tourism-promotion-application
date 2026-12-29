import { test } from 'node:test';
import assert from 'node:assert/strict';

import { telHref } from '../src/lib/phone.ts';
import { LOCATIONS } from '../src/data/places.ts';

test('strips formatting from a single number', () => {
  assert.equal(telHref('0 (412) 248 80 01'), 'tel:04122488001');
});

test('dials only the first of several listed numbers', () => {
  assert.equal(telHref('444 7 888 / 0 (412) 314 66 66'), 'tel:4447888');
  assert.equal(telHref('0412 111 22 33, 0412 444 55 66'), 'tel:04121112233');
});

test('keeps a leading plus for international numbers', () => {
  assert.equal(telHref('+90 412 228 54 30'), 'tel:+904122285430');
});

test('returns null when there is nothing to dial', () => {
  assert.equal(telHref(undefined), null);
  assert.equal(telHref(''), null);
  assert.equal(telHref(' / '), null);
});

test('every catalog phone number yields a dialable link', () => {
  for (const place of LOCATIONS) {
    if (place.phone) {
      const href = telHref(place.phone);
      assert.ok(href && /^tel:\+?\d{3,15}$/.test(href), `${place.id}: ${place.phone} -> ${href}`);
    }
  }
});
