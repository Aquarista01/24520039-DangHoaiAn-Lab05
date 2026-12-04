import { useId, useRef, useState } from 'react';
import { TelemetryTicker } from './TelemetryTicker.jsx';

export function ReelCard({ item, onEndorse }) {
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
  return <article className="reel" aria-labelledby={titleId}>
    <video src={item.videoUrl} muted loop playsInline preload="metadata" controls aria-label={item.title} />
    <div className="caption">
      <p className="reel-player">{item.player} / {item.tag}</p><h2 id={titleId}>{item.title}</h2>
      <TelemetryTicker item={item} />
      <div className="media-tools">
        {onEndorse && <button disabled={saving} onClick={endorse}>{saving ? 'Saving…' : 'Endorse'}</button>}
        <span><output aria-label="Endorsements">{item.endorsements}</output> endorsements</span>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  </article>;
}
