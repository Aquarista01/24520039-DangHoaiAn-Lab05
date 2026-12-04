# Session desk · Pure reducer

Đặng Hoài An · 24520039 · University of Information Technology, VNU-HCM

Web Application Development · MSc. Trần Vĩnh Khiêm · Aquarista01

Lab 05 · Pure Reducer Architecture, Short-Video Reels, Real-Time & Agentic Web.

## Exercise 0.1

`src/context` owns transitions and state, dispatch and primitive theme subscriptions. `src/components/ThemeToggle.jsx` reads theme and stable dispatch. The standalone desk exposes page, tab and theme transitions. React 19 synchronizes the root theme after commit.

## Run from PowerShell

Use Node 24 and npm. From a clone in VS Code run these commands in the terminal.

```powershell
git switch ex0.1
npm.cmd ci
node --test tests/reducer.test.js
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

## Verification and limits

Open the Vite URL. Change page, tab and theme. Edge tests instrument the actual toggle function and a dispatch-only consumer. No environment variables are required.

See [verification results](VERIFICATION_REPORT.md), [audit](AI_FAILURE_AUDIT.md), [milestones](TASK_DECOMPOSITION.md) and [shared contracts](CONTRACTS.md). All records represent demonstration data.
