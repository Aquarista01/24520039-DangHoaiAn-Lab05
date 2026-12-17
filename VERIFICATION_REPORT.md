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
| SDK runtime dependency audit | npm.cmd audit --omit=dev | zero findings | 14 reduced to 2 critical entries for mongodb and mongoose. See DEPLOYMENT.md | FAIL |
| Hosted providers | Live Google OAuth, production token signatures, Pusher WS and Atlas | verified service access | No provider credentials | NOT VERIFIED |
| Deployment | docker version and host configuration review | working image and public TLS endpoint | Docker engine offline, no authorized production host or service configuration | NOT VERIFIED |
| Burst | chat.spec.js · 50 concurrent HTTP writes through local stream to DOM | 50 within 2 s | 662 ms, all 50 present | PASS |
| Accessibility | Lighthouse 13.9.0 · Edge local emulator navigation | 95 or higher | 100 | PASS |

7 Node tests and 4 Playwright cases passed. Browser timing is one local sample. The local socket fixture emulates the Pusher service protocol, not its production availability or latency. No Google account or hosted provider was contacted for login. The emulator build is separate from dist. Docker packaging was reviewed statically. Production is NOT DEPLOYED.
