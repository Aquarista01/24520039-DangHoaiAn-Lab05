# Exercise 0.2 · AI failure audit

Task instruction: Derive responsive filtered pages without duplicated state.

Each entry records a design review finding unless explicitly identified as an observed defect. For a prevented pattern, the original faulty diff is inapplicable because that implementation never entered the branch. The implementation column identifies the corrected or preventive code.

| Audit ID and classification | Affected file and defect under review | Root cause and diagnostic | Expected and actual behavior / implementation |
|---|---|---|---|
| 0.2-A1 · Prevented anti-pattern | archive.js · stale bounds | Check empty list, size changes, upper and lower bounds. | Clamp displayed page against current totalPages. |
| 0.2-A2 · Prevented anti-pattern | EvidenceGrid.jsx · redundant effect or unstable key | Inspect rendering and exercise filters on live data. | deriveArchive(state) computes each page directly; cards use item._id. |
| 0.2-A3 · Prevented anti-pattern | archive.css · fixed viewport grid | Resize the container at fixed viewport width. | CSS container queries select one, two and three columns. |

Verification: node --test tests/archive.test.js and npm test. Result: 2 unit and 5 browser tests passed. Related commit(s): 74f083d and feat(ex0.2): present searchable archive with responsive page controls. Resolution: reviewed and covered as described.

### 0.2-A4 · Actual label binding defect · resolved

Task: provide visible, reliably associated filter labels. In src/components/EvidenceGrid.jsx the original markup `<label>{label}<select>…</select></label>` included option text inside the label. The exact Player label lookup in tests/archive.spec.js timed out. Separate label text and select with `<label htmlFor={id+field}>` and `<select id={id+field}>`, with useId for unique instances. The unchanged interaction test then selected both filters. Verification: npm test, all 5 passed. Related commit: feat(ex0.2): present searchable archive with responsive page controls.
