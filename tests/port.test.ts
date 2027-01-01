import { test } from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_PORT, parsePort } from '../src/lib/port.ts';

test('uses the default port when PORT is unset or empty', () => {
  assert.equal(parsePort(undefined), DEFAULT_PORT);
  assert.equal(parsePort(''), DEFAULT_PORT);
  assert.equal(parsePort('   '), DEFAULT_PORT);
  assert.equal(parsePort(undefined, 8080), 8080);
});

test('accepts integer ports in range, ignoring surrounding spaces', () => {
  assert.equal(parsePort('1'), 1);
  assert.equal(parsePort('8080'), 8080);
  assert.equal(parsePort(' 3000 '), 3000);
  assert.equal(parsePort('65535'), 65535);
});

test('rejects non-numeric values instead of silently using the default', () => {
  for (const bad of ['abc', '80a', '30.5', '-1', '0x50', '1e3']) {
    assert.throws(() => parsePort(bad), /Invalid PORT/, bad);
  }
});

test('rejects out-of-range ports', () => {
  assert.throws(() => parsePort('0'), /between 1 and 65535/);
  assert.throws(() => parsePort('65536'), /between 1 and 65535/);
  assert.throws(() => parsePort('70000'), /Invalid PORT "70000"/);
});
