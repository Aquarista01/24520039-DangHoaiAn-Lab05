import { local } from './firebase.js';
const base = local ? '' : import.meta.env.VITE_API_BASE_URL || '';
export async function api(user, path, signal, body) {
  const token = await user.getIdToken();
  signal.throwIfAborted();
  const response = await fetch(base + '/api/' + path, {
    signal,
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok)
    throw Error(response.status === 401 ? 'Sign in again.' : 'Request failed.');
  return await response.json();
}
export const path = (room) => 'rooms/' + room + '/messages';
