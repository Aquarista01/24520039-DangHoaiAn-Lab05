import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { Message } from './model.js';
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { rooms, allowed, channelName } from '../src/rooms.js';
const message = z.strictObject({ text: z.string().trim().min(1).max(1000) });
const subscription = z.strictObject({
  socket_id: z.string().regex(/^\d+\.\d+$/),
  channel_name: z.string().max(100),
});
export function createApp({ auth, pusher, origin, healthy }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(
    '/api',
    cors({ origin, methods: ['GET', 'POST'] }),
    (req, res, next) => {
      res.set('Cache-Control', 'no-store');
      next();
    },
  );
  app.get('/api/health', (req, res) => {
    const ok = healthy();
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use('/api', verifyFirebaseToken(auth), express.json({ limit: '12kb' }));
  app.get('/api/rooms', (req, res) => res.json(rooms));
  const path = '/api/rooms/:roomId/messages';
  const forbidden = (res) => res.status(403).json({ error: 'Unknown room.' });
  const invalid = (res) => res.status(400).json({ error: 'Invalid payload.' });
  app.get(path, async (req, res) => {
    const { roomId } = req.params;
    if (!allowed(roomId)) return forbidden(res);
    const rows = await Message.find({ roomId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(100)
      .lean();
    res.json(rows.reverse());
  });
  app.post(path, async (req, res) => {
    const { roomId } = req.params;
    if (!allowed(roomId)) return forbidden(res);
    const body = message.safeParse(req.body);
    if (!body.success) return invalid(res);
    const senderName = req.user.name?.trim().slice(0, 128) || 'Member';
    const row = await Message.create({
      roomId,
      senderUid: req.user.uid,
      senderName,
      role: 'member',
      text: body.data.text,
    });
    res.status(201).json(row);
  });
  app.post('/api/pusher/auth', (req, res) => {
    const body = subscription.safeParse(req.body);
    if (!body.success) return invalid(res);
    const { socket_id, channel_name } = body.data;
    if (!rooms.some((room) => channelName(room.id) === channel_name))
      return forbidden(res);
    res.json(pusher.authorizeChannel(socket_id, channel_name));
  });
  app.use(express.static('dist'));
  app.use((err, req, res, next) => {
    if (
      err.status === 400 ||
      err.status === 413 ||
      err.name === 'ValidationError'
    )
      return invalid(res);
    res.status(500).json({ error: 'Chat service unavailable.' });
  });
  return app;
}
