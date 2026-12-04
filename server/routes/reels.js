import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';

export const reels = Router();

reels.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ error: 'Invalid reel ID.' });
  next();
});

function sendReel(res, reel) {
  if (!reel) return res.status(404).json({ error: 'Reel not found.' });
  return res.json(reel);
}

reels.get('/', async (_req, res) => {
  res.json(await EvidenceReel.find().sort({ createdAt: -1, endorsements: -1, _id: 1 }).lean());
});

reels.get('/:id', async (req, res) => {
  sendReel(res, await EvidenceReel.findById(req.params.id).lean());
});

reels.patch('/:id/endorse', async (req, res) => {
  const hasBody = Number(req.headers['content-length']) > 0 || Boolean(req.headers['transfer-encoding']);
  if (hasBody && (!req.is('application/json') || !req.body || Array.isArray(req.body) || Object.keys(req.body).length > 0)) {
    return res.status(400).json({ error: 'Send an empty endorsement request.' });
  }
  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );
  sendReel(res, updated);
});
