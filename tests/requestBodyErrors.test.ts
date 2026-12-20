import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import type { AddressInfo } from 'node:net';

import { classifyRequestBodyError } from '../src/lib/requestBodyErrors.ts';

test('body-parser error types map to stable JSON responses', () => {
  assert.deepEqual(classifyRequestBodyError({ type: 'entity.parse.failed', status: 400 })?.code, 'INVALID_JSON');
  const tooLarge = classifyRequestBodyError({ type: 'entity.too.large', status: 413 });
  assert.deepEqual([tooLarge?.status, tooLarge?.code], [413, 'PAYLOAD_TOO_LARGE']);
  const charset = classifyRequestBodyError({ type: 'charset.unsupported', status: 415 });
  assert.deepEqual([charset?.status, charset?.code], [415, 'INVALID_BODY']);
});

test('unrelated errors are passed on', () => {
  assert.equal(classifyRequestBodyError(new Error('boom')), null);
  assert.equal(classifyRequestBodyError({ type: 'something.else', status: 400 }), null);
  assert.equal(classifyRequestBodyError(null), null);
  assert.equal(classifyRequestBodyError('entity.parse.failed'), null);
});

test('real express.json() errors are recognized', async () => {
  const app = express();
  app.use(express.json({ limit: '1kb' }));
  app.post('/api/echo', (req, res) => res.json(req.body));
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const r = classifyRequestBodyError(err);
    if (!r) return next(err);
    res.status(r.status).json({ error: r.error, code: r.code });
  });

  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const post = (body: string) =>
      fetch(`http://127.0.0.1:${port}/api/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });

    const bad = await post('{"days": 2,');
    assert.equal(bad.status, 400);
    assert.deepEqual(await bad.json(), { error: 'Request body is not valid JSON.', code: 'INVALID_JSON' });

    const big = await post(JSON.stringify({ pad: 'x'.repeat(2048) }));
    assert.equal(big.status, 413);
    assert.equal(((await big.json()) as { code: string }).code, 'PAYLOAD_TOO_LARGE');
  } finally {
    server.close();
  }
});
