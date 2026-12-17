import { rooms, allowed } from './rooms.js';
export const initial = {
  room: rooms[0].id,
  messages: {},
  drawer: false,
  connection: 'Connecting',
  loading: true,
  sending: false,
  error: '',
  sendError: '',
  revision: 0,
};
function merge(s, rows) {
  const prior = s.messages[s.room] || [];
  const byId = new Map(prior.map((m) => [m._id, m]));
  for (const row of rows)
    if (row.roomId === s.room && row._id) byId.set(row._id, row);
  if (byId.size === prior.length) return s;
  const list = [...byId.values()]
    .sort(
      (a, b) =>
        a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id),
    )
    .slice(-100);
  return { ...s, messages: { ...s.messages, [s.room]: list } };
}
export function reduce(s, a) {
  if (a.room && a.room !== s.room) return s;
  switch (a.type) {
    case 'room':
      return allowed(a.id)
        ? {
            ...s,
            room: a.id,
            drawer: false,
            loading: true,
            error: '',
            sending: false,
            sendError: '',
            connection: 'Connecting',
            revision: s.revision + 1,
          }
        : s;
    case 'drawer':
      return { ...s, drawer: a.open };
    case 'connection':
      return { ...s, connection: a.status };
    case 'refresh':
      return { ...s, revision: s.revision + 1, loading: true };
    case 'history':
      return { ...merge(s, a.rows), error: '', loading: false };
    case 'error':
      return { ...s, error: a.message, loading: false };
    case 'sending':
      return { ...s, sending: a.busy, sendError: a.error || '' };
    case 'APPEND_MESSAGE':
      return merge(s, [a.payload]);
    default:
      return s;
  }
}
