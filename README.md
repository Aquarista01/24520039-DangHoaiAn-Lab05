# Evidence Desk · Atomic reel endorsements

Đặng Hoài An · 24520039 · Web Application Development, UIT – VNU-HCM · MSc. Trần Vĩnh Khiêm

Exercise 1.2 provides the Express 5 and Mongoose 8 service for the Lab 05 demonstration. The schema, REST handlers, seed and tests are under `server/`. The common fixture supplies 15 fictional records. Media paths in the responses are resolved by the Exercise 1.1 frontend.

## Run in PowerShell

Use Node.js 24 and a running MongoDB Community instance. The example points at the local `lab05_demo` database. From the repository root:

```powershell
git switch ex1.2
Set-Location server
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run seed
npm.cmd start
```

In a second PowerShell terminal:

```powershell
$api = 'http://localhost:4000/api/v2/reels'
$rows = Invoke-RestMethod $api
$id = $rows[0]._id
Invoke-RestMethod "$api/$id"
Invoke-RestMethod -Method Patch "$api/$id/endorse"
```

From `server/`, run `npm.cmd test` for the isolated database tests. The first run downloads MongoDB 7.0.24. To use an installed binary, set `$env:MONGOMS_SYSTEM_BINARY` to the path to `mongod.exe`. Tests start a private loopback process and use their own database. They ignore the demo database URI.

## API

| Method and path | Success | Failure |
|---|---|---|
| GET /api/v2/reels | 200, array ordered by creation time and endorsements | 500 on database failure |
| GET /api/v2/reels/:id | 200, reel document | 400 malformed ID, 404 missing record |
| PATCH /api/v2/reels/:id/endorse | 200, updated document with one server-side increment | 400 invalid ID/body, 404 missing record, 500 database failure |

Send PATCH with no body. The service also accepts an empty JSON object. A repeated, successfully delivered PATCH increments again. After an ambiguous network failure, read the count before deciding whether to send a new request. Seed uses insert-only upserts on stable fixture IDs.

`MONGODB_URI` and `PORT` configure the service. `CLIENT_ORIGIN` selects the browser origin allowed to read cross-origin responses. The server returns errors as `{ "error": "..." }`. This lab service is designed for a local demo.

[Verification](VERIFICATION_REPORT.md) · [AI failure audit](AI_FAILURE_AUDIT.md) · [Milestones](TASK_DECOMPOSITION.md) · [Engineering rules](project-rules.md)
