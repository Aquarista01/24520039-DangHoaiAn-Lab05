import { useRef, useState } from 'react';
import { evidence } from './data/evidence.js';
import { ReelsFeed } from './components/ReelsFeed.jsx';

export default function App() {
  const [items, setItems] = useState(evidence);
  const records = useRef(new Map(evidence.map(item => [item._id, item])));
  async function endorse(id) {
    const current = records.current.get(id);
    const updated = { ...current, endorsements: current.endorsements + 1 };
    records.current.set(id, updated);
    setItems(previous => previous.map(item => item._id === id ? updated : item));
    return updated;
  }
  return <main className="reel-desk">
    <header className="desk-header"><h1>Telemetry reels</h1><p>Demonstration footage · Local counters</p></header>
    <ReelsFeed items={items} onEndorse={endorse} />
  </main>;
}
