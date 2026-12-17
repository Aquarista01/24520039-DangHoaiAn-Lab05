import { test } from 'node:test';
import assert from 'node:assert/strict';
import { databaseUri } from '../server/databaseUri.js';
test('only explicit MongoDB hosts and no OIDC on the lab driver', () => {
  for (const uri of [
    undefined,
    'mongodb+srv://example.invalid/db',
    'mongodb://example.invalid/db?authMechanism=MONGODB-OIDC',
    'mongodb://example.invalid/db?authMechanism=MONGODB%2DOIDC',
  ])
    assert.throws(() => databaseUri(uri));
  const direct = 'mongodb://localhost:27017/demo?replicaSet=rs0';
  assert.equal(databaseUri(direct), direct);
});
