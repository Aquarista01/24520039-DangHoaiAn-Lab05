import { status, calcZoneDelta } from '../domain.js';
const display = (v, unit) => (Number.isFinite(v) ? v + unit : '—');
export function RecoilTelemetryHud({ row: r }) {
  const delta = calcZoneDelta(r.verticalRecoilDeg, r.zone);
  const info =
    r.zone +
    ' • Zone delta ' +
    display(delta === null ? null : Number(delta.toFixed(1)), '°') +
    ' • Demo baseline • ' +
    r.title +
    ' • ';
  return (
    <>
      <div className="flex between">
        <h2>
          {r.player} / {r.tournamentStage}
        </h2>
        <strong className="kicker">
          {status(r.fps)} {r.fps > 60.6 && '· High'}
        </strong>
      </div>
      <dl className="metrics">
        <div>
          <dt>FPS</dt>
          <dd>{display(r.fps, '')}</dd>
        </div>
        <div>
          <dt>Recoil</dt>
          <dd>{display(r.verticalRecoilDeg, '°')}</dd>
        </div>
        <div>
          <dt>Sync</dt>
          <dd>{display(r.syncOffsetMs, ' ms')}</dd>
        </div>
      </dl>
      <div className="ticker">
        <span>{info}</span>
        <span aria-hidden="true">{info}</span>
      </div>
    </>
  );
}
