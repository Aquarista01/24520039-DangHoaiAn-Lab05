# Homework 2 · AI failure audit

Review covered reactive socket loops, Firebase v8, legacy Mongoose callbacks, dead UI dependencies and autonomous writes. Only the consent and dependency risks apply. No agent SDK or legacy UI libraries are installed. For prevented patterns, minus lines are rejected designs, never claimed as observed bugs. Plus lines describe the implemented change.

## H2-A1 · Actual AI-generated test defect

- Instruction — Check values returned by native tools
- Scope — tests/desk.spec.js
- Finding — The FPS assertion accessed undefined.
- Cause — Edge returned a JSON string across executeTool.
- Diagnostic and verification — npm.cmd run test:browser · real experimental browser
- Expected — Check values returned by native tools
- Actual result — 60 fps and 1500 ms observed
- Resolution — 927e218 · Addressed

~~~diff
- results[t.name] = await api.executeTool(t,args)
+ results[t.name] = typeof value === 'string' ? JSON.parse(value) : value
~~~

## H2-A2 · Actual AI-generated test defect

- Instruction — Verify declining an appeal
- Scope — tests/desk.spec.js
- Finding — Two nodes matched the Decline locator.
- Cause — The earlier error result also contained declined.
- Diagnostic and verification — npm.cmd run test:browser · manual workflow
- Expected — Verify declining an appeal
- Actual result — Decline and Escape leave draft empty
- Resolution — 927e218 · Addressed

~~~diff
- page.getByText('Decline')
+ page.getByRole('button',{name:'Decline'})
~~~

## H2-A3 · Prevented anti-pattern

- Instruction — Stage only after explicit approval
- Scope — src/agent/consentGate.js
- Finding — Awaiting interaction alone could allow silent staging.
- Cause — Returning control does not express consent.
- Diagnostic and verification — npm.cmd test · tools.test.js
- Expected — Stage only after explicit approval
- Actual result — True without callback, missing, denied and timed out requests all blocked
- Resolution — 0aa58b0 · Addressed

~~~diff
- await client.requestUserInteraction(review)
+ return result === true && approved && !signal.aborted
~~~

## H2-A4 · Source specification ambiguity

- Instruction — Release tools on disposal
- Scope — src/agent/webmcpRegistry.js
- Finding — Named removal alone would fail in this browser.
- Cause — Chrome's documented API uses an abort signal.
- Diagnostic and verification — npm.cmd run test:browser · getTools
- Expected — Release tools on disposal
- Actual result — Three tools before disable and zero after
- Resolution — 927e218 · Addressed

~~~diff
- api.unregisterTool(name) // unconditional
+ controller.abort() // use named removal only if exposed
~~~
