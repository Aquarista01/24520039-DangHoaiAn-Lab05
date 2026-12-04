import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { seedReels } from './seedReels.js';

try {
  await connectDatabase();
  const result = await seedReels();
  console.log('Inserted ' + result.upsertedCount + ' demonstration reels.');
} catch {
  console.error('Seed failed. Check the MongoDB connection and write permissions.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
