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
| Runtime dependencies | npm.cmd audit and npm.cmd audit --omit=dev | No alerts | Full audit shows 3 critical entries (MongoDB, memory server and Mongoose). Omit-dev reports 0 despite npm ls --omit=dev confirming the same driver 6.22.0. See README. | FAIL |
| Production and device performance | External service or frame profiling | deployed, sustained 60 fps | Only local media and browser tests | NOT VERIFIED |

Seven Node tests and five Playwright cases. The rollback injection replaces the update function only. Transactions and index enforcement run on a real disposable replica. The accessibility score covers initial navigation only.
