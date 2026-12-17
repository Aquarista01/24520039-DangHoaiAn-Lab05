# Homework 1 · AI failure audit

Review covered reactive socket loops, Firebase v8, legacy Mongoose callbacks, dead UI dependencies and autonomous writes. Only Mongoose and media dependencies apply. No callbacks or legacy ticker remain. For prevented patterns, minus lines are rejected designs, never claimed as observed bugs. Plus lines describe the implemented change.

## H1-A1 · Prevented anti-pattern

- Instruction — Roll back a signature when increment fails
- Scope — server/store.js
- Finding — Exercise PATCH increments independently. An insert in a separate write could leave an orphan.
- Cause — Single-document atomicity ends at the document boundary.
- Diagnostic and verification — npm.cmd test · forced fault in tests/api.test.js
- Expected — Roll back a signature when increment fails
- Actual result — 500 then zero signatures and zero votes, retry succeeds
- Resolution — 63dafb3 · Addressed

~~~diff
- await Signature.create(row); await Reel.findByIdAndUpdate(id,inc)
+ mongoose.connection.transaction(async session => { /* both writes share session */ })
~~~

## H1-A2 · Source specification ambiguity

- Instruction — Classify all finite positive FPS values
- Scope — src/domain.js
- Finding — The prose suggests a ceiling while the example has none.
- Cause — Two different definitions of nominal.
- Diagnostic and verification — npm.cmd test · lower bounds
- Expected — Classify all finite positive FPS values
- Actual result — 60.6 and 90 nominal, high value separately flagged in HUD, invalid samples unknown
- Resolution — ebb541c · Addressed

~~~diff
- fps >= 59.4 && fps <= 60.6
+ fps < 55 ? DESYNC : fps < 59.4 ? MARGINAL : NOMINAL
~~~

## H1-A3 · Actual AI-generated test defect

- Instruction — Exercise retry after a failed fetch
- Scope — tests/archive.spec.js
- Finding — Retry timed out after 18 seconds.
- Cause — StrictMode could consume the single intercepted request on a canceled mount.
- Diagnostic and verification — npm.cmd run test:browser · failed fetch
- Expected — Exercise retry after a failed fetch
- Actual result — Error visible, then three videos after retry
- Resolution — 516fc7c · Addressed

~~~diff
- page.route(pattern, fail, {times:1})
+ await page.route(pattern, fail) // unroute after observing the alert
~~~

## H1-A4 · Actual AI-generated test defect

- Instruction — Count renders during endorsement
- Scope — tests/archive.spec.js
- Finding — Probe returned undefined.
- Cause — Pattern depended on transformed component name.
- Diagnostic and verification — npm.cmd run test:browser · archive
- Expected — Count renders during endorsement
- Actual result — Positive initial count unchanged across signature
- Resolution — 516fc7c · Addressed

~~~diff
- function Player
+ function useReelPlayback
~~~

## H1-A5 · Original limitation (superseded by the remediation below)

- Instruction — Keep Mongoose 8 and check dependencies.
- Scope — package.json, server/store.js, server/databaseUri.js.
- Finding — npm identified advisories affecting the transitive driver.
- Cause — Mongoose 8 pins a driver range below the complete fixes.
- Diagnostic and verification — npm.cmd audit, npm.cmd audit --omit=dev, npm.cmd test, npm.cmd run test:browser.
- Expected — No insecure driver options or lost transaction guarantees.
- Actual result — Explicit host restrictions passed and all replica tests passed. The full audit reports three critical dependency entries while omit-dev reports zero. npm ls confirms driver 6.22.0 at runtime.
- Resolution — 0b67ef7 · Partially mitigated. Public release blocked pending a patched combination.

~~~diff
- await mongoose.connect(uri)
+ await mongoose.connect(databaseUri(uri))
~~~

## H1-A6 · Dependency remediation

- Instruction — Clear critical findings while keeping Mongoose 8.
- Files — package.json, package-lock.json, tests/driver.test.js.
- Prior finding — The H1-A5 URI restrictions left driver 6.22.0 in the dependency tree. The full audit still listed mongodb, mongoose and mongodb-memory-server-core as critical.
- Cause — No release in the pinned 6.x line covered both advisories. Driver 7 also requires compatible BSON values.
- Diagnosis — The version regression test failed on the installed 6.22.0 driver before remediation.
- Expected — Mongoose 8, a patched runtime driver, consistent BSON and zero critical audit results.
- Change — Use scoped npm overrides and a test replica library that depends on driver 7.
- Verification — npm ci, npm ls mongoose mongodb bson, npm test, npm run test:browser, npm run build, npm audit, npm audit --omit=dev.
- Result — 9 Node cases and 5 Playwright cases passed. Both audits returned zero critical entries. Production dependencies returned zero findings across all severities.
- Resolution — aa9ad45 · Critical entries resolved. See the compatibility caveat in README.md.

~~~diff
- "overrides": { "mongodb": "6.22.0" }
+ "overrides": { "mongoose": { "mongodb": "7.10.1", "bson": "7.4.0" } }
~~~
