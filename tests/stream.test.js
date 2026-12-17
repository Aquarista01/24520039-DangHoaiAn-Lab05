import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { setTimeout as sleep } from 'node:timers/promises';
import { replica } from '../server/replica.js';
import { connect, Message } from '../server/model.js';
import { watchMessages } from '../server/stream.js';
import { rooms, channelName } from '../src/rooms.js';
test('one real insert watcher retries a failed broadcast, isolates rooms and closes', async (t) => {
  const db = await replica();
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await connect(db.getUri());
  const events = [];
  let attempts = 0;
  const stream = watchMessages({
    async trigger(...args) {
      if (++attempts === 1) throw Error('offline');
      events.push(args);
    },
  });
  t.after(() => stream.stop());
  await Promise.all([stream.start(), stream.start()]);
  for (const room of rooms)
    await Message.create({
      roomId: room.id,
      text: 'Sample',
      role: 'member',
      senderName: 'User',
      senderUid: 'test',
    });
  for (let i = 0; i < 100 && events.length < 2; i++) await sleep(100);
  assert.equal(attempts, 3);
  assert.deepEqual(
    events.map((e) => e[0]),
    rooms.map((r) => channelName(r.id)),
  );
  assert.equal(events[0][1], 'message');
  assert.equal(typeof events[0][2]._id, 'string');
  assert.equal(stream.healthy(), true);
  await stream.stop();
  assert.equal(stream.healthy(), false);
});
