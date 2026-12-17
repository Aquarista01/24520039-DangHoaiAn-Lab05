import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';
import { useDispatch } from './AppProvider.jsx';
import { channelName } from './rooms.js';
import { api, path } from './chatApi.js';
import { local } from './firebase.js';

export function useRealtimeRoom(user, room, revision) {
  const socket = useRef();
  const dispatch = useDispatch();
  useEffect(() => {
    const c = new AbortController();
    const p = new Pusher(local ? 'local' : import.meta.env.VITE_PUSHER_KEY, {
      cluster: local ? 'mt1' : import.meta.env.VITE_PUSHER_CLUSTER,
      forceTLS: !local,
      enabledTransports: ['ws'],
      enableStats: false,
      ...(local && { wsHost: '127.0.0.1', wsPort: 6011 }),
      channelAuthorization: {
        customHandler: ({ socketId, channelName }, done) => {
          api(user, 'pusher/auth', c.signal, {
            socket_id: socketId,
            channel_name: channelName,
          }).then(
            (result) => done(null, result),
            (err) => done(err, null),
          );
        },
      },
    });
    socket.current = p;
    function state({ current }) {
      if (current !== 'connected')
        dispatch({ type: 'connection', status: 'Reconnecting' });
    }
    p.connection.bind('state_change', state);
    return () => {
      c.abort();
      p.connection.unbind('state_change', state);
      p.disconnect();
    };
  }, [user, dispatch]);
  useEffect(() => {
    const p = socket.current;
    const name = channelName(room);
    const channel = p.subscribe(name);
    function sync() {
      dispatch({ type: 'connection', room, status: 'Connected' });
      dispatch({ type: 'refresh', room });
    }
    function append(payload) {
      if (payload.roomId === room)
        dispatch({ type: 'APPEND_MESSAGE', room, payload });
    }
    function fail() {
      dispatch({ type: 'connection', room, status: 'Subscription failed' });
    }
    channel.bind('pusher:subscription_succeeded', sync);
    channel.bind('pusher:subscription_error', fail);
    channel.bind('message', append);
    if (channel.subscribed) sync();
    return () => {
      channel.unbind_all();
      p.unsubscribe(name);
    };
  }, [room, user, dispatch]);
  useEffect(() => {
    const c = new AbortController();
    api(user, path(room), c.signal)
      .then((rows) => {
        if (!c.signal.aborted) dispatch({ type: 'history', room, rows });
      })
      .catch(() => {
        if (!c.signal.aborted)
          dispatch({ type: 'error', room, message: 'Cannot load history.' });
      });
    return () => c.abort();
  }, [room, revision, user, dispatch]);
}
