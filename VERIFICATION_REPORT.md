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
| Video presentation sample | MEASURED | Three five-second samples in one headless Chromium session; see frame counts and environment below. |
| Physical display, Lighthouse and exhaustive accessibility | NOT MEASURED | Automated accessibility checks cover keyboard focus, labels, target size and reduced motion. |

Both observed implementation defects, original behavior and regression checks are described in the [audit](AI_FAILURE_AUDIT.md).

## Submission evidence

Clean checkout of `3725f6c` on 4 December 2026: [test output](evidence/standalone.txt).
- [Playing the first standalone reel](evidence/reel-first.webp)

[Paired sprint replay and screenshots](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/blob/ex1.2/VERIFICATION_REPORT.md#submission-evidence)

### Windows verification

[GitHub Actions run 47301332497](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/actions/runs/47301332497) completed successfully on a Windows-hosted runner with Node 24. The production build and Edge browser suite passed.

### Video presentation sample

With one reel visible, the probe used the change in `requestVideoFrameCallback` metadata’s `presentedFrames` over elapsed callback time. This measures frames submitted to the compositor on this Linux runner. Physical monitor refresh, GPU presentation and performance on a student laptop were not measured.

```text
Headless Chromium 158.0.8127.0 · 390 × 844 CSS pixels · one visible reel
Window 1: 298 submitted frames / 5.0164 s = 59.41 frames/s; 289 callback intervals
Window 2: 296 submitted frames / 5.0165 s = 59.01 frames/s; 281 callback intervals
Window 3: 296 submitted frames / 5.0165 s = 59.01 frames/s; 291 callback intervals
```

To repeat, start Vite with `npm run dev` and run `node evidence/profile.mjs http://127.0.0.1:5173` in another terminal. The probe uses Edge on Windows and Playwright Chromium on Linux. [Raw measurements](evidence/frame-samples.txt).
