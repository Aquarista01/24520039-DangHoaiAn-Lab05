import { test } from 'node:test';
import assert from 'node:assert/strict';
import { replica } from '../server/replica.js';
import { createApp } from '../server/app.js';
import mongoose from 'mongoose';
import { Message, connect } from '../server/model.js';
import { rooms, channelName } from '../src/rooms.js';
test('HTTP auth boundary, role enforcement, room persistence and private channel authorization', async (t) => {
  const db = await replica();
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await connect(db.getUri());
  const auth = {
    async verifyIdToken(token) {
      if (token !== 'valid') throw Error(token);
      return {
        uid: 'member-1',
        name: 'Sample User',
        firebase: { sign_in_provider: 'google.com' },
      };
    },
  };
  const server = createApp({
    auth,
    pusher: { authorizeChannel: (id, channel) => ({ auth: id + channel }) },
    healthy: () => true,
    origin: 'https://example.org',
  }).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((r) => server.once('listening', r));
  const call = (path, body, token = 'Bearer valid') =>
    fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: token }),
      },
      method: body ? 'POST' : 'GET',
      body: JSON.stringify(body),
    });
  const path = (id) => 'rooms/' + id + '/messages';
  const [a, b] = rooms.map((r) => path(r.id)),
    text = ' Sample text ';
  assert.equal((await call('health', undefined, '')).status, 200);
  assert.equal((await (await call('rooms')).json()).length, 2);
  for (const token of [
    '',
    'Basic valid',
    'Bearer invalid',
    'Bearer expired',
    'Bearer bad token',
  ]) {
    assert.equal((await call(a, { text }, token)).status, 401);
    assert.equal((await call('pusher/auth', {}, token)).status, 401);
  }
  for (const body of [
    { text, role: 'admin' },
    { text, senderUid: 'fake' },
    { text: ' ' },
    { text: 'x'.repeat(1001) },
  ])
    assert.equal((await call(a, body)).status, 400);
  assert.equal((await call(path('other'), { text })).status, 403);
  assert.equal(await Message.countDocuments(), 0);
  assert.ok(new Message({ role: 'admin' }).validateSync().errors.role);
  const res = await call(a, { text });
  assert.equal(res.status, 201);
  const row = await res.json();
  assert.equal(row.text, text.trim());
  assert.equal(row.senderUid, 'member-1');
  assert.equal((await (await call(a)).json()).length, 1);
  assert.deepEqual(await (await call(b)).json(), []);
  const authorize = (channel_name) =>
    call('pusher/auth', { socket_id: '1.2', channel_name });
  assert.equal((await authorize('private-room-other')).status, 403);
  assert.equal((await authorize(channelName(rooms[0].id))).status, 200);
});
