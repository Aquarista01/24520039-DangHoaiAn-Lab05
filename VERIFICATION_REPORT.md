# Homework 3 · verification

Windows · Node 24.21.0 · npm 11.19.0 · Edge via Playwright. Commands run from the branch root.

| Requirement | Method / command / file | Expected | Observed | Status |
|---|---|---|---|---|
| Architecture | Static review · AppProvider, domain, useRealtimeRoom | Stable socket dependencies, separate state, teardown | Dispatch split, no message array dependency, scoped unbind/unsubscribe and disconnect | PASS |
| Immutable merge | npm.cmd test · domain.test.js | Deduplicate, sort, ignore stale history | Two reducer cases passed | PASS |
| HTTP and storage | api.test.js · replica + verifier and signing doubles | Missing, malformed, expired, invalid token denied, validated role, read isolation | 401 cases, rejected injections, unknown room 403, no unauthorized writes | PASS |
| Change Stream | stream.test.js · real replica and injected trigger failure | one watcher, retry and close | 250 ms retry, two scoped deliveries, clean shutdown | PASS |
| Production guards | production.test.js, uri.test.js | Reject emulator, absent credentials, unsafe URI, secret leakage | Both startup failures and URI/config checks passed | PASS |
| Frontend build | npm.cmd run build | production dist | 50 modules | PASS |
| Firebase | npm.cmd run test:browser · tests/chat.spec.js | emulator sign-in and ID verification, invalid token 401, logout | Modular Google credential emulator + Admin SDK passed | PASS |
| Socket lifecycle | Edge WebSocket creation, frames and close in chat.spec.js | 1 active, 1 opened after 21, 0 after logout | 1 / 1 / 0 with real pusher-js against local protocol fixture | PASS |
| Room isolation | Two Edge sessions and six switches | Only scoped frames, no extra sockets | 21 A events, one B event, 72 unique A IDs after burst and switches | PASS |
| Recovery | Local socket termination, controlled HTTP 503 | restore 1 missed message, keep failed draft | One backfilled row and unchanged editable text | PASS |
| Responsive UI | Playwright at 375/600/768/1440 | no overflow, 44 px, Escape returns focus, aria-expanded | passed, no unexpected console errors in two-session flow | PASS |
| Health | request GET /api/health · local emulator | 200 | 200 | PASS |
| Driver compatibility | npm.cmd ci, npm.cmd ls mongoose mongodb bson and tests/driver.test.js | Mongoose 8, patched driver and compatible values | 8.24.15, 7.10.1 and 7.4.0. ObjectId and Decimal128 round trips passed | PASS |
| Production dependencies | npm.cmd audit --omit=dev | 0 findings | 0 across all severities | PASS |
| Full dependency tree | npm.cmd audit | 0 critical | 3 critical before, 0 critical after. Firebase CLI 16 brings tar 8.1.9. No high findings remain. Seven moderate findings remain in dev dependencies. | PASS |
| Isolated production install | npm.cmd ci --omit=dev and node server/start.js with a disposable replica | static and API responses | GET / and GET /api/health returned 200. Unauthenticated GET /api/rooms returned 401 | PASS |
| Hosted providers | Firebase configuration, Pusher signed GET, Atlas readiness | enabled provider, matching domain, reachable APIs | Google enabled, host authorized, Pusher and readiness HTTP 200 | PASS |
| Deployment | Render Node runtime, Edge, HTTPS requests | public endpoint on Free | [Live service](https://lab05-chat-24520039-v6gc.onrender.com/), commit 611b52f | PASS |
| Authenticated live chat | Google sign-in, private channels and two-room delivery | two-account exercise | read-only scope, no live sign-in or messages | NOT RUN |
| Burst | chat.spec.js · 50 concurrent HTTP writes through local stream to DOM | 50 within 2 s | 537 ms, all 50 present | PASS |
| Accessibility | Lighthouse 13.9.0 · Edge local emulator navigation | 95 or higher | 100 | PASS |

14 Node tests and 5 Playwright cases passed. Browser timing is one local sample. The local socket fixture emulates the Pusher service protocol, not its production availability or latency. The local browser tests used the Firebase Auth emulator. The emulator build is separate from dist. Docker packaging was reviewed statically. The live deployment uses the native Node runtime on Render.

The driver refresh repeated the complete Node and Playwright suites and production build. Lighthouse results above are from the earlier UI verification. The production smoke test used local infrastructure and disposable settings.

## Render release preparation

- PASS — tests/render.test.js and tests/release.test.js validated the restricted Atlas SRV format, nine inputs, public settings and HTTPS host restrictions. These tests do not contact Atlas.
- PASS — Parsed render.yaml locally. A build with sentinel settings included the expected public fields and excluded the sample database password, server secret, emulator and unrelated VITE_ marker.
- PASS — Local production-only server with a simulated RENDER_EXTERNAL_URL and disposable replica returned the expected CORS origin, HTTP 200 for / and /api/health, and 401 for unauthenticated /api/rooms.
- PASS — The two-session live-check routine ran against the Auth Emulator and local relay, including delivery, channel switching, persistence and logout. Production npm audit returned zero findings.
- See the public verification below for subsequent hosted results.

## Hosting readiness

- PASS — Atlas reported one Free cluster in AWS Singapore in the dedicated HW3 project. The initial check found zero database users and zero IP entries. The deployment later added one cluster-scoped database user with readWrite on lab05 and the two Render outbound ranges.
- PASS — railway.json validated against the [Railway schema](https://railway.com/railway.schema.json) with Ajv 2020. Local tests checked the Dockerfile entry point, public build inputs, health route, retry limit and exact Render and Railway host suffixes.
- PASS — npm test, npm run build, npm run test:browser and npm audit --omit=dev. Local delivery used one socket after 21 sends. All 50 burst messages arrived in 537 ms.
- No Railway resources were created. The Docker image was not run.

## Public Render verification

Render reported **live** at 2026-12-17 16:31:38 UTC for [commit 611b52f](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/commit/611b52f9f307fc5a9f2da5569db4c9e273d80872). The first build succeeded but MongoDB was unreachable before the Atlas IP entries were added. The second deployment used the same commit.

| Check | Observed |
|---|---|
| `npm.cmd run test:live -- https://lab05-chat-24520039-v6gc.onrender.com` | Passed in Edge without the write flag. Google button enabled. |
| [Landing page](https://lab05-chat-24520039-v6gc.onrender.com/) | HTTP 200. At 390 × 844 and 1440 × 900 the page had no horizontal overflow or uncaught page errors. |
| [Readiness](https://lab05-chat-24520039-v6gc.onrender.com/api/health) | HTTP 200 with ok true, same-origin CORS and no-store. This endpoint requires the MongoDB connection and insert watcher to be ready. |
| Anonymous GET requests | HTTP 401 for /api/rooms and both rooms' message histories. |
| Public build | The deployed script matched the six expected public Firebase and Pusher values. The checked MongoDB URI, Pusher secret and auth emulator marker were absent. |
| Provider checks | Firebase reported the project active and Google enabled. The Render domain was added with existing domains preserved. A signed Pusher Channels listing returned HTTP 200. |

No production message was written by the checks. Live Google login, authenticated requests, WebSocket delivery, persistence across two sessions and logout remain unverified. Local browser tests cover those flows with test providers.
