import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true },
  fps: { type: Number, required: true, default: 60, min: 1 },
  verticalRecoilDeg: { type: Number, required: true },
  endorsements: { type: Number, default: 0, min: 0 },
  player: String,
  tag: String,
  tournamentStage: String,
  description: String
}, { timestamps: true, bufferCommands: false });

schema.index({ createdAt: -1, endorsements: -1 });
export const EvidenceReel = mongoose.model('EvidenceReel', schema);
