import express from 'express';
import cors from 'cors';
import { reels } from './routes/reels.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', methods: ['GET', 'PATCH'] }));
  app.use(express.json({ limit: '8kb' }));
  app.use('/api/v2/reels', reels);
  app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((err, _req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: 'Invalid request.' });
    }
    res.status(500).json({ error: 'Unable to complete the request.' });
  });
  return app;
}
