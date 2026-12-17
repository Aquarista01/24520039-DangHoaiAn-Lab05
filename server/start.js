import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import Pusher from 'pusher';
import mongoose from 'mongoose';
import { connect } from './model.js';
import { watchMessages } from './stream.js';
import { createApp } from './app.js';
const env = { ...process.env };
env.FRONTEND_ORIGIN ||= env.RENDER_EXTERNAL_URL;
if (env.FIREBASE_AUTH_EMULATOR_HOST)
  throw Error('Emulator forbidden in the production entry point');
for (const key of [
  'FIREBASE_PROJECT_ID',
  'PUSHER_APP_ID',
  'PUSHER_KEY',
  'PUSHER_SECRET',
  'PUSHER_CLUSTER',
  'FRONTEND_ORIGIN',
  'MONGODB_URI',
]) {
  if (!env[key]) throw Error('Missing ' + key);
}
const origin = new URL(env.FRONTEND_ORIGIN);
if (env.NODE_ENV === 'production' && origin.protocol !== 'https:')
  throw Error('HTTPS required');
const auth = getAuth(
  initializeApp({
    projectId: env.FIREBASE_PROJECT_ID,
    credential: applicationDefault(),
  }),
);
const pusher = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true,
  timeout: 5000,
});
try {
  await connect(env.MONGODB_URI);
} catch {
  console.error(
    'MongoDB connection failed. Check the URI, TLS, database role and Atlas IP access list.',
  );
  process.exit(1);
}
const stream = watchMessages(pusher);
await stream.start();
const server = createApp({
  auth,
  pusher,
  origin: origin.origin,
  healthy: stream.healthy,
}).listen(env.PORT || 3000, () => console.log('Chat server listening'));
async function stop() {
  await new Promise((resolve) => server.close(resolve));
  await stream.stop();
  await mongoose.disconnect();
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
