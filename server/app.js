import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { evidence, record } from '../src/data/evidence.js';
export function createApp() {
  const app = express();
  app.use(
    '/api',
    rateLimit({
      limit: 100,
      windowMs: 60000,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Read limit reached.' },
    }),
  );
  const base = '/api/v2/reels';
  app.get(base, (req, res) =>
    res.json(evidence.map(({ reelId, player }) => ({ reelId, player }))),
  );
  app.get(base + '/:id/:part', (req, res) => {
    const row = evidence.find((r) => r.reelId === req.params.id);
    if (!row || !['telemetry', 'timeline'].includes(req.params.part))
      return res.status(404).json({ error: 'Unknown record.' });
    res.json(record(row, req.params.part));
  });
  app.use(express.static('dist'));
  app.use(express.static('public'));
  return app;
}
