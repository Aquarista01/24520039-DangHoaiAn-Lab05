import { useId, useRef, useState } from 'react';
import { useReelPlayback } from '../hooks/useReelPlayback.js';
import { TelemetryTicker } from './TelemetryTicker.jsx';

export function ReelCard({ item, activeVideo, onEndorse }) {
  const playback = useReelPlayback(activeVideo);
  const [muted, setMuted] = useState(true);
  const titleId = useId();
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function endorse() {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    setError('');
    try {
      await onEndorse(item._id);
    } catch {
      setError('Could not confirm this endorsement. Check the count before trying again.');
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }
  return <article ref={playback.card} className="reel" aria-labelledby={titleId}>
    <video ref={playback.video} src={item.videoUrl} muted={muted} loop playsInline preload="metadata"
      onPlay={playback.onPlay} onPause={playback.onPause} aria-label={item.title} />
    <div className="caption">
      <p className="reel-player">{item.player} / {item.tag}</p><h2 id={titleId}>{item.title}</h2>
      <TelemetryTicker item={item} />
      <div className="media-tools">
        <button onClick={playback.togglePlayback} aria-label={playback.playing ? 'Pause video' : 'Play video'}>{playback.playing ? 'Pause' : 'Play'}</button>
        <button onClick={() => setMuted(value => !value)} aria-label={muted ? 'Unmute video' : 'Mute video'}>{muted ? 'Unmute' : 'Mute'}</button>
        {onEndorse && <button disabled={saving} onClick={endorse}>{saving ? 'Saving…' : 'Endorse'}</button>}
        <span><output aria-label="Endorsements">{item.endorsements}</output> endorsements</span>
      </div>
      {playback.notice && <p role="status">{playback.notice}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </article>;
}
