# Exercise 0.1 · AI failure audit

Task instruction: Keep reducers pure and verify that page changes do not render ThemeToggle.

Each entry records a design review finding unless explicitly identified as an observed defect. For a prevented pattern, the original faulty diff is inapplicable because that implementation never entered the branch. The implementation column identifies the corrected or preventive code.

| Audit ID and classification | Affected file and defect under review | Root cause and diagnostic | Expected and actual behavior / implementation |
|---|---|---|---|
| 0.1-A1 · Prevented anti-pattern | appReducer.js · mutation | Frozen inputs and repeat dispatch detect writes and nondeterminism. | Returns copied rows only for updated IDs. |
| 0.1-A2 · Prevented anti-pattern | ThemeToggle.jsx · subscription scope | Full-state context subscribes to pagination; count function calls. | Uses a primitive ThemeContext and stable dispatch. |
| 0.1-A3 · Prevented anti-pattern | AppProvider.jsx · DOM writes during reduction | Direct DOM access makes transitions impure; inspect reducer and toggle twice. | The synchronization effect depends on state.theme. |

Verification: node --test tests/reducer.test.js and npm test. Result: 2 unit and 4 Edge tests passed. Related commit(s): 2e71e84 and feat(ex0.1): connect split subscriptions and verify actual render counts. Resolution: reviewed and covered as described.

### 0.1-A4 · Observed test defect · resolved

The original test in tests/isolation.jsx counted an outer React Profiler callback (`onRender={count}`). The toggle changed visually, but the positive-control assertion reported expected >1, received 1. This probe did not measure actual component invocation in this runtime. The corrected browser test instruments the served ThemeToggle function body and counts the dispatch-only probe directly. The positive control now observes theme renders and page changes leave both counts stable. Command: npm test. Related commit: feat(ex0.1): connect split subscriptions and verify actual render counts.
