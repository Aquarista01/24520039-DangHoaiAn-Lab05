# Exercise 1.1 verification

Verified with Node 24.22.3, Vite 7.3.8, React 19 and Chromium 158 on Linux. The local runner supplied an installed Chromium executable in the Playwright launch configuration. Windows uses the repository's Edge configuration.

| Gate | Result | Evidence |
|---|---|---|
| Install, build and dependency audit | PASS | Clean installation of the shared frontend lockfile; `npm run build` transformed 35 modules. `npm audit --json` reported zero known vulnerabilities. |
| Media encoding and playback | PASS | `ffprobe`: VP9 384 × 576 at 60/1 fps and Opus audio. Real browser playback advanced currentTime; rapid scrolling left one playing reel. |
| Boundary and cleanup | PASS | Controlled observer rejected 0.74, accepted 0.75, honored isIntersecting, handled play rejection and manual retry. Unmount disconnected the observer and paused the video. |
| Controls and motion | PASS | Manual play/pause, mute toggle, retained manual pause on tab return, static reduced-motion telemetry, manual play under reduced motion, looping ticker, endorsement button. |
| Layout and focus | PASS | 375, 768 and 1440 CSS pixels. No horizontal overflow, visible keyboard focus, native controls at least 44 × 44. Layout checks observed no unexpected console errors. |
| Automated suite | PASS | 8/8 Chromium tests in layout.spec.js, reels.spec.js and lifecycle.spec.js. |
| Sprint 2 | PASS | In a temporary integration checkout, browser GET loaded 15 MongoDB records and Endorse sent a real PATCH. Updated UI and independent database read agreed. Tested delayed response, ambiguous network failure, refresh, empty/error/recovery and background pause. |
| Runtime FPS, Lighthouse and exhaustive accessibility | NOT MEASURED | Source frame rate was inspected; browser frame delivery was not profiled. |

Both observed implementation defects, original behavior and regression checks are described in the [audit](AI_FAILURE_AUDIT.md).
