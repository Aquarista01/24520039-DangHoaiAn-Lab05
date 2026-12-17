import { renderEnvironment } from './renderEnvironment.js';
const web = renderEnvironment(process.env);
for (const key of Object.keys(process.env)) {
  if (
    key.startsWith('VITE_') ||
    ['MONGODB_URI', 'PUSHER_SECRET', 'PUSHER_APP_ID'].includes(key)
  )
    delete process.env[key];
}
Object.assign(process.env, web);
const { build } = await import('vite');
await build({ mode: 'production', envDir: false });
