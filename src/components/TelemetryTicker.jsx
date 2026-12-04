export function TelemetryTicker({ item }) {
  const line = item.fps + ' FPS source · ' + item.verticalRecoilDeg + '° vertical recoil · ' + item.tournamentStage;
  return <p className="telemetry"><span className="ticker-track">
    <span>{line}</span><span aria-hidden="true">{line}</span>
  </span></p>;
}
