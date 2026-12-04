# Exercise 1.1 AI failure audit

## R-01 · Actual defect · fixed in 74717dd

Task: provide reliable manual playback and pause background media. In `src/hooks/useReelPlayback.js`, the initial `sync()` called `play()` whenever the card was visible, the page was active and reduced motion was off. The hook did not retain a user's pause choice. Switching away and back resumed a reel that the viewer had paused. A regression test dispatched real document visibility-change events while controlling the hidden flag. Expected `video.paused === true`; actual was `false`. The fix records `manuallyPaused`, consults it in `sync`, and resets it when the card leaves the eligible range. `npx playwright test tests/lifecycle.spec.js`: both lifecycle cases passed after the fix.

## R-02 · Actual implementation gap · fixed in 1c26eb9

Task: render a native, reduced-motion-aware telemetry marquee. In `src/styles/Reels.css`, the initial keyframe moved a single line by only `1rem`; the full line never scrolled through its viewport. Static review and a browser regression check in `tests/reels.spec.js` found zero repeated span elements, where two were expected for a continuous line. The correction lays out two equal copies, translates the track by `-50%`, and hides the second copy from assistive technology. Reduced motion shows the entire static line. `npx playwright test -g "ticker repeats"` passes as part of the eight-test suite.

## R-03 · Prevented anti-pattern · verified

Task: gate autoplay at 75% visibility and clean up the observer. Design review excluded checking only `isIntersecting`. The controlled observer test checks 0.74, exactly 0.75 and a non-intersecting entry. It rejects the first play promise, retries through the manual control, and checks that component removal disconnects all observers and pauses the retained media element. Implemented in 0215f9d; regression checks in 74717dd.
