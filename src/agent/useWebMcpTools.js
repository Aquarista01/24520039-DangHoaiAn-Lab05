import { useEffect, useState } from 'react';
import { createTools } from './toolHandlers.js';
import { register } from './webmcpRegistry.js';
export function useWebMcpTools(enabled, actions) {
  const [status, set] = useState('Checking');
  useEffect(() => {
    if (!enabled) return;
    const life = new AbortController();
    const r = register(
      window,
      createTools({ ...actions, signal: life.signal }),
    );
    r.ready.then((value) => {
      if (!life.signal.aborted) set(value);
    });
    return () => {
      life.abort();
      r.dispose();
    };
  }, [enabled, actions]);
  return enabled ? status : 'Off';
}
