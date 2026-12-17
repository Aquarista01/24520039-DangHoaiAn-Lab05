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
| Hosted providers | Live Google OAuth, production token signatures, Pusher WS and Atlas | verified service access | Atlas provisioned, application credentials pending | NOT VERIFIED |
| Deployment | docker version and host configuration review | working image and public TLS endpoint | Docker engine offline, no live service verified | NOT VERIFIED |
| Burst | chat.spec.js · 50 concurrent HTTP writes through local stream to DOM | 50 within 2 s | 537 ms, all 50 present | PASS |
| Accessibility | Lighthouse 13.9.0 · Edge local emulator navigation | 95 or higher | 100 | PASS |

14 Node tests and 5 Playwright cases passed. Browser timing is one local sample. The local socket fixture emulates the Pusher service protocol, not its production availability or latency. No Google account or hosted provider was contacted for login. The emulator build is separate from dist. Docker packaging was reviewed statically. Production is NOT DEPLOYED.

The driver refresh repeated the complete Node and Playwright suites and production build. Lighthouse results above are from the earlier UI verification. The production smoke test used local infrastructure and disposable settings.

## Render release preparation

- PASS — tests/render.test.js and tests/release.test.js validated the restricted Atlas SRV format, nine inputs, public settings and HTTPS host restrictions. These tests do not contact Atlas.
- PASS — Parsed render.yaml locally. A build with sentinel settings included the expected public fields and excluded the sample database password, server secret, emulator and unrelated VITE_ marker.
- PASS — Local production-only server with a simulated RENDER_EXTERNAL_URL and disposable replica returned the expected CORS origin, HTTP 200 for / and /api/health, and 401 for unauthenticated /api/rooms.
- PASS — The two-session live-check routine ran against the Auth Emulator and local relay, including delivery, channel switching, persistence and logout. Production npm audit returned zero findings.
- NOT VERIFIED — No Render service or live credentials were available. The public URL, Google OAuth, hosted Atlas and Pusher end-to-end checks remain pending. No live sample messages were sent.

## Hosting readiness

- PASS — Atlas reported one Free cluster in AWS Singapore in the dedicated HW3 project. The initial check found zero database users and zero IP entries. No application traffic or messages were sent to Atlas.
- PASS — railway.json validated against the [Railway schema](https://railway.com/railway.schema.json) with Ajv 2020. Local tests checked the Dockerfile entry point, public build inputs, health route, retry limit and exact Render and Railway host suffixes.
- PASS — npm test, npm run build, npm run test:browser and npm audit --omit=dev. Local delivery used one socket after 21 sends. All 50 burst messages arrived in 537 ms.
- BLOCKED — No end-to-end verification with the hosted providers. No Railway resources were created. A schema check does not build or run the image.
