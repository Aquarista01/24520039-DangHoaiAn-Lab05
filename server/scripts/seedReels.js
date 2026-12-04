import { evidence } from '../../src/data/evidence.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

export async function seedReels() {
  const now = new Date();
  return EvidenceReel.bulkWrite(evidence.map(item => ({
    updateOne: {
      filter: { _id: item._id },
      update: { $setOnInsert: { ...item, createdAt: now, updatedAt: now } },
      upsert: true,
      timestamps: false
    }
  })));
}
