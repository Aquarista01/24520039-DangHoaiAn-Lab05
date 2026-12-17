import { initializeApp } from 'firebase/app';
import {
  getAuth,
  connectAuthEmulator,
  signInWithCredential,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
const env = import.meta.env;
export const local = import.meta.env.MODE === 'emulator';
const config = local
  ? {
      apiKey: 'emulator-only',
      projectId: 'demo-lab05',
      authDomain: 'demo-lab05.firebaseapp.com',
    }
  : {
      apiKey: env.VITE_FIREBASE_API_KEY,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      appId: env.VITE_FIREBASE_APP_ID,
    };
export const auth =
  Object.values(config).every(Boolean) &&
  (local || (env.VITE_PUSHER_KEY && env.VITE_PUSHER_CLUSTER))
    ? getAuth(initializeApp(config))
    : null;
if (local)
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
export function login() {
  if (local) {
    const sub = crypto.randomUUID();
    const token = JSON.stringify({
      sub,
      email: sub + '@example.com',
      name: 'Sample member',
      email_verified: true,
    });
    return signInWithCredential(auth, GoogleAuthProvider.credential(token));
  }
  return signInWithPopup(auth, new GoogleAuthProvider());
}
