import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
export async function replica() {
  return MongoMemoryReplSet.create({
    binary: { version: '7.0.24' },
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
}
