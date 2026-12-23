import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  KNOWN_PLANNER_ERROR_CODES,
  plannerErrorMessage,
  readJsonBody,
} from '../src/lib/plannerErrorMessages.ts';

const LANGS = ['tr', 'en', 'ku'] as const;

test('known codes get a localized message in every language', () => {
  for (const code of KNOWN_PLANNER_ERROR_CODES) {
    const texts = LANGS.map((l) => plannerErrorMessage(code, l, 500));
    for (const t of texts) assert.ok(t.length > 0 && !t.includes('HTTP'), `${code}: ${t}`);
    assert.equal(new Set(texts).size, 3, `${code} should differ per language`);
  }
  assert.match(plannerErrorMessage('RATE_LIMITED', 'en'), /wait/);
});

test('unknown or missing codes fall back and keep the HTTP status', () => {
  assert.match(plannerErrorMessage('INTERNAL_ERROR', 'tr', 500), /şablon.*\(HTTP 500\)$/);
  assert.match(plannerErrorMessage(undefined, 'en', 502), /\(HTTP 502\)$/);
  assert.doesNotMatch(plannerErrorMessage(undefined, 'ku'), /HTTP/);
});

test('every code the planner route can send to the UI is covered', () => {
  // Codes for problems a visitor can act on (wait, retry, pick other interests,
  // use the template). INTERNAL_ERROR and body-parsing codes use the fallback.
  const server = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
  for (const code of ['RATE_LIMITED', 'API_KEY_MISSING', 'NO_PLACES']) {
    assert.ok(server.includes(`'${code}'`), `server.ts no longer sends ${code}`);
    assert.ok(KNOWN_PLANNER_ERROR_CODES.includes(code), `${code} has no message`);
  }
  for (const code of ['UPSTREAM_RATE_LIMITED', 'UPSTREAM_TIMEOUT', 'UPSTREAM_AUTH_FAILED', 'NO_STOPS']) {
    assert.ok(KNOWN_PLANNER_ERROR_CODES.includes(code), `${code} has no message`);
  }
});

test('readJsonBody tolerates HTML and non-object bodies', async () => {
  const body = (text: string) => ({ text: async () => text });
  assert.deepEqual(await readJsonBody(body('{"code":"RATE_LIMITED"}')), { code: 'RATE_LIMITED' });
  assert.equal(await readJsonBody(body('<html>Bad Gateway</html>')), null);
  assert.equal(await readJsonBody(body('[1,2]')), null);
  assert.equal(await readJsonBody(body('null')), null);
  assert.equal(
    await readJsonBody({ text: async () => { throw new Error('aborted'); } }),
    null,
  );
});
