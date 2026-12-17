// Local-only Pusher protocol fixture. Use real auth emulator and MongoDB.
import { randomBytes } from 'node:crypto';
import express from 'express';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import Pusher from 'pusher';
import mongoose from 'mongoose';
import { WebSocketServer } from 'ws';
import { replica } from '../server/replica.js';
import { connect } from '../server/model.js';
import { createApp } from '../server/app.js';
import { watchMessages } from '../server/stream.js';
if (process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099')
  throw Error('Start through npm run demo');
const db = await replica();
await connect(db.getUri());
const auth = getAuth(initializeApp({ projectId: 'demo-lab05' }));
const signer = new Pusher({
  key: 'local',
  secret: randomBytes(32).toString('hex'),
  appId: '1',
  cluster: 'mt1',
});
const ws = new WebSocketServer({ host: '127.0.0.1', port: 6011 });
let sequence = 0;
function emit(socket, event, data, channel) {
  socket.send(JSON.stringify({ event, data: JSON.stringify(data), channel }));
}
ws.on('connection', (socket) => {
  const id = String(++sequence) + '.42';
  socket.rooms = new Set();
  emit(socket, 'pusher:connection_established', {
    socket_id: id,
    activity_timeout: 120,
  });
  socket.on('message', (raw) => {
    const { event, data } = JSON.parse(String(raw));
    if (event === 'pusher:ping') return emit(socket, 'pusher:pong', {});
    if (event === 'pusher:unsubscribe') socket.rooms.delete(data.channel);
    if (
      event === 'pusher:subscribe' &&
      data.auth === signer.authorizeChannel(id, data.channel).auth
    ) {
      socket.rooms.add(data.channel);
      emit(socket, 'pusher_internal:subscription_succeeded', {}, data.channel);
    }
  });
});
const stream = watchMessages({
  async trigger(channel, event, data) {
    for (const s of ws.clients)
      if (s.readyState === 1 && s.rooms.has(channel))
        emit(s, event, data, channel);
  },
});
await stream.start();
const app = express();
app.post('/test/drop-sockets', (req, res) => {
  for (const socket of ws.clients) socket.terminate();
  res.sendStatus(204);
});
app.use(express.static('.local/demo'));
app.use(
  createApp({
    auth,
    pusher: signer,
    origin: 'http://127.0.0.1:4173',
    healthy: stream.healthy,
  }),
);
const http = app.listen(4173, '127.0.0.1', () =>
  console.log('Local emulator workspace http://127.0.0.1:4173'),
);
async function close() {
  http.close();
  for (const s of ws.clients) s.terminate();
  ws.close();
  await stream.stop();
  await mongoose.disconnect();
  await db.stop();
}
process.once('SIGTERM', close);
process.once('SIGINT', close);
