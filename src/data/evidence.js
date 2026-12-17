// Classroom fixtures. Times are constructed UTC examples, never official logs.
export const evidence = [
  {
    reelId: 'h01',
    player: 'Himass',
    fps: 60,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    evidenceAt: '2026-09-23T12:00:01.500Z',
  },
  {
    reelId: 't01',
    player: 'TanVuu',
    fps: 59.3,
    verticalRecoilDeg: 13,
    syncOffsetMs: 3,
    evidenceAt: null,
  },
  {
    reelId: 't02',
    player: 'TanVuu',
    fps: 54.9,
    verticalRecoilDeg: 15,
    syncOffsetMs: -6,
    evidenceAt: '2026-09-23T11:59:50.000Z',
  },
];
export const scenarioAt = '2026-09-23T12:00:00.000Z';
export const metrics = ({ fps, verticalRecoilDeg, syncOffsetMs }) => ({
  fps,
  verticalRecoilDeg,
  syncOffsetMs,
});
export function record(row, part) {
  const { reelId, player, evidenceAt, fps } = row;
  const base = { reelId, player, source: 'Demonstration data' };
  if (part === 'telemetry')
    return {
      ...base,
      ...metrics(row),
      stability: fps >= 59.4 ? 'Nominal' : fps >= 55 ? 'Marginal' : 'Desync',
    };
  const deltaMs = evidenceAt
    ? Date.parse(evidenceAt) - Date.parse(scenarioAt)
    : null;
  return {
    ...base,
    scenarioAt,
    evidenceAt,
    deltaMs,
    comparison:
      deltaMs === null
        ? 'Unavailable'
        : deltaMs === 0
          ? 'Simultaneous'
          : deltaMs > 0
            ? 'After'
            : 'Before',
    warning: evidenceAt
      ? 'No official ban log.'
      : 'Missing evidence time and official ban log.',
  };
}
