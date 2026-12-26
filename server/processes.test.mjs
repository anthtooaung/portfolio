import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('independent servers share published content', { timeout: 15000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'portfolio-processes-'));
  symlinkSync(resolve('dist'), join(cwd, 'dist'));
  const password = randomUUID();
  const children = new Set();
  async function stop(child) {
    if (child.exitCode === null && child.signalCode === null) {
      const done = once(child, 'exit');
      child.kill();
      await done;
    }
    children.delete(child);
  }
  t.after(async () => {
    await Promise.all([...children].map(stop));
    rmSync(cwd, { recursive: true });
  });
  async function start(entry, backendPort = 0) {
    const child = spawn(process.execPath, [resolve(entry)], {
      cwd, env: { PORT: '0', BACKEND_PORT: String(backendPort), ADMIN_PASSWORD: password },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    children.add(child);
    const [output] = await once(child.stdout, 'data');
    const port = Number(output.toString().trim().split(' ').at(-1));
    assert.ok(port);
    return { child, port, url: 'http://127.0.0.1:' + port };
  }
  const backend = await start('server/index.mjs');
  assert.equal((await fetch(backend.url + '/admin')).status, 200);
  const frontend = await start('frontend/index.mjs', backend.port);
  const data = () => fetch(frontend.url + '/data/site.json').then(r => r.json());
  const site = await data();
  const headers = { 'Content-Type': 'application/json', 'X-Site': 'business' };
  const login = await fetch(frontend.url + '/api/login', {
    method: 'POST', headers, body: JSON.stringify({ password }),
  });
  assert.equal(login.status, 200);
  headers.cookie = login.headers.get('set-cookie').split(';')[0];
  site.home.headline = 'Published from dashboard';
  const save = await fetch(backend.url + '/api/pages/home', {
    method: 'PUT', headers, body: JSON.stringify(site.home),
  });
  assert.equal(save.status, 200);
  assert.deepEqual(await data(), site);
  await stop(backend.child);
  assert.equal((await fetch(frontend.url + '/resume')).status, 200);
  assert.deepEqual(await data(), site);
  assert.equal((await fetch(frontend.url + '/api/requests')).status, 503);
  await stop(frontend.child);
  const restarted = await start('server/index.mjs');
  assert.deepEqual(await (await fetch(restarted.url + '/data/site.json')).json(), site);
});
