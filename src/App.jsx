import { useEffect, useMemo, useRef, useState } from 'react';
import { AppProvider, useDispatch, useApp } from './AppProvider.jsx';
import { createTools } from './agent/toolHandlers.js';
import { useWebMcpTools } from './agent/useWebMcpTools.js';
import { evidence, metrics } from './data/evidence.js';
import './styles/desk.css';

function useConsent() {
  const dispatch = useDispatch();
  const pending = useRef(null);
  const [review, setReview] = useState(null);
  const actions = useMemo(
    () => ({
      stage: (text) => dispatch({ type: 'stage', text }),
      consent: (text, signal, manual) =>
        new Promise((resolve) => {
          if (signal.aborted || pending.current) return resolve(false);
          const cancel = () => finish(false);
          function finish(ok) {
            if (pending.current !== finish) return;
            pending.current = null;
            signal.removeEventListener('abort', cancel);
            setReview(null);
            resolve(ok === true);
          }
          pending.current = finish;
          signal.addEventListener('abort', cancel, { once: true });
          setReview({ text, finish, manual });
        }),
    }),
    [dispatch],
  );
  return { review, actions };
}
function ConsentDialog({ review }) {
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="title"
      onCancel={() => review.finish(false)}
    >
      <div className="stack">
        <p className="kicker">
          {review.manual ? 'Manual review' : 'Agent request'} · Local only
        </p>
        <h2 id="title">Stage this exact draft?</h2>
        <p>{review.text}</p>
        <p>Approval saves this draft in memory. Nothing will be sent.</p>
        <div className="flex">
          <button onClick={() => review.finish(false)}>Decline</button>
          <button
            className="primary"
            onClick={(e) => review.finish(e.nativeEvent.isTrusted)}
          >
            Approve draft
          </button>
        </div>
      </div>
    </dialog>
  );
}
const json = (data) => JSON.stringify(data, null, 2);
function Inspector({ tools, row }) {
  const [result, set] = useState(null);
  useEffect(() => {
    const c = new AbortController();
    Promise.all(
      tools.slice(0, 2).map((t) => t.manual({ reelId: row.reelId }, c.signal)),
    ).then(([a, b]) => {
      if (!c.signal.aborted) set(a.ok && b.ok ? [a.data, b.data] : []);
    });
    return () => c.abort();
  }, [tools, row]);
  if (!result) return <p role="status">Loading evidence…</p>;
  if (!result.length)
    return (
      <p role="alert">Evidence unavailable. Check the API or rate limit.</p>
    );
  const [a, b] = result;
  return (
    <section className="panel stack">
      <div className="flex between">
        <h2>
          {a.player} / {a.reelId}
        </h2>
        <span className="kicker">{a.stability}</span>
      </div>
      <dl className="stats">
        {[
          ['FPS', a.fps],
          ['Recoil', a.verticalRecoilDeg + '°'],
          ['Sync', a.syncOffsetMs + ' ms'],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h2>Timeline comparison</h2>
      <dl className="timeline">
        <dt>Scenario ban · UTC</dt>
        <dd>{b.scenarioAt}</dd>
        <dt>Evidence · UTC</dt>
        <dd>{b.evidenceAt || 'Unavailable'}</dd>
      </dl>
      <p>
        {b.comparison} {b.deltaMs !== null && ' · ' + b.deltaMs + ' ms'}
      </p>
      <small>{b.warning}</small>
    </section>
  );
}
function AgentToolPanel({ tools, row }) {
  const { tool } = useApp(),
    dispatch = useDispatch();
  const current = tools[tool],
    read = current.annotations.readOnlyHint;
  const args = {
    reelId: row.reelId,
    ...(!read && { verifiedData: metrics(row) }),
  };
  const controller = useRef();
  const [result, set] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => controller.current?.abort(), []);
  async function invoke() {
    const c = (controller.current = new AbortController());
    setBusy(true);
    const response = await current.manual(args, c.signal);
    if (!c.signal.aborted) {
      set(response);
      setBusy(false);
    }
  }
  return (
    <section className="panel stack">
      <h2>Tool directory</h2>
      {tools.map((t, i) => (
        <button
          className="flex between"
          aria-pressed={i === tool}
          key={t.name}
          onClick={() => dispatch({ type: 'tool', index: i })}
        >
          <span>{t.name}</span>
          <small>
            {t.annotations.readOnlyHint ? 'Read only' : 'Local write'}
          </small>
        </button>
      ))}
      <p>{current.description}</p>
      <details>
        <summary>Input schema</summary>
        <pre>{json(current.inputSchema)}</pre>
      </details>
      <p className="kicker">Manual invocation</p>
      <pre>{json(args)}</pre>
      {busy ? (
        <button
          onClick={() => {
            controller.current.abort();
            setBusy(false);
            set({ ok: false, error: 'Canceled' });
          }}
        >
          Cancel
        </button>
      ) : (
        <button className="primary" onClick={invoke}>
          {read ? 'Run query' : 'Review draft'}
        </button>
      )}
      {result && <pre role="status">{json(result)}</pre>}
    </section>
  );
}
function Desk() {
  const s = useApp(),
    dispatch = useDispatch();
  const { actions, review } = useConsent();
  const status = useWebMcpTools(s.enabled, actions);
  const tools = useMemo(() => createTools(actions), [actions]);
  const row = evidence.find((r) => r.reelId === s.id);
  return (
    <main className="desk stack">
      <header className="flex between">
        <span className="brand">Signal / 05</span>
        <div className="flex">
          <span role="status">WebMCP · {status}</span>
          <button onClick={() => dispatch({ type: 'toggle' })}>
            {s.enabled ? 'Disable' : 'Enable'} tools
          </button>
        </div>
      </header>
      <h1>Evidence copilot</h1>
      <p className="dim">
        Demonstration records only. Agent writes require an interaction client
        and approval. Manual review works independently.
      </p>
      <div className="columns">
        <div className="stack">
          <nav className="flex" aria-label="Evidence">
            {evidence.map((r) => (
              <button
                key={r.reelId}
                aria-pressed={s.id === r.reelId}
                onClick={() => dispatch({ type: 'choose', id: r.reelId })}
              >
                {r.reelId} · {r.player}
              </button>
            ))}
          </nav>
          <Inspector key={s.id} row={row} tools={tools} />
          <section className="panel stack">
            <h2>Community appeal</h2>
            <p role="status">{s.draft || 'No draft staged.'}</p>
            <small>Local session only · Publishing disabled</small>
          </section>
        </div>
        <AgentToolPanel key={s.id + s.tool} row={row} tools={tools} />
      </div>
      {review && <ConsentDialog review={review} />}
    </main>
  );
}
export default function App() {
  return (
    <AppProvider>
      <Desk />
    </AppProvider>
  );
}
