import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import type { AddressInfo } from 'node:net';

import { API_ROUTES, apiNotFound } from '../src/lib/apiNotFound.ts';

test('unknown API paths return 404 NOT_FOUND', () => {
  const r = apiNotFound('GET', '/api/does-not-exist');
  assert.deepEqual([r.status, r.code, r.allow], [404, 'NOT_FOUND', undefined]);
});

test('known paths with the wrong method return 405 with Allow', () => {
  const r = apiNotFound('get', '/api/plan-itinerary/');
  assert.deepEqual([r.status, r.code, r.allow], [405, 'METHOD_NOT_ALLOWED', ['POST']]);
  assert.equal(apiNotFound('DELETE', '/api/health').allow?.[0], 'GET');
});

test('route table lists the routes server.ts registers', () => {
  assert.deepEqual(Object.keys(API_ROUTES).sort(), ['/api/health', '/api/plan-itinerary']);
});

test('express fallback answers JSON instead of the SPA page', async () => {
  const app = express();
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', (req, res) => {
    const r = apiNotFound(req.method, req.originalUrl.split('?')[0]);
    if (r.allow) res.setHeader('Allow', r.allow.join(', '));
    res.status(r.status).json({ error: r.error, code: r.code });
  });
  app.get('*', (_req, res) => res.send('<html>spa</html>'));

  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const base = `http://127.0.0.1:${port}`;
    const missing = await fetch(`${base}/api/nope?x=1`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).code, 'NOT_FOUND');
    const wrongMethod = await fetch(`${base}/api/health`, { method: 'POST' });
    assert.equal(wrongMethod.status, 405);
    assert.equal(wrongMethod.headers.get('allow'), 'GET');
    assert.equal((await fetch(`${base}/api/health`)).status, 200);
    assert.equal(await (await fetch(`${base}/about`)).text(), '<html>spa</html>');
  } finally {
    server.close();
  }
});
