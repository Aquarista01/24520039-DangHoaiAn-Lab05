# #JusticeForHimassTanVuu Telemetry Reels Platform

Đặng Hoài An · 24520039 · Web Application Development · UIT, VNU-HCM · MSc. Trần Vĩnh Khiêm

A React 19 / Vite archive for inspecting a handcam case study, filtering six demo records, scrolling muted vertical reels and signing a review petition. There is no authentic handcam footage here. [PUBG Esports](https://pubgesports.com/en/news/10178) lists both player handles. Its [postponement notice](https://pubgesports.com/en/news/11157) does not establish a September 23, 2026 ban. The case date is unverified. All stages, regions, FPS, recoil and offsets are examples. The single VP9 calibration trace comes from ex1.1. The badges describe supplied rates only.

## PowerShell in VS Code

Install Node 24 and Edge on Windows. Allow the first MongoDB binary download if uncached.

~~~powershell
git switch hw1-telemetry-reels
npm.cmd ci
npm.cmd test
npm.cmd run test:browser
npm.cmd run build
npm.cmd run demo
~~~

Open http://127.0.0.1:4173 and paste the temporary terminal code into Voter code. Choose a reel, scroll or use playback controls and endorse. Reload and repeat to see the conflict. Stop with Ctrl+C. This starts Express and a disposable single-node MongoDB replica with seed data. Do not use real credentials for this demo.

## Persistent setup and deployment

Use an empty dedicated Atlas or replica database. Copy .env.example to .env. Set MONGODB_URI, PORT (3000) and VOTER_TOKENS to a comma-separated list of distinct random 32-byte hex values distributed privately, one per voter. Generate each with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Keep the allowlist in server secrets. Treat codes as bearer credentials. Switching devices with the same code cannot double sign. Sharing or reissuing credentials limits person-level uniqueness. Reload before changing voter.

~~~powershell
npm.cmd run seed
npm.cmd run build
npm.cmd start
~~~

Seed inserts missing samples only. Open http://localhost:3000 or run `npm.cmd run dev` separately for Vite with /api proxy. Deploy dist and server together behind HTTPS on a persistent Node host. Keep same-origin access and check GET /api/v2/reels. No production deployment was verified.

## Structure and API

src/domain.js derives pagination, regional deltas and status. AppProvider separates subscriptions. src/components and src/hooks coordinate playback and ticker cleanup. src/api.js cancels reads. Express 5 in server/app.js lists reels and validates empty PATCH /api/v2/reels/:id/endorse or POST /api/v2/reels/:id/signatures with Authorization Bearer. Both return the updated document or a JSON error. server/store.js implements Mongoose 8 schemas and transactions. See the contract for codes, thresholds and baseline assumptions. tests contains real HTTP concurrency tests, browser tests and isolated media probes.

[Contracts](CONTRACTS.md) · [Tasks](TASK_DECOMPOSITION.md) · [Verification](VERIFICATION_REPORT.md) · [Audit](AI_FAILURE_AUDIT.md) · [Rules](project-rules.md)

### Driver constraint

Use a standard mongodb:// URI listing replica hosts, replicaSet and TLS settings explicitly. For Atlas choose the standard connection format. Use SCRAM credentials. This lab pins Mongoose 8 and overrides the bundled Node driver to 6.22.0 for the [timeout fix](https://github.com/advisories/GHSA-77w5-j825-v4qm). This override exceeds Mongoose's default patch range. Direct connection tests exercise the override. The server refuses SRV URIs and explicit non-SCRAM mechanisms to avoid the [SRV](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) and [OIDC](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) paths. These configuration limits do not patch the dependencies. Before a public release, migrate to a supported combination with all driver fixes or obtain a backport, then repeat the tests and npm audit.
