import { databaseUri } from './databaseUri.js';
import mongoose, { Schema } from 'mongoose';
const text = { type: String, required: true, trim: true, maxLength: 120 };
const metric = { type: Number, required: true, validate: Number.isFinite };
export const Reel = mongoose.model(
  'EvidenceReel',
  new Schema(
    {
      title: text,
      videoUrl: { ...text, match: /^\/media\/[\w-]+\.webm$/ },
      player: text,
      tag: text,
      tournamentStage: text,
      zone: { ...text, enum: ['SEA', 'EU'] },
      fps: { ...metric, min: 0.01 },
      verticalRecoilDeg: metric,
      syncOffsetMs: metric,
      endorsements: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger,
      },
    },
    { timestamps: true },
  ),
);
const signature = new Schema(
  {
    reelId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'EvidenceReel',
    },
    voterHash: { ...text, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: true },
);
signature.index({ reelId: 1, voterHash: 1 }, { unique: true });
export const Signature = mongoose.model('AppealSignature', signature);
export async function connect(uri) {
  await mongoose.connect(databaseUri(uri));
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== 'isdbgrid')
    throw Error('Replica set required');
  await Promise.all([Reel.init(), Signature.init()]);
}
export async function seed() {
  for (const [i, fps] of [60, 59.3, 54.9, 59.4, 60.6, 55].entries()) {
    const player = i % 2 ? 'TanVuu' : 'Himass';
    const tournamentStage = [
      'Qualifier',
      'Final',
      'Final',
      'Qualifier',
      'Semifinal',
      'Final',
    ][i];
    const id = '65000000000000000000000' + i;
    const row = {
      createdAt: new Date(),
      updatedAt: new Date(),
      title: 'Calibration ' + String(i + 1).padStart(2, '0'),
      videoUrl: '/media/training.webm',
      player,
      tag: 'Demo',
      tournamentStage,
      zone: i % 2 ? 'EU' : 'SEA',
      fps,
      verticalRecoilDeg: [14.2, 13, 13.8, 14.6, 15, 12][i],
      syncOffsetMs: [0, 3, 8, -1, 1, 4][i],
    };
    await Reel.updateOne(
      { _id: id },
      { $setOnInsert: row },
      { upsert: true, runValidators: true, timestamps: false },
    );
  }
}
export async function endorse(reelId, voterHash) {
  return mongoose.connection.transaction(async (session) => {
    if (!(await Reel.exists({ _id: reelId }).session(session))) return null;
    await Signature.create([{ reelId, voterHash }], { session });
    const updated = await Reel.findByIdAndUpdate(
      reelId,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true, session },
    );
    if (!updated) throw Error('Counter update failed');
    return updated;
  });
}
