import mongoose from 'mongoose';
import { connect, seed } from './store.js';
try {
  await connect(process.env.MONGODB_URI);
  await seed();
} finally {
  await mongoose.disconnect();
}
