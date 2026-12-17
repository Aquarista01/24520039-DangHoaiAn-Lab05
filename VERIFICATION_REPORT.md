# Homework 1 · verification

Windows · Node 24.21.0 · npm 11.19.0 · Edge via Playwright. Commands run from the branch root.

| Requirement | Method / command / file | Expected | Observed | Status |
|---|---|---|---|---|
| Build | npm.cmd run build · Vite | dist | 37 modules | PASS |
| Reducer and filters | npm.cmd test · domain.test.js | pure pages, immutable rows, inclusive boundaries | 2 passed | PASS |
| Authentication, schema and indexes | npm.cmd test · api.test.js | 400, 401, 404, compound unique | Verified against MongoDB 7.0.24 | PASS |
| Concurrent unique IDs | api.test.js · 50 concurrent | 50 HTTP 200 | 50 signatures and count 50 | PASS |
| Replay across routes | api.test.js · 20 simultaneous and alias | 1 success | 19 conflicts plus alias 409, counter 1 | PASS |
| Rollback | api.test.js · injected update fault on replica | no orphan | 0/0 then retry 1/1 | PASS |
| Media | FFmpeg decode public/media/training.webm | 60 fps source | 180 frames in 3 s, VP9 | PASS |
| Playback | npm.cmd run test:browser · lifecycle and play | threshold, manual retry, teardown, motion | 3 passed including mocked observer and policy rejection | PASS |
| Archive and errors | archive.spec.js · Edge, 375/768/1440 | one video, stable renders, retry, 44 px, no startup errors | 2 passed including simulated network failure | PASS |
| Architecture | Static inspection of AppProvider, domain and hook | split, no filter effects, cleanup | verified | PASS |
| Accessibility | Lighthouse 13.9.0 mobile navigation on built demo in Edge | at least 95 | 100 | PASS |
| Driver restrictions | npm.cmd ci and npm.cmd test · uri.test.js | Explicit hosts and SCRAM | Clean clone install, refused SRV and OIDC, all concurrency cases repeated | PASS |
| Driver compatibility | npm.cmd ci, npm.cmd ls mongoose mongodb bson and tests/driver.test.js | Mongoose 8, patched driver and compatible values | 8.24.15, 7.10.1 and 7.4.0. ObjectId and Decimal128 round trips passed | PASS |
| Production dependencies | npm.cmd audit --omit=dev | 0 findings | 0 across all severities | PASS |
| Full dependency tree | npm.cmd audit | 0 critical | 3 critical before, 0 critical after. No findings at any severity. | PASS |
| Isolated production install | npm.cmd ci --omit=dev and node server/start.js with a disposable replica | static and API responses | GET / and GET /api/v2/reels returned 200. Unauthenticated PATCH endorsement returned 401 | PASS |
| Production and device performance | External service or frame profiling | deployed, sustained 60 fps | Only local media and browser tests | NOT VERIFIED |

Nine Node tests and five Playwright cases. The rollback injection replaces the update function only. Transactions and index enforcement run on a real disposable replica. The accessibility score covers initial navigation only.

The driver refresh repeated the complete Node and Playwright suites and production build. Lighthouse results above are from the earlier UI verification. The production smoke test used local infrastructure and disposable settings.
