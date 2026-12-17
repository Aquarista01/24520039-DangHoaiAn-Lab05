import { useEffect, useState } from 'react';
import { useDispatch } from './AppProvider.jsx';
export async function reelsApi(path, init) {
  const r = await fetch('/api/v2/reels' + path, init);
  const data = await r.json();
  if (!r.ok) throw Error(data.error || 'Request failed.');
  return data;
}
export function useEvidenceReels() {
  const [attempt, set] = useState(0);
  const dispatch = useDispatch();
  useEffect(() => {
    const c = new AbortController();
    dispatch({ type: 'load' });
    reelsApi('', { signal: c.signal })
      .then((rows) => {
        if (!c.signal.aborted) dispatch({ type: 'loaded', rows });
      })
      .catch(() => {
        if (!c.signal.aborted)
          dispatch({ type: 'failed', error: 'Archive unavailable.' });
      });
    return () => c.abort();
  }, [attempt, dispatch]);
  return () => set((n) => n + 1);
}
