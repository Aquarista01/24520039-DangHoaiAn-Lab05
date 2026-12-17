import { memo, useRef } from 'react';
import { useReelPlayback } from '../hooks/useReelPlayback.js';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';
import '../styles/reels.css';
const Player = memo(function Player({ id, src, active, onActive }) {
  const p = useReelPlayback(active, onActive, id);
  return (
    <div className="player" ref={p.card}>
      <video
        muted
        loop
        playsInline
        preload="metadata"
        ref={p.video}
        onPlay={p.onPlay}
        onPause={p.onPause}
        src={src}
        aria-label="Silent-view calibration trace with synthetic tone"
      />
      <div className="transport">
        <button onClick={p.togglePlayback}>
          {p.playing ? 'Pause' : 'Play'} video
        </button>
        <span role="status">{p.notice}</span>
      </div>
    </div>
  );
});
const ReelCard = memo(function ReelCard({ row, active, onActive, Action }) {
  return (
    <article id={'reel-' + row._id} aria-label={row.title}>
      <Player
        id={row._id}
        src={row.videoUrl}
        active={active}
        onActive={onActive}
      />
      <div className="overlay stack">
        <RecoilTelemetryHud row={row} />
        {Action && <Action row={row} />}
      </div>
    </article>
  );
});
export function ReelsFeed({ items, onActive, Action }) {
  const active = useRef(null);
  return (
    <section aria-label="Vertical reels" tabIndex={0} className="feed">
      {items.map((row) => (
        <ReelCard
          key={row._id}
          row={row}
          active={active}
          onActive={onActive}
          Action={Action}
        />
      ))}
    </section>
  );
}
