import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
test('structured reads, UTC delta, missing comparison, fixed budget and crawler files', async (t) => {
  const s = createApp().listen(0, '127.0.0.1');
  t.after(() => s.close());
  await new Promise((r) => s.once('listening', r));
  const get = (path) => fetch('http://127.0.0.1:' + s.address().port + path);
  for (const f of ['/llms.txt', '/robots.txt'])
    assert.equal((await get(f)).status, 200);
  const base = '/api/v2/reels';
  const list = await (await get(base)).json();
  assert.equal(list.length, 3);
  const read = async (id, part) =>
    (await get(base + '/' + id + '/' + part)).json();
  assert.equal((await read('h01', 'telemetry')).fps, 60);
  assert.equal((await read('h01', 'timeline')).deltaMs, 1500);
  assert.equal((await read('t01', 'timeline')).deltaMs, null);
  assert.equal((await get(base + '/bad/telemetry')).status, 404);
  for (let i = 5; i < 100; i++) assert.equal((await get(base)).status, 200);
  assert.equal((await get(base)).status, 429);
});
