import { useRef } from 'react';
import { ReelCard } from './ReelCard.jsx';
import '../styles/Reels.css';

export function ReelsFeed({ items, onEndorse }) {
  const activeVideo = useRef(null);
  if (!items.length) return <p role="status">No reels available.</p>;
  return <section className="reels-feed" tabIndex={0} aria-label="Telemetry reel feed">
    {items.map(item => <ReelCard key={item._id} item={item} activeVideo={activeVideo} onEndorse={onEndorse} />)}
  </section>;
}
