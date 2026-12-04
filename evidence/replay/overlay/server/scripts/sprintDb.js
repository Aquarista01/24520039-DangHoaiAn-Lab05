import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { seedReels } from './seedReels.js';

const mongo = await MongoMemoryServer.create({ binary: { version: '7.0.24' }, instance: { port: 28256 } });
const uri = mongo.getUri('lab05_sprint');
await mongoose.connect(uri);
await seedReels();
await mongoose.disconnect();
const child = spawn(process.execPath, ['server.js'], { stdio: 'inherit', env: { ...process.env, MONGODB_URI: uri, PORT: '4280', CLIENT_ORIGIN: 'http://127.0.0.1:4173' } });
process.on('SIGTERM', () => child.kill());
process.on('SIGINT', () => child.kill());
await once(child, 'exit');
await mongo.stop();
