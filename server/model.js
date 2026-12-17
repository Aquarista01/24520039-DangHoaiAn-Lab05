import { databaseUri } from './databaseUri.js';
import mongoose from 'mongoose';
import { rooms } from '../src/rooms.js';
const name = { type: String, required: true, maxLength: 128 };
const schema = new mongoose.Schema(
  {
    roomId: { ...name, enum: rooms.map((r) => r.id) },
    senderUid: name,
    senderName: { ...name, trim: true },
    role: { ...name, enum: ['member'] },
    text: { type: String, required: true, trim: true, maxLength: 1000 },
  },
  { timestamps: true, versionKey: false },
);
schema.index({ roomId: 1, createdAt: -1, _id: -1 });
export const Message = mongoose.model('Message', schema);
export async function connect(uri) {
  await mongoose.connect(databaseUri(uri));
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== 'isdbgrid')
    throw Error('MongoDB replica set or Atlas required');
  await Message.init();
}
