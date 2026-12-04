import { useEffect, useRef, useState } from 'react';
import { ReelsFeed } from './components/ReelsFeed.jsx';

const base = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4280/api/v2/reels';
export default function App() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const busy = useRef(new Set());
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus('loading');
      try {
        const response = await fetch(base, { signal: controller.signal });
        if (!response.ok) throw new Error('Read failed');
        const rows = await response.json();
        if (!controller.signal.aborted) { setItems(rows); setStatus('ready'); }
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    }
    load();
    return () => controller.abort();
  }, [refresh]);
  async function endorse(id) {
    if (busy.current.has(id)) throw new Error('Endorsement pending');
    busy.current.add(id);
    setSaving(true);
    try {
      const response = await fetch(base + '/' + id + '/endorse', { method: 'PATCH' });
      if (!response.ok) throw new Error('Endorsement unconfirmed');
      const updated = await response.json();
      setItems(previous => previous.map(item => item._id === id ? updated : item));
      return updated;
    } finally {
      busy.current.delete(id);
      setSaving(busy.current.size > 0);
    }
  }
  return <main className="reel-desk"><header className="desk-header"><h1>Telemetry reels</h1>
    <p>Demonstration footage · Database counters</p>
    <button disabled={saving || status === 'loading'} onClick={() => setRefresh(n => n + 1)}>Refresh counts</button>
  </header>
    {status === 'loading' && <p role="status">Loading reels…</p>}
    {status === 'error' && <p role="alert">Unable to load reels. Refresh to try again.</p>}
    {status === 'ready' && <ReelsFeed items={items} onEndorse={endorse} />}
  </main>;
}
