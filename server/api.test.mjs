import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import express from 'express';
import { createApi } from './api.mjs';

test('business API with a temporary database', async (t) => {
  const password = randomUUID();
  const app = express();
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, 'site.json');
  app.use('/api', createApi(':memory:', password, file));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  let cookie = '';
  const call = (path, method = 'GET', body) =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Site': 'business',
        cookie,
      },
      body: JSON.stringify(body),
    });
  const request = {
    name: 'Example',
    email: 'test@example.com',
    message: 'Test inquiry',
    slot: null,
  };
  await t.test('private data and edits require a session', async () => {
    assert.equal((await call('requests')).status, 401);
    assert.equal((await call('pages/home', 'PUT', {})).status, 401);
    assert.equal(
      (await call('login', 'POST', { password: 'wrong' })).status,
      401,
    );
  });
  await t.test('public submissions and date validation', async () => {
    assert.equal((await call('requests', 'POST', request)).status, 201);
    assert.equal(
      (await call('requests', 'POST', { ...request, slot: '2001-01-01' }))
        .status,
      400,
    );
    for (const minutes of [60, 70])
      assert.equal(
        (
          await call('requests', 'POST', {
            ...request,
            slot: new Date(Date.now() + minutes * 60000).toISOString(),
          })
        ).status,
        201,
      );
  });
  const login = await call('login', 'POST', { password });
  assert.equal(login.status, 200);
  cookie = login.headers.get('set-cookie').split(';')[0];
  await t.test('inbox, booking conflicts and replies', async () => {
    const entries = await (await call('requests')).json();
    assert.equal(entries.length, 3);
    assert.equal(
      (await call('requests/1', 'PATCH', { status: 'Replied' })).status,
      200,
    );
    assert.equal(
      (await call('requests/2', 'PATCH', { status: 'Confirmed' })).status,
      200,
    );
    assert.equal(
      (await call('requests/3', 'PATCH', { status: 'Confirmed' })).status,
      409,
    );
  });
  await t.test('published pages and services are public', async () => {
    const site = await (await call('site')).json();
    site.home.headline = 'New headline';
    site.services.push({ title: 'Testing', description: 'QA' });
    for (const [key, data] of Object.entries(site))
      assert.equal((await call('pages/' + key, 'PUT', data)).status, 200);
    assert.deepEqual(await (await call('site')).json(), site);
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), site);
    assert.equal((await call('pages/services', 'PUT', [])).status, 400);
  });
  await call('logout', 'POST', {});
  assert.equal((await call('requests')).status, 401);
});
