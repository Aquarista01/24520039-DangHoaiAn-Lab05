# Multi-Room Real-Time Chat & Production Deploy

Đặng Hoài An · 24520039 · Web Application Development · UIT, VNU-HCM · MSc. Trần Vĩnh Khiêm

A two-room React 19 chat workspace. Community Appeal Hub hosts evidence discussion. Hen Ho Nhung Khong Yeu hosts tactical discussion. No attributed statements or conversation history are seeded. All authenticated members may choose either room. Private channels limit delivery to authorized subscriptions.

## Local demo in VS Code and PowerShell

Install Node 24, npm and Edge on Windows. Allow npm and the first MongoDB 7.0.24 download. Free ports 4173, 6011, 9099 and the Firebase emulator hub ports. Run one command at a time.

~~~powershell
git switch hw3-realtime-chat
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
npm.cmd run demo
~~~

Visit http://127.0.0.1:4173 in two separate browser profiles. Select Try emulator. Send sample text, change rooms, resize to 600 px, use Escape and sign out. Stop with Ctrl+C. No .env is needed for the demo. It builds a separate emulator bundle and starts the Firebase Auth Emulator, a disposable MongoDB replica, Express and a localhost Pusher protocol fixture. Real pusher-js opens a WebSocket. The fixture verifies the subscription signature using the Pusher server SDK. It replaces the hosted relay and provides a test-only disconnect endpoint. The Firebase modular SDK uses a sample Google credential under [emulator rules](https://firebase.google.com/docs/emulator-suite/connect_auth). Emulator tokens are unsigned. The production entry refuses emulator configuration.

## Structure and flow

- src/firebase.js and App.jsx use Google sign-in, onAuthStateChanged, logout and keyed provider teardown. AppProvider and domain.js implement split state and dispatch with ID-based merging. Navigation and the composer are memoized.
- src/useRealtimeRoom.js owns one client per session and one active room listener. Separate history reads use AbortController and refresh after subscription or reconnection. chatApi.js obtains a fresh ID token through the SDK.
- server/app.js and middleware verify Google Firebase tokens and authorize private channels separately. model.js defines the indexed Mongoose 8 model. stream.js watches inserts with the native collection cursor, checkpoints only after broadcast and backs off on failure. POST never publishes.
- tests/ contains Node and Playwright coverage plus local.js. firebase.json binds auth to loopback. The CSS container query adapts the room drawer to the workspace width.

## REST API and limits

GET /api/health returns readiness. Other paths require Authorization Bearer. GET /api/rooms returns two room descriptors. GET /api/rooms/:roomId/messages returns up to 100 messages oldest first. POST to the same URL accepts exactly {text} and returns 201 with the stored document. POST /api/pusher/auth accepts {socket_id,channel_name}. See CONTRACTS.md for statuses. Room IDs are community-appeal and hen-ho-khong-yeu. Separate retries can create separate messages. An unconfirmed send is left editable. Check history before repeating it.

## Free hosted demo

[Open the live chat](https://lab05-chat-24520039-v6gc.onrender.com/) · [Check API readiness](https://lab05-chat-24520039-v6gc.onrender.com/api/health). Allow time for Render Free to wake up. Google sign-in is enabled. Both rooms are shared by authenticated users.

Review [the nine inputs and rollout steps](DEPLOYMENT.md) before opening [the HW3 Render Blueprint](https://render.com/deploy?repo=https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/tree/hw3-realtime-chat). Use one Free service. See the [Railway fallback](DEPLOYMENT.md#railway-free-fallback) if Render access is unavailable. The live test command is read-only unless you explicitly opt into two sample messages.

## Other hosting configurations

Follow [DEPLOYMENT.md](DEPLOYMENT.md) for every variable in .env.example, provider setup, Atlas, TLS and hosting. Copy .env.example to .env, supply your own credentials, run `npm.cmd run build` then `npm.cmd start`. For development with the real API on 3000, use NODE_ENV=development, FRONTEND_ORIGIN=http://localhost:5173 and a blank VITE_API_BASE_URL. Run `npm.cmd run dev` separately with that origin authorized in Firebase.

The checkpoint is in memory. During downtime or oplog expiry a fresh watch can miss events. Retry may redeliver an event. Rejoin or refresh recovers the latest 100 persisted messages. Use one server instance. The public landing page and anonymous API protections passed live checks. Signed-in messaging was tested locally with the emulator and relay.

[Contracts](CONTRACTS.md) · [Tasks](TASK_DECOMPOSITION.md) · [Verification](VERIFICATION_REPORT.md) · [Audit](AI_FAILURE_AUDIT.md) · [Rules](project-rules.md)
