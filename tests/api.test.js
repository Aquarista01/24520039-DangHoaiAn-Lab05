import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { replica } from '../server/replica.js';
import { Reel, Signature, connect, seed } from '../server/store.js';
import { appFor } from '../server/app.js';
let db, server, url, rows;
const tokens = Array.from({ length: 55 }, () =>
  randomBytes(32).toString('hex'),
);
before(async () => {
  db = await replica();
  await connect(db.getUri());
  await seed();
  await seed();
  server = appFor(tokens).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  url = 'http://127.0.0.1:' + server.address().port + '/api/v2/reels';
  rows = await (await fetch(url)).json();
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await db?.stop();
});
function vote(id, token, alias = false, body) {
  return fetch(url + '/' + id + (alias ? '/signatures' : '/endorse'), {
    method: alias ? 'POST' : 'PATCH',
    headers: { Authorization: 'Bearer ' + token },
    body,
  }).then((r) => r.status);
}
async function counts(id, n) {
  assert.equal(await Signature.countDocuments({ reelId: id }), n);
  assert.equal((await Reel.findById(id)).endorsements, n);
}
test('schema, actual unique index, stable seed and auth', async () => {
  assert.equal(rows.length, 6);
  assert.ok(new Reel({ endorsements: -1 }).validateSync().errors.endorsements);
  assert.ok(new Signature({}).validateSync().errors.reelId);
  assert.ok(
    (await Signature.listIndexes()).some(
      (i) => i.unique && i.key.reelId === 1 && i.key.voterHash === 1,
    ),
  );
  assert.equal(await vote('bad', tokens[0]), 400);
  assert.equal(await vote(rows[0]._id, 'forged'), 401);
  assert.equal(
    await vote(rows[0]._id, tokens[0], false, '{"uid":"admin"}'),
    400,
  );
  assert.equal(await vote(new mongoose.Types.ObjectId(), tokens[0]), 404);
});
test('50 concurrent voters', async () => {
  const id = rows[0]._id;
  const result = await Promise.all(tokens.slice(0, 50).map((t) => vote(id, t)));
  assert.deepEqual(result, Array(50).fill(200));
  await counts(id, 50);
});
test('20 simultaneous attempts by one voter and cross-route replay', async () => {
  const id = rows[1]._id;
  const result = await Promise.all(
    Array.from({ length: 20 }, () => vote(id, tokens[0])),
  );
  assert.deepEqual(result.sort(), [200, ...Array(19).fill(409)]);
  assert.equal(await vote(id, tokens[0], true), 409);
  await counts(id, 1);
});
test('counter fault rolls back signature and permits retry', async (t) => {
  const id = rows[2]._id;
  const stub = t.mock.method(Reel, 'findByIdAndUpdate', () => {
    throw Error('forced update failure');
  });
  assert.equal(await vote(id, tokens[1]), 500);
  await counts(id, 0);
  stub.mock.restore();
  assert.equal(await vote(id, tokens[1], true), 200);
  assert.equal(await vote(id, tokens[1]), 409);
  await counts(id, 1);
});
