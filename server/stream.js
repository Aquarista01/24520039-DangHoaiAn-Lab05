import mongoose from 'mongoose';
import { setTimeout as sleep } from 'node:timers/promises';
import { Message } from './model.js';
import { allowed, channelName } from '../src/rooms.js';

export function watchMessages(pusher) {
  let starting,
    loop,
    cursor,
    ready = false;
  const life = new AbortController();
  async function consume(from) {
    let token,
      delay = 250;
    while (!life.signal.aborted) {
      try {
        // Use the native collection cursor for serial processing and explicit checkpoints.
        cursor = Message.collection.watch(
          [{ $match: { operationType: 'insert' } }],
          {
            maxAwaitTimeMS: 300,
            ...(token
              ? { resumeAfter: token }
              : { startAtOperationTime: from }),
          },
        );
        while (!life.signal.aborted) {
          const event = await cursor.tryNext();
          if (life.signal.aborted) break;
          if (event) {
            const row = event.fullDocument;
            if (allowed(row.roomId))
              await pusher.trigger(channelName(row.roomId), 'message', {
                ...row,
                _id: String(row._id),
                createdAt: row.createdAt.toISOString(),
              });
            token = event._id;
          } else if (cursor.resumeToken) token = cursor.resumeToken;
          ready = true;
          delay = 250;
        }
      } catch (error) {
        ready = false;
        if (life.signal.aborted) break;
        console.warn('Stream interrupted. Retrying in', delay, 'ms');
        if (error.code === 286) {
          token = undefined;
          from = undefined;
        }
      } finally {
        await cursor?.close().catch(() => {});
        cursor = null;
      }
      if (!life.signal.aborted) {
        await sleep(delay, null, { signal: life.signal }).catch(() => {});
        delay = Math.min(15000, delay * 2);
      }
    }
  }
  return {
    start() {
      return (starting ??= (async () => {
        const hello = await mongoose.connection.db
          .admin()
          .command({ hello: 1 });
        loop = consume(hello.operationTime);
      })());
    },
    healthy: () =>
      ready && mongoose.connection.readyState === 1 && !life.signal.aborted,
    async stop() {
      life.abort();
      await starting;
      await cursor?.close().catch(() => {});
      await loop;
    },
  };
}
