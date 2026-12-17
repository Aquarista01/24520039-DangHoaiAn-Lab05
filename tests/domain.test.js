import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  reduce,
  pageOf,
  status,
  calcZoneDelta,
} from '../src/domain.js';
test('pure actions, bounded pages and structural sharing', () => {
  const rows = Object.freeze(
    Array.from({ length: 5 }, (_, i) =>
      Object.freeze({
        _id: String(i),
        player: i ? 'Himass' : 'TanVuu',
        tournamentStage: i < 3 ? 'Open' : 'Final',
        endorsements: 0,
      }),
    ),
  );
  const s = Object.freeze({ ...initial, rows, page: 9 });
  assert.deepEqual(pageOf(s).items, rows.slice(3));
  const b = reduce(s, { type: 'filter', player: 'Himass', stage: 'Final' });
  assert.equal(b.page, 1);
  assert.deepEqual(pageOf(b).items, rows.slice(3));
  assert.deepEqual(pageOf({ ...b, player: 'TanVuu' }).items, []);
  const a = { type: 'voted', row: { ...rows[0], endorsements: 1 } };
  const u = reduce(s, a);
  assert.deepEqual(u, reduce(s, a));
  assert.equal(u.rows[1], rows[1]);
  assert.equal(u.rows[0].endorsements, 1);
  assert.equal(s.rows[0].endorsements, 0);
  assert.equal(reduce(s, {}), s);
});
test('lower bounds are inclusive and finite', () => {
  assert.deepEqual([54.9, 55, 59, 59.3, 59.4, 60, 60.6, 90].map(status), [
    'DESYNC',
    'MARGINAL',
    'MARGINAL',
    'MARGINAL',
    'NOMINAL',
    'NOMINAL',
    'NOMINAL',
    'NOMINAL',
  ]);
  for (const v of [null, undefined, '60', Infinity, NaN, 0, -1])
    assert.equal(status(v), 'UNKNOWN');
  assert.equal(calcZoneDelta(15, 'SEA'), 1);
  assert.equal(calcZoneDelta(15, 'EU'), 2);
  assert.equal(calcZoneDelta(15, 'other'), null);
});
