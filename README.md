# Evidence Desk · Telemetry reels

Đặng Hoài An · 24520039 · Web Application Development, UIT – VNU-HCM · MSc. Trần Vĩnh Khiêm

Exercise 1.1 presents 15 fictional telemetry records in a vertical video feed. The locally bundled 384 × 576 VP9/Opus recording is an original animated calibration trace with a quiet synthetic tone. Each record reuses the three-second clip; its encoded frame rate is 60 fps. Player names, recoil values and stages are demonstration data. The standalone Endorse control updates an in-memory counter that resets on reload.

## Run in PowerShell

Use Node 24 and a current browser. Edge is the Playwright target on Windows. From the repository root:

```powershell
git switch ex1.1
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

Open the Vite URL. Scroll or focus the feed and use the keyboard. At least 75% of a reel must be visible to autoplay. Play and mute controls are available per reel. Reduced motion keeps telemetry static and playback manual. This branch runs without environment variables or a database.

## Components

- `ReelsFeed({ items, onEndorse })` renders stable record IDs and coordinates a single active video.
- `ReelCard` displays record metadata, playback controls and the parent-provided endorsement count. The optional callback receives the ID and resolves to the updated document. The parent supplies updated items. Each card permits one pending mutation and presents any failure for the user to resolve.
- `useReelPlayback` registers IntersectionObserver, document visibility and motion-preference listeners and cleans up all three. `Reels.css` defines native scroll snapping and the CSS ticker.
- The local Sprint 2 adapter reads records from the sibling API and replaces the matching record with the PATCH response.

[Verification](VERIFICATION_REPORT.md) · [AI failure audit](AI_FAILURE_AUDIT.md) · [Milestones](TASK_DECOMPOSITION.md) · [Engineering rules](project-rules.md)
