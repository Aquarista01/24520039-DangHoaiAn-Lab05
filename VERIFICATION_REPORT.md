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
