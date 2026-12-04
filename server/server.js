import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { once } from 'node:events';

try {
  await connectDatabase();
  const port = Number(process.env.PORT || 4000);
  const server = createApp().listen(port);
  await once(server, 'listening');
  console.log('Reel API listening on port ' + server.address().port);
  const close = () => server.close(() => mongoose.disconnect());
  process.once('SIGTERM', close);
  process.once('SIGINT', close);
} catch {
  console.error('Startup failed. Check MONGODB_URI, PORT and service availability.');
  await mongoose.disconnect();
  process.exitCode = 1;
}
