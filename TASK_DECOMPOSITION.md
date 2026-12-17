# Homework 3 · functional slices

See CONTRACTS.md for the component and protocol details. References follow verification.

| Task | Objective | Files | Input → output | Acceptance and tests | Status | Commit |
|---|---|---|---|---|---|---|
| H3-01 | Merge room history and events | src/domain.js, src/rooms.js, tests/domain.test.js | scoped messages → immutable sorted unique state | duplicate, stale history, deterministic tie, room reset | Complete | 87597d4 |
| H3-02 | Authenticate and authorize chat | server/app.js, server/model.js, server/middleware, tests/api.test.js | Bearer + allowed room + text → stored message or rejection | token failures, identity injection, private auth, Mongo isolation | Complete | 7570f19 |
| H3-03 | Publish inserts and recover | server/stream.js, server/start.js, tests/stream.test.js | Mongo insert → one private channel | real replica, retry failure, shutdown, single watcher | Complete | dbd6685 |
| H3-04 | Connect Google login and live room UI | src/, tests/local.js, tests/chat.spec.js, firebase.json | session → subscription, history and composer | Auth Emulator, local WebSocket protocol, 20+ sends, burst, switch, logout, focus, 375/600/768/1440 | Complete | 149531f |
| H3-05 | Package production service | Dockerfile, .dockerignore, DEPLOYMENT.md, .env.example | public build args and server secrets → long-running Node service | build, check health, reject missing credentials and review secrets | Complete | 594ce43 |
| H3-06 | Validate disconnection and uncertain sends | tests/local.js, tests/chat.spec.js | dropped socket → backfill | one missed insert, rejected send stays editable, invalid emulator token denied | Complete | c07479b |
| H3-07 | Limit dependency exposure | package files, server/model.js, server/databaseUri.js, tests/uri.test.js | server URI → explicit hosts | deny SRV/OIDC, recheck npm and rerun all tests | Complete | 40c2be2 |
| H3-08 | Patch MongoDB dependency | package files, tests/driver.test.js | Mongoose 8 with patched driver → compatible BSON | reject old driver, round trip ObjectIds, clean install, tests, build and both audits | Complete | 6f84c66 |
| H3-09 | Free Render configuration | render.yaml, server/, scripts/, tests/render.test.js | 9 settings to private Node and public Vite config | Atlas TLS, public fields, emulator exclusion, build and tests | Complete | cc5fb97 |
| H3-10 | Live release test tooling | scripts/, tests/, DEPLOYMENT.md | HTTPS origin to smoke checks and interactive Google sessions | fail closed on non-HTTPS, no credential export, check room and socket behavior | Complete | 752af38 |
| H3-11 | Deploy and verify hosted service | DEPLOYMENT.md, VERIFICATION_REPORT.md | real provider configuration → live origin | two Google accounts, hosted delivery and isolation | Deployed, read-only checks passed. Two-account live test skipped by request | 611b52f (deployed) |
| H3-12 | Railway fallback | railway.json, Dockerfile, tests/railway.test.js, scripts/release.js, tests/release.test.js, DEPLOYMENT.md | Docker service → readiness gate | validate schema, build inputs, health path and bounded retries | Complete | 611b52f |
