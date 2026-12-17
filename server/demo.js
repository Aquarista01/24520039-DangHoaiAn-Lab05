import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { connect, seed } from './store.js';
import { appFor } from './app.js';
import { replica } from './replica.js';
const db = await replica();
await connect(db.getUri());
await seed();
const code = process.env.TEST_CODE || randomBytes(32).toString('hex');
const port = Number(process.env.PORT || 4173);
const server = appFor([code]).listen(port, '127.0.0.1', () => {
  console.log('Disposable demo at http://127.0.0.1:' + port);
  if (!process.env.TEST_CODE) console.log('Temporary demo voter code:', code);
});
async function stop() {
  server.close();
  await mongoose.disconnect();
  await db.stop();
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
