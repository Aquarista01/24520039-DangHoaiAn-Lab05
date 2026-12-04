# Exercise 0.1 verification

| Gate | Result | Evidence |
|---|---|---|
| Installation | PASS | npm install --ignore-scripts installed 68 packages after an initial Windows esbuild EBUSY. Production build executed the installed binary. |
| Build | PASS | npm run build, 36 modules |
| Reducer | PASS | node --test tests/reducer.test.js, 2 passed; original red run lacked reducer module |
| Runtime / a11y / console | PASS | npm test, 4 Edge tests; geometry, keyboard focus and console checks at 375, 768, 1440px; page transition left both render counters unchanged |
| Dependency audit | PASS | npm audit --json, 0 reported vulnerabilities |
| Full accessibility audit / Lighthouse | NOT VERIFIED | Automated scope was keyboard focus, accessible toggle state and control geometry |
| Sprint 1 | PASS | Local integration of f8215ea and e80d7f5: Chromium, 7 browser checks. Paging to page 2 and filtering back to page 1 preserved the measured ThemeToggle render count. Switching theme increased the count and updated the DOM. |
| History | PASS | Milestones listed in TASK_DECOMPOSITION.md; inspect git log main..HEAD |

## Submission evidence

Clean checkout of `313f54d` on 4 December 2026: [test output](evidence/standalone.txt).
- [Light theme and page 2](evidence/state-light.webp)

[Paired sprint replay and screenshots](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/blob/ex0.2/VERIFICATION_REPORT.md#submission-evidence)

### Windows verification

[GitHub Actions run 47301332497](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/actions/runs/47301332497) completed successfully on a Windows-hosted runner with Node 24. The production build and Edge browser suite passed.
