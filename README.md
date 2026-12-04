# Evidence archive · Derived pagination

Đặng Hoài An · 24520039 · University of Information Technology, VNU-HCM

Web Application Development · MSc. Trần Vĩnh Khiêm · Aquarista01

Lab 05 · Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web.

## Exercise 0.2

`src/archive.js` filters and clamps pages during render. `EvidenceGrid` receives `{state, dispatch}`. The standalone adapter in `src/App.jsx` resets page on filter and size changes. `EvidenceCard` and `Pagination` render native controls. Container queries in `src/styles/archive.css` choose one, two or three columns.

## Run from PowerShell

Use Node 24 and npm. From a clone in VS Code run these commands in the terminal.

```powershell
git switch ex0.2
npm.cmd ci
node --test tests/archive.test.js
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

## Verification and limits

Open the Vite URL and combine player Kite with tag Calibration for the empty state. Use First, Previous, Next and Last. No environment variables are required. Edge runs on Windows.

See [verification results](VERIFICATION_REPORT.md), [audit](AI_FAILURE_AUDIT.md), [milestones](TASK_DECOMPOSITION.md) and [shared contracts](CONTRACTS.md). All records represent demonstration data.
