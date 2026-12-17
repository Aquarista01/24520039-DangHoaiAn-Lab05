import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import mongoose from 'mongoose';

const require = createRequire(import.meta.url);
const fromMongoose = createRequire(require.resolve('mongoose'));

test('Mongoose 8 loads the patched driver for SRV and OIDC', () => {
  assert.equal(mongoose.version.split('.')[0], '8');
  const { version } = fromMongoose('mongodb/package.json');
  assert.equal(mongoose.mongo.MongoClient, fromMongoose('mongodb').MongoClient);
  assert.match(version, /^7\.(?:9|[1-9]\d+)\.\d+$/);
});

test('the active BSON codec round trips Mongoose values', () => {
  const { BSON } = mongoose.mongo;
  const value = {
    _id: new mongoose.Types.ObjectId(),
    amount: mongoose.Types.Decimal128.fromString('14.2'),
  };
  const decoded = BSON.deserialize(BSON.serialize(value));
  assert.ok(decoded._id.equals(value._id));
  assert.equal(decoded.amount.toString(), '14.2');
});
