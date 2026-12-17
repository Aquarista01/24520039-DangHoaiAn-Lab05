# Homework 1 · functional slices

See CONTRACTS.md for the component and protocol details. References follow verification.

| Task | Objective | Files | Input → output | Acceptance and tests | Status | Commit |
|---|---|---|---|---|---|---|
| H1-01 | Bounded archive and telemetry | src/domain.js, src/AppProvider.jsx, tests/domain.test.js | actions + rows → immutable state, page and badge | check filters, reference sharing, 54.9 through 60.6, missing metadata | Complete | ebb541c |
| H1-02 | Store signatures and counters | server/, tests/api.test.js, .env.example | bearer + reel ID → committed document or error | replica index, 50 distinct, 20 same, aliases, forced rollback, schema | Complete | 63dafb3 |
| H1-03 | Coordinate playback and HUD | src/components/, src/hooks/, public/media/, tests/play* | visibility + row → one active video, static or moving HUD | 75%, rejection, visibility loss, scroll, disposal, reduced motion | Complete | f73e0c5 |
| H1-04 | Connect archive and petition | src/App.jsx, src/styles/, src/api.js, tests/*.spec.js | fetch → filters, selected reel, signer action | Edge layouts, errors, retry, media and vote isolation | Complete | 516fc7c |
| H1-05 | Address driver audit after final review | server/databaseUri.js, server/store.js, package files, tests/uri.test.js | environment URI → explicit hosts | deny SRV and OIDC, repeat concurrency and browser tests | Complete | 0b67ef7 |
| H1-06 | Patch MongoDB dependency | package files, tests/driver.test.js | Mongoose 8 with patched driver → compatible BSON | reject old driver, round trip ObjectIds, clean install, tests, build and both audits | Complete | This commit |
