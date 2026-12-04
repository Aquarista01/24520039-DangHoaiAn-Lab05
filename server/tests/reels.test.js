import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createApp } from '../app.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { seedReels } from '../scripts/seedReels.js';

let mongo, server, base, id;
before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: '7.0.24' } });
  await mongoose.connect(mongo.getUri('lab05_test'));
  await seedReels();
  id = String((await EvidenceReel.findOne().sort({ _id: 1 }))._id);
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api/v2/reels';
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
  await mongo?.stop();
});
const patch = (key, options = {}) => fetch(base + '/' + key + '/endorse', { method: 'PATCH', ...options });

test('list and detail return seeded records and actual scalar types', async () => {
  const list = await fetch(base);
  assert.equal(list.status, 200);
  assert.equal((await list.json()).length, 15);
  const detail = await fetch(base + '/' + id);
  assert.equal(detail.status, 200);
  const reel = await detail.json();
  assert.equal(reel._id, id);
  assert.equal(typeof reel.endorsements, 'number');
  assert.equal(reel.fps, 60);
});

test('rejects invalid IDs and bodies, distinguishes missing records', async () => {
  for (const [key, status] of [['bad', 400], ['ffffffffffffffffffffffff', 404]]) {
    assert.equal((await patch(key)).status, status);
    assert.equal((await fetch(base + '/' + key)).status, status);
  }
  for (const [type, body] of [['application/json', '{"increment":4}'], ['application/json', '{'], ['text/plain','4'], ['application/json','[]']]) {
    assert.equal((await patch(id, { headers: { 'Content-Type': type }, body })).status, 400);
  }
});
test('50 concurrent HTTP increments persist and survive reseeding', async t => {
  const before = (await EvidenceReel.findById(id)).endorsements;
  const responses = await Promise.all(Array.from({ length: 50 }, () => patch(id)));
  assert.ok(responses.every(r => r.status === 200));
  const counters = (await Promise.all(responses.map(r => r.json()))).map(row => {
    assert.equal(row._id, id);
    return row.endorsements;
  }).sort((a, b) => a - b);
  assert.deepEqual(counters, Array.from({ length: 50 }, (_, i) => before + i + 1));
  await seedReels();
  const actual = (await EvidenceReel.findById(id)).endorsements;
  assert.equal(actual, before + 50);
  assert.equal(await EvidenceReel.countDocuments(), 15);
  t.diagnostic('Concurrent PATCH: initial=' + before + ', successful=50, stored=' + actual);
});
test('database failure returns a sanitized error', async () => {
  await mongoose.disconnect();
  const response = await fetch(base + '/' + id);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Unable to complete the request.' });
});
