# Homework 3 · AI failure audit

Review covered reactive socket loops, Firebase v8, legacy Mongoose callbacks, dead UI dependencies and autonomous writes. No autonomous agent, obsolete ticker or Mongoose callbacks. The client uses modular auth. For prevented patterns, minus lines are rejected designs, never claimed as observed bugs. Plus lines describe the implemented change.

## H3-A1 · Prevented anti-pattern

- Instruction — Keep one active socket across at least 20 messages
- Scope — src/useRealtimeRoom.js
- Finding — Messages as dependencies would reconnect after every arrival.
- Cause — Subscription lifecycle would be coupled to changing history.
- Diagnostic and verification — npm.cmd run test:browser · chat.spec.js WS frames
- Expected — Keep one active socket across at least 20 messages
- Actual result — One socket opened and active after 21 sends, zero after logout in local relay
- Resolution — 149531f · Addressed

~~~diff
- useEffect(subscribe, [messages, room])
+ useEffect(subscribe, [room, user, dispatch])
~~~

## H3-A2 · Prevented anti-pattern

- Instruction — Authorize both writes and private channel requests
- Scope — server/app.js, server/middleware/verifyFirebaseToken.js
- Finding — A client UID or role would allow impersonation. Public subscriptions would bypass REST.
- Cause — A decoded payload is insufficient to authorize access.
- Diagnostic and verification — npm.cmd test · api.test.js with verifier doubles, npm.cmd run test:browser with Auth Emulator
- Expected — Authorize both writes and private channel requests
- Actual result — 401 for malformed and invalid tokens, no unauthorized MongoDB write, known channels signed
- Resolution — 7570f19 and 149531f · Addressed

~~~diff
- Message.create(req.body)
+ auth.verifyIdToken(token) // then derive identity and check channel allowlist
~~~

## H3-A3 · Prevented anti-pattern

- Instruction — Publish only persisted room inserts
- Scope — server/stream.js, server/app.js
- Finding — A publisher in both POST and the watcher would duplicate events.
- Cause — Two independent notification paths for one insert.
- Diagnostic and verification — npm.cmd test · stream.test.js
- Expected — Publish only persisted room inserts
- Actual result — Real replica, first provider call intentionally failed, three attempts for two successful scoped broadcasts
- Resolution — dbd6685 · Addressed

~~~diff
- await pusher.trigger(channel, event, row) // inside POST
+ Message.collection.watch([{ $match: { operationType: "insert" } }])
~~~

## H3-A4 · Prevented anti-pattern

- Instruction — Use modular Firebase subscriptions with cleanup
- Scope — src/App.jsx, src/firebase.js
- Finding — Namespaced Firebase v8 examples would use incompatible APIs.
- Cause — Mixing legacy and modular SDK syntax.
- Diagnostic and verification — npm.cmd run build and npm.cmd run test:browser
- Expected — Use modular Firebase subscriptions with cleanup
- Actual result — Bundle built, emulator user signed in and out
- Resolution — 149531f · Addressed

~~~diff
- firebase.auth().onAuthStateChanged(set)
+ return onAuthStateChanged(auth, set, onError)
~~~

## H3-A5 · Actual AI-generated UI test defect

- Instruction — Keep the failed send available to the user
- Scope — src/App.jsx, tests/chat.spec.js
- Finding — The exact Message label query stopped resolving after typing.
- Cause — The nested textarea contributed its value to the locator text. The failed check did not prove the draft was lost.
- Diagnostic and verification — npm.cmd run test:browser · failed send
- Expected — Keep the failed send available to the user
- Actual result — The exact control retained the sample after 503. One missed insert returned after reconnect.
- Resolution — c07479b · Addressed

~~~diff
- <label>Message<textarea ... /></label>
+ <label htmlFor={id}>Message</label><textarea id={id} ... />
~~~

## H3-A6 · Original limitation (superseded by the remediation below)

- Instruction — Resolve runtime audit findings within Mongoose 8
- Scope — package.json, server/databaseUri.js
- Finding — A runtime audit flagged Firebase and the MongoDB driver dependency tree.
- Cause — Mongoose 8 declares a driver range below the full fixes.
- Diagnostic and verification — npm.cmd audit --omit=dev and npm.cmd test
- Expected — Resolve runtime audit findings within Mongoose 8
- Actual result — This intermediate change reduced 14 entries to two critical findings. The release remained blocked until H3-A7.
- Resolution — 40c2be2 · Superseded by H3-A7 in 6f84c66

~~~diff
- firebase ^12, firebase-admin ^13, default MongoDB driver
+ firebase ^13.5.1, firebase-admin ^14.7.0, driver 6.22.0 with explicit host restrictions
~~~

## H3-A7 · Dependency remediation

- Instruction — Clear critical findings while keeping Mongoose 8.
- Files — package.json, package-lock.json, tests/driver.test.js.
- Prior finding — The H3-A6 URI restrictions left driver 6.22.0 in the dependency tree. The full audit still listed mongodb, mongoose and mongodb-memory-server-core as critical.
- Cause — No release in the pinned 6.x line covered both advisories. Driver 7 also requires compatible BSON values.
- Diagnosis — The version regression test failed on the installed 6.22.0 driver before remediation.
- Expected — Mongoose 8, a patched runtime driver, consistent BSON and zero critical audit results.
- Change — Use scoped npm overrides and a test replica library that depends on driver 7.
- Verification — npm ci, npm ls mongoose mongodb bson, npm test, npm run test:browser, npm run build, npm audit, npm audit --omit=dev.
- Result — 9 Node cases and 4 Playwright cases passed. Both audits returned zero critical entries. Production dependencies returned zero findings across all severities.
- Resolution — 6f84c66 · Critical entries resolved. See the compatibility caveat in DEPLOYMENT.md.

~~~diff
- "overrides": { "mongodb": "6.22.0" }
+ "overrides": { "mongoose": { "mongodb": "7.10.1", "bson": "7.4.0" } }
~~~
