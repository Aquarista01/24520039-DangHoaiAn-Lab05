# Exercise 0.2 · task decomposition

All milestones start from the common foundation. References below are unique Git commit subjects, resolvable with git log --oneline.

| Task | Files | Implementation contract and acceptance | Verification | Status / commit reference |
|---|---|---|---|---|
| 0.2-1 | src/archive.js; tests/archive.test.js | Derive a safe page, filter without mutation, handle empty and invalid inputs | node --test tests/archive.test.js | Verified · derive bounded archive pages |
| 0.2-2 | src/components/{EvidenceGrid,EvidenceCard,Pagination}.jsx; src/App.jsx, src/styles/archive.css | Controlled grid, standalone adapter, 44px targets and container queries | Browser navigation, filters, container sizing and layout | Verified · present searchable archive with responsive page controls |
| 0.2-3 | Root guides | Record Sprint 1 evidence, risks and instructions | Tree and Git review | Documented · document archive verification |
