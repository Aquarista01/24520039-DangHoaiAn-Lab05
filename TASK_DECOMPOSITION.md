# Exercise 0.1 · task decomposition

All milestones start from the common foundation. References below are unique Git commit subjects, resolvable with git log --oneline.

| Task | Files | Implementation contract and acceptance | Verification | Status / commit reference |
|---|---|---|---|---|
| 0.1-1 | src/context/appReducer.js, initialState.js; tests/reducer.test.js | Pure action transitions, stable no-ops, immutable updates; dark/reels defaults | node --test tests/reducer.test.js | Verified · implement pure application transitions |
| 0.1-2 | src/context/*, src/components/ThemeToggle.jsx, src/App.jsx; tests/state.spec.js | Independent state/dispatch subscriptions, theme-specific rendering and effect synchronization; exercise controls | Edge browser interaction and render counter | Verified · connect split subscriptions and verify actual render counts |
| 0.1-3 | Root guides, verification and audit | Publish measured quality gates and Sprint 1 checks | Review branch tree and Git log | Documented · record standalone verification and audit |
