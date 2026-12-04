# Exercise 0.2 verification

| Gate | Result | Evidence |
|---|---|---|
| Install and build | PASS | npm ci installed 68 packages; npm run build emitted production bundle |
| Derivation | PASS | node --test tests/archive.test.js, 2 passed after initial missing-module failure |
| Browser / console | PASS | npm test, 5 Edge tests; filter intersection, page reset, empty state, first/last navigation and size changes |
| Layout / keyboard | PASS | 375, 768, 1440px; no document overflow, controls at least 44px and focus visible; separate test changed container width with viewport fixed |
| Dependency audit | PASS | Shared package lock, npm audit --json returned zero known vulnerabilities |
| Lighthouse / full accessibility audit | NOT VERIFIED | Focus, accessible labels and target geometry checked |
| Sprint 1 | PASS | Local integration of f8215ea and e80d7f5: Chromium, 7 browser checks. Paging to page 2 and filtering back to page 1 preserved the measured ThemeToggle render count. Switching theme increased the count and updated the DOM. |
| Git | PASS | Sibling branch from foundation 3661a94; git log main..HEAD |

## Submission evidence

Clean checkout of `bae1b8a` on 4 December 2026: [test output](evidence/standalone.txt).
- [Archive filtered to Kite](evidence/archive-filter.webp)
- [Integrated Sprint 1 archive](evidence/sprint1-archive.webp)

### Replay Sprint 1

From this exercise branch, run the commands below in PowerShell with Node 24, Git and Edge installed. The helper creates a sibling checkout, combines the source from `313f54d` and `bae1b8a`, and copies the test adapter into it.

```powershell
node evidence/replay/prepare.mjs ../lab05-sprint-1
Set-Location ../lab05-sprint-1
npm.cmd ci
node --test tests/reducer.test.js tests/archive.test.js
npm.cmd test
npm.cmd run build
```

Linux uses Playwright Chromium. Install it with `npx playwright install chromium`.

[Sprint test output](evidence/sprint.txt)

### Windows verification

[GitHub Actions run 47301332497](https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05/actions/runs/47301332497) completed successfully on a Windows-hosted runner with Node 24. The production build and Edge browser suite passed.
