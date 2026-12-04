export function TelemetryTicker({ item }) {
  return <p className="telemetry"><span className="ticker-track">
    {item.fps} FPS source · {item.verticalRecoilDeg}° vertical recoil · {item.tournamentStage}
  </span></p>;
}
