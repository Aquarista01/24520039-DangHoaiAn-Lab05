import express from 'express';
import { createHash } from 'node:crypto';
import { Reel, endorse } from './store.js';
const digest = (t) => createHash('sha256').update(t).digest('hex');
export function appFor(tokens) {
  if (!tokens?.length || tokens.some((t) => !/^\w{32,128}$/.test(t)))
    throw Error('Set VOTER_TOKENS to comma-separated high-entropy hex strings');
  const enrolled = new Set(tokens.map(digest));
  const app = express();
  const path = '/api/v2/reels';
  app.get(path, async (req, res) =>
    res
      .set('Cache-Control', 'no-store')
      .json(await Reel.find().sort({ _id: 1 }).lean()),
  );
  async function sign(req, res) {
    const token = /^Bearer (\w{32,128})$/.exec(req.get('Authorization'))?.[1];
    if (!token || !enrolled.has(digest(token)))
      return res.status(401).json({ error: 'Enter a valid voter code.' });
    if (
      !/^[0-9a-f]{24}$/i.test(req.params.id) ||
      Number(req.get('content-length')) > 0 ||
      req.get('transfer-encoding')
    )
      return res.status(400).json({ error: 'Invalid request.' });
    const row = await endorse(req.params.id, digest(token));
    if (!row) return res.status(404).json({ error: 'Reel not found.' });
    res.json(row);
  }
  app.patch(path + '/:id/endorse', sign);
  app.post(path + '/:id/signatures', sign);
  app.use(express.static('dist'));
  app.use((err, req, res, next) =>
    err.code === 11000
      ? res.status(409).json({ error: 'Already endorsed.' })
      : res.status(500).json({ error: 'Could not complete request.' }),
  );
  return app;
}
