import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestDb } from './helpers/testDb.js';
import { createApp } from '../src/app.js';

const FRONTEND = 'https://ledgerlogic.example.net';
let db;
let server;
let base;

before(async () => {
  db = await createTestDb();
  const app = createApp(db, {
    tokenSecret: 'test-secret',
    corsOrigin: `${FRONTEND}, http://localhost:5173`,
  });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await db.end();
});

const preflight = (origin) =>
  fetch(`${base}/transactions`, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });

test('a preflight from the deployed frontend is allowed (204) with the auth header', async () => {
  const res = await preflight(FRONTEND);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('access-control-allow-origin'), FRONTEND);
  assert.match(
    res.headers.get('access-control-allow-headers'),
    /Authorization/,
  );
  assert.match(res.headers.get('access-control-allow-methods'), /DELETE/);
});

test('every listed origin is allowed, and only that origin is echoed back', async () => {
  const res = await fetch(`${base}/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(res.status, 200);
  assert.equal(
    res.headers.get('access-control-allow-origin'),
    'http://localhost:5173',
  );
  assert.equal(res.headers.get('vary'), 'Origin');
});

test('another site gets no CORS headers, so the browser blocks it', async () => {
  const res = await preflight('https://evil.example.com');
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  const get = await fetch(`${base}/health`, {
    headers: { Origin: 'https://evil.example.com' },
  });
  assert.equal(get.headers.get('access-control-allow-origin'), null);
});

test('with no CORS_ORIGIN set, no origin is allowed (same-origin only, as in local dev)', async () => {
  const app = createApp(db, { tokenSecret: 'test-secret' });
  const local = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  try {
    const res = await fetch(
      `http://localhost:${local.address().port}/api/health`,
      { headers: { Origin: FRONTEND } },
    );
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  } finally {
    await new Promise((resolve) => local.close(resolve));
  }
});
