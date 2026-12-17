import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce } from '../src/domain.js';
import { rooms } from '../src/rooms.js';
const [a, b] = rooms.map((r) => r.id);
const msg = (_id, time, roomId = a) => ({
  _id,
  roomId,
  createdAt: new Date(time).toISOString(),
});
test('merge late history and websocket arrivals without mutating source or duplicating POST', () => {
  const s = Object.freeze(initial);
  const first = reduce(s, { type: 'APPEND_MESSAGE', payload: msg('z', 2) });
  assert.equal(
    reduce(first, { type: 'APPEND_MESSAGE', payload: msg('z', 2) }),
    first,
  );
  const next = reduce(first, {
    type: 'history',
    room: a,
    rows: [msg('y', 1), msg('x', 1), msg('z', 2)],
  });
  assert.deepEqual(
    next.messages[a].map((m) => m._id),
    ['x', 'y', 'z'],
  );
  assert.equal(first.messages[a].length, 1);
  assert.equal(
    reduce(next, { type: 'APPEND_MESSAGE', payload: msg('bad', 2, b) }),
    next,
  );
});
test('room switching ignores stale history and clears draft status', () => {
  const next = reduce({ ...initial, sending: true }, { type: 'room', id: b });
  assert.equal(next.sending, false);
  assert.equal(
    reduce(next, { type: 'history', room: a, rows: [msg('x', 1)] }),
    next,
  );
  assert.equal(reduce(next, { type: 'room', id: 'unknown' }), next);
});
