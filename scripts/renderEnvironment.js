import { databaseUri } from '../server/databaseUri.js';

export function renderEnvironment(env) {
  for (const key of [
    'MONGODB_URI',
    'FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_APP_ID',
    'PUSHER_APP_ID',
    'PUSHER_KEY',
    'PUSHER_SECRET',
    'PUSHER_CLUSTER',
  ]) {
    if (!env[key]?.trim()) throw Error('Missing Render variable ' + key);
  }
  if (env.FIREBASE_AUTH_EMULATOR_HOST || env.VITE_API_BASE_URL)
    throw Error('Render requires live authentication and a same-origin API');
  if (!databaseUri(env.MONGODB_URI).startsWith('mongodb+srv://'))
    throw Error('The Render blueprint requires an Atlas SRV URI');
  return {
    VITE_FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
    VITE_FIREBASE_API_KEY: env.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_APP_ID: env.VITE_FIREBASE_APP_ID,
    VITE_FIREBASE_AUTH_DOMAIN: env.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_PUSHER_KEY: env.PUSHER_KEY,
    VITE_PUSHER_CLUSTER: env.PUSHER_CLUSTER,
  };
}
