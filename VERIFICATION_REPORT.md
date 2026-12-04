# Exercise 1.2 verification

Node 24.22.3, npm 11.19.1, Express 5.3.0, Mongoose 8.24.12, MongoDB Community 7.0.24. The database used WiredTiger and a disposable data directory.

| Gate | Result | Observation |
|---|---|---|
| Install and dependency audit | PASS | `cd server`, `npm ci`, `npm audit --json`. No known vulnerabilities reported at the time of the run. |
| Seed CLI | PASS | Two executions of `npm run seed` on a disposable database reported 15 inserted, then 0. |
| Server startup | PASS | Launched the real `server.js` process; browser and HTTP client retrieved data from the listening service. |
| Service tests | PASS | `npm test` in server, 4/4. List, detail, ID and body validation, missing document, sanitized database failure, response types and database persistence. |
| Concurrent endorsements | PASS | 50 concurrent HTTP PATCH requests, 50 HTTP 200 responses. Initial count 0, distinct returned counts 1 through 50, final direct database read 50 after repeat seed. |
| Sprint 2 integration | PASS | Two browser integration scenarios used the sibling reel component and the live API. Direct Endorse updated the browser and MongoDB. A delayed response disabled repeat submission. A deliberately dropped response after a real write left the UI unconfirmed until refresh. The simulation of HTTP 500 showed an error. Confirmed empty, loading failure, recovery and background pause. |
| Environment hygiene | PASS | Sample environment contains local defaults. Actual environment files and installed packages are ignored. |
| Application build | N/A | Server runs native JavaScript. The temporary Sprint 2 frontend passed its Vite production build. |

For reproduction on Windows see README. During Linux verification the test runner used an installed `mongod` with TCP-only transport and a private temporary directory. The runner never used a mock for the concurrency test. Browser failure injection applied only to the explicit failure scenarios.
