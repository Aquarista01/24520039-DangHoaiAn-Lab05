# Agentic WebMCP Evidence & Chat Copilot

Đặng Hoài An · 24520039 · Web Application Development · UIT, VNU-HCM · MSc. Trần Vĩnh Khiêm

Inspect demonstration records, compare UTC timestamps and stage a review request locally. Human controls and browser agents share validated handlers. No paid model, account, database, persistent draft or publishing service is involved. [Player handles](https://pubgesports.com/en/news/10178) are sourced from PUBG Esports. The [regional notice](https://pubgesports.com/en/news/11157) does not verify a ban timestamp. The September 23, 2026 date is a classroom scenario.

## PowerShell in VS Code

Use Node 24 and Edge on Windows.

~~~powershell
git switch hw2-webmcp-copilot
npm.cmd ci
npm.cmd test
npm.cmd run test:browser
npm.cmd run build
npm.cmd start
~~~

Open http://localhost:3000. Optionally copy .env.example to .env and set PORT. For frontend development run `npm.cmd run dev` in another terminal with the API on 3000. Deploy the built dist folder, server, src/data and package files to an HTTPS Node host with the same origin. Check /robots.txt and /llms.txt. The in-process quota uses the Express client address. Configure trusted proxy hops for your host before relying on per-user limits behind a proxy.

Select a record, inspect the two metrics panels and try each manual invocation. Escape or decline leaves the draft untouched. Review the exact text and choose Approve draft to stage it. Refresh clears it. Keyboard and pointer approvals use a trusted event. Nothing is published.

## Browser compatibility

See [Chrome setup](https://developer.chrome.com/docs/ai/webmcp) including chrome://flags/#enable-webmcp-testing, [Chrome imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) and the [editor's draft](https://webmachinelearning.github.io/webmcp/). Use secure origins or localhost. The three contracts differ. src/agent/webmcpRegistry.js probes navigator.modelContext first, then document.modelContext, then toolManager with nested naturalLanguageProperties. Registration uses inputSchema, annotations and execute with cancellation. AbortSignal handles modern teardown. Named removal is used when available. Unsupported browsers keep manual access.

Neither cited current interface guarantees the slide's client.requestUserInteraction. The adapter accepts only an actual callback invocation with an approved dialog and a true client result. Otherwise the agent operation fails closed. An approved native write is unverified. Manual review is an independent human action.

## Implementation

src/App.jsx and AppProvider manage the React 19 inspector, selection, dialog and results. src/agent uses strict Zod schemas, derives JSON Schema and compares every response to src/data classroom fixtures. server/app.js serves Express 5 GET /api/v2/reels and /api/v2/reels/:id/telemetry or /timeline. Unknown IDs return 404, request 101 returns 429. IDs h01, t01 and t02 are seeded in code. See public/llms.txt for exact tool payloads and outputs. tests separates HTTP, isolated handlers and browser behavior.

[Contracts](CONTRACTS.md) · [Tasks](TASK_DECOMPOSITION.md) · [Verification](VERIFICATION_REPORT.md) · [Audit](AI_FAILURE_AUDIT.md) · [Rules](project-rules.md)
