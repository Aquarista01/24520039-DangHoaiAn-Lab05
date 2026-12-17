import { memo, useId, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, login, local } from './firebase.js';
import { AppProvider, useApp, useDispatch } from './AppProvider.jsx';
import { api, path } from './chatApi.js';
import { rooms } from './rooms.js';
import { useRealtimeRoom } from './useRealtimeRoom.js';
import './styles/chat.css';

const Navigation = memo(function Navigation({ room, drawer, toggle }) {
  const dispatch = useDispatch();
  const panel = useRef();
  useEffect(() => {
    if (!drawer) return;
    panel.current.querySelector('[aria-pressed=true]')?.focus();
    const escape = (e) => {
      if (e.key === 'Escape') {
        dispatch({ type: 'drawer', open: false });
        toggle.current.focus();
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [drawer, dispatch, toggle]);
  function choose(id) {
    if (id !== room) dispatch({ type: 'room', id });
    else dispatch({ type: 'drawer', open: false });
    if (drawer) toggle.current.focus();
  }
  return (
    <nav
      id="channels"
      className={drawer ? 'open' : ''}
      ref={panel}
      aria-label="Chat rooms"
    >
      <p className="kicker">Channels / 02</p>
      {rooms.map((r) => (
        <button
          key={r.id}
          onClick={() => choose(r.id)}
          aria-pressed={r.id === room}
        >
          # {r.name}
        </button>
      ))}
    </nav>
  );
});
const Bubble = memo(function Bubble({ message: m, own }) {
  return (
    <li className={own ? 'mine' : ''}>
      <div className="meta">
        {own ? 'You' : m.senderName} ·{' '}
        <time dateTime={m.createdAt}>
          {new Date(m.createdAt).toLocaleTimeString('en', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </div>
      <p>{m.text}</p>
    </li>
  );
});
function MessageList({ messages, user }) {
  const feed = useRef();
  const pin = useRef(true);
  useEffect(() => {
    if (pin.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [messages]);
  return (
    <ol
      aria-label="Room messages"
      ref={feed}
      tabIndex={0}
      onScroll={(e) => {
        const n = e.currentTarget;
        pin.current = n.scrollHeight - n.scrollTop - n.clientHeight < 75;
      }}
    >
      {messages.map((m) => (
        <Bubble key={m._id} message={m} own={m.senderUid === user.uid} />
      ))}
    </ol>
  );
}
const Composer = memo(function Composer({ user, room, sending, error }) {
  const id = useId();
  const [text, set] = useState('');
  const dispatch = useDispatch();
  const flight = useRef();
  const input = useRef();
  useEffect(() => () => flight.current?.abort(), []);
  async function submit(e) {
    e.preventDefault();
    if (!text.trim() || sending || flight.current) return;
    const c = (flight.current = new AbortController());
    dispatch({ type: 'sending', room, busy: true });
    try {
      const payload = await api(user, path(room), c.signal, { text });
      if (c.signal.aborted) return;
      dispatch({ type: 'APPEND_MESSAGE', room, payload });
      dispatch({ type: 'sending', room, busy: false });
      set('');
      input.current.focus();
    } catch {
      if (!c.signal.aborted)
        dispatch({
          type: 'sending',
          room,
          busy: false,
          error: 'Send unconfirmed. Check history before retrying.',
        });
    } finally {
      flight.current = null;
    }
  }
  return (
    <form onSubmit={submit}>
      {error && <p role="alert">{error}</p>}
      <div className="input">
        <label htmlFor={id}>Message</label>
        <textarea
          id={id}
          ref={input}
          readOnly={sending}
          value={text}
          onChange={(e) => set(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Write to this room…"
        />
      </div>
      <button className="primary" disabled={!text.trim() || sending}>
        {sending ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
});
function ChatWorkspace({ user }) {
  const s = useApp(),
    dispatch = useDispatch();
  const toggle = useRef();
  const current = rooms.find((r) => r.id === s.room);
  const messages = s.messages[s.room] || [];
  useRealtimeRoom(user, s.room, s.revision);
  return (
    <main className="workspace">
      <header className="flex between">
        <div className="flex">
          <button
            className="toggle"
            ref={toggle}
            aria-expanded={s.drawer}
            aria-controls="channels"
            onClick={() => dispatch({ type: 'drawer', open: !s.drawer })}
          >
            Rooms
          </button>
          <span className="brand">Signal / 05</span>
        </div>
        <div className="flex">
          <small>
            {local ? 'Emulator · Sample' : user.displayName || 'Member'}
          </small>
          <button onClick={() => signOut(auth)}>Sign out</button>
        </div>
      </header>
      <div className="body">
        <Navigation room={s.room} drawer={s.drawer} toggle={toggle} />
        <section className="conversation" aria-label="Current room">
          <div className="room">
            <div className="flex between">
              <h1>{current.name}</h1>
              <span className="kicker" role="status">
                {s.connection}
              </span>
            </div>
            <small>{current.topic}</small>
            <div aria-live="polite">
              {s.loading
                ? 'Loading history…'
                : s.error ||
                  (!messages.length
                    ? 'No messages yet.'
                    : messages.length + ' recent messages')}
            </div>
            {s.error && (
              <button onClick={() => dispatch({ type: 'refresh' })}>
                Reload history
              </button>
            )}
          </div>
          <MessageList key={s.room} messages={messages} user={user} />
          <Composer
            key={'compose' + s.room}
            room={s.room}
            user={user}
            sending={s.sending}
            error={s.sendError}
          />
        </section>
      </div>
    </main>
  );
}
export default function App() {
  const [user, set] = useState(undefined),
    [error, setError] = useState(''),
    [pending, setPending] = useState(false);
  useEffect(() => {
    if (auth)
      return onAuthStateChanged(auth, set, () =>
        setError('Session unavailable.'),
      );
  }, []);
  async function enter() {
    setError('');
    setPending(true);
    try {
      await login();
    } catch {
      setError('Sign-in failed. Check configuration or allow pop-ups.');
    } finally {
      setPending(false);
    }
  }
  if (user)
    return (
      <AppProvider key={user.uid}>
        <ChatWorkspace user={user} />
      </AppProvider>
    );
  return (
    <main className="landing">
      <section className="stack">
        <span className="brand">Signal / 05</span>
        <h1>Room chat</h1>
        <p className="dim">
          Review evidence together in the appeal hub or join the tactical
          discussion.
        </p>
        {rooms.map((r) => (
          <div className="preview" key={r.id}>
            <h2># {r.name}</h2>
            <small>{r.topic}</small>
          </div>
        ))}
        {!auth ? (
          <p role="alert">Configure Firebase and Pusher before signing in.</p>
        ) : (
          <button
            className="primary"
            disabled={pending || user === undefined}
            onClick={enter}
          >
            {local ? 'Try emulator' : 'Continue with Google'}
          </button>
        )}
        {local && (
          <small>Local demo · Sample accounts and temporary messages</small>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
