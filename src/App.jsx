import { createContext, useCallback, useContext, useState } from 'react';
import { AppProvider, useApp, useDispatch } from './AppProvider.jsx';
import { pageOf } from './domain.js';
import { useEvidenceReels, reelsApi } from './api.js';
import { ReelsFeed } from './components/ReelsFeed.jsx';
import './styles/archive.css';
const Code = createContext('');
function EndorseButton({ row }) {
  const code = useContext(Code);
  const dispatch = useDispatch();
  const id = row._id;
  const message = useApp().votes[id];
  async function sign() {
    dispatch({ type: 'vote', id, message: 'Signing…' });
    try {
      const updated = await reelsApi('/' + id + '/endorse', {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + code },
      });
      dispatch({ type: 'voted', row: updated });
    } catch (error) {
      dispatch({ type: 'vote', id, message: error.message });
    }
  }
  return (
    <div className="flex between">
      <span>
        {row.endorsements} signature{row.endorsements === 1 ? '' : 's'}
      </span>
      <span role="status">{message || (!code && 'Enter code in archive')}</span>
      <button
        className="primary"
        disabled={
          !code ||
          ['Signing…', 'Endorsed', 'Already endorsed.'].includes(message)
        }
        onClick={sign}
      >
        Endorse
      </button>
    </div>
  );
}
function Archive() {
  const s = useApp(),
    dispatch = useDispatch();
  const { items, pages, current, total } = pageOf(s);
  const [code, setCode] = useState('');
  const retry = useEvidenceReels();
  const activate = useCallback(
    (id) => dispatch({ type: 'active', id }),
    [dispatch],
  );
  const filter = (player, stage) => dispatch({ type: 'filter', player, stage });
  return (
    <main className={'archive ' + s.theme}>
      <section className="desk stack" aria-label="Archive controls">
        <header className="flex between">
          <span className="brand">Signal / 05</span>
          <button
            onClick={() => dispatch({ type: 'theme' })}
            aria-pressed={s.theme === 'light'}
          >
            Light mode
          </button>
        </header>
        <div className="stack">
          <p className="kicker">Handcam index · Demo</p>
          <h1>Reel archive</h1>
          <p className="dim">
            #JusticeForHimassTanVuu
            <br />
            23 Sep 2026 · Unverified case date. All reels use the Exercise 1.1
            calibration clip and sample metrics.
          </p>
        </div>
        <div className="pair">
          {['player', 'stage'].map((key) => (
            <label key={key}>
              {key === 'player' ? 'Player' : 'Stage'}
              <select
                value={s[key]}
                onChange={(e) =>
                  dispatch({ type: 'filter', [key]: e.target.value })
                }
              >
                <option value="">All</option>
                {[
                  ...new Set(
                    s.rows.map((r) =>
                      key === 'player' ? r.player : r.tournamentStage,
                    ),
                  ),
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="flex between">
          <h2>{total} reels</h2>
          <button onClick={() => filter('', '')}>All evidence</button>
        </div>
        {s.loading ? (
          <p role="status">Loading archive…</p>
        ) : s.error ? (
          <div role="alert">
            {s.error} <button onClick={retry}>Retry</button>
          </div>
        ) : !items.length ? (
          <p>No matching reels.</p>
        ) : (
          <>
            <nav className="stack" aria-label="Evidence grid">
              {items.map((r) => (
                <button
                  className="flex between"
                  key={r._id}
                  aria-pressed={s.active === r._id}
                  onClick={() =>
                    document
                      .getElementById('reel-' + r._id)
                      ?.scrollIntoView({ block: 'start' })
                  }
                >
                  <span>
                    {r.player} · {r.tournamentStage}
                  </span>
                  <small>{r.fps} fps</small>
                </button>
              ))}
            </nav>
            <div className="flex between">
              <button
                disabled={current <= 1}
                onClick={() => dispatch({ type: 'page', page: current - 1 })}
              >
                Previous
              </button>
              {current} / {pages}
              <button
                disabled={current >= pages}
                onClick={() => dispatch({ type: 'page', page: current + 1 })}
              >
                Next
              </button>
            </div>
          </>
        )}
        <label>
          Voter code
          <input
            type="password"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value.trim())}
            placeholder="Paste your issued code"
          />
        </label>
      </section>
      <Code value={code}>
        <ReelsFeed
          key={JSON.stringify([s.player, s.stage, current])}
          items={items}
          onActive={activate}
          Action={EndorseButton}
        />
      </Code>
    </main>
  );
}
export default function App() {
  return (
    <AppProvider>
      <Archive />
    </AppProvider>
  );
}
