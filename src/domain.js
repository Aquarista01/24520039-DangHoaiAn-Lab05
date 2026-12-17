export const initial = {
  rows: [],
  player: '',
  stage: '',
  page: 1,
  theme: 'dark',
  loading: true,
  error: '',
  active: null,
  votes: {},
};
export function reduce(s, a) {
  switch (a.type) {
    case 'theme':
      return { ...s, theme: s.theme === 'dark' ? 'light' : 'dark' };
    case 'filter':
      return {
        ...s,
        player: a.player ?? s.player,
        stage: a.stage ?? s.stage,
        page: 1,
        active: null,
      };
    case 'page':
      return { ...s, page: a.page, active: null };
    case 'active':
      return s.active === a.id ? s : { ...s, active: a.id };
    case 'load':
      return { ...s, loading: true, error: '' };
    case 'failed':
      return { ...s, loading: false, error: a.error };
    case 'loaded':
      return { ...s, loading: false, rows: a.rows };
    case 'vote':
      return { ...s, votes: { ...s.votes, [a.id]: a.message } };
    case 'voted':
      return {
        ...s,
        rows: s.rows.map((r) => (r._id === a.row._id ? a.row : r)),
        votes: { ...s.votes, [a.row._id]: 'Endorsed' },
      };
    default:
      return s;
  }
}
export function pageOf({ rows, player, stage, page }) {
  const filtered = rows.filter(
    (r) =>
      (!player || r.player === player) &&
      (!stage || r.tournamentStage === stage),
  );
  const pages = Math.ceil(filtered.length / 3) || 1;
  const current = Math.min(pages, Math.max(1, page));
  return {
    items: filtered.slice(3 * (current - 1), 3 * current),
    pages,
    current,
    total: filtered.length,
  };
}
export const status = (fps) =>
  !Number.isFinite(fps) || fps <= 0
    ? 'UNKNOWN'
    : fps < 55
      ? 'DESYNC'
      : fps < 59.4
        ? 'MARGINAL'
        : 'NOMINAL';
export function calcZoneDelta(angle, zone) {
  const base = { SEA: 14, EU: 13 };
  return Number.isFinite(angle) && Object.hasOwn(base, zone)
    ? angle - base[zone]
    : null;
}
