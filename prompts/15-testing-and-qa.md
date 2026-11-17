# 15 Testing and QA

Read `CLAUDE.md`, `docs/MANUAL_TESTS.md` (create if missing).

## Goal
Confidence before release.

## Tasks
1. Unit tests: check coverage of `src/engine`, `src/themes`, parsing, import/export. Add missing tests. Add a coverage report (`node --test --experimental-test-coverage`) and list uncovered branches.
2. End-to-end tests with Playwright loading the unpacked extension against a **local mock page** (`tests/e2e/mock-leetcode.html`) that imitates `/submissions/detail/<id>/check/` responses for every verdict (served by a tiny local server). Never run automated tests against real leetcode.com.
3. Assertions: animation overlay appears once per verdict, "Run" does nothing, dedupe works, Esc skips, mute works, state updates, options preview works.
4. Performance: measure the content script's cost on page load (target under 5 ms) and animation frame rate (no long tasks above 50 ms during the strip).
5. Memory: confirm the overlay and object URLs are fully cleaned up after 100 consecutive previews.
6. Update `docs/MANUAL_TESTS.md` with a final release checklist including real-site checks on 3 problem types and 2 browsers.

## Acceptance
`npm test` and `npm run test:e2e` pass in CI. Add a GitHub Actions workflow `.github/workflows/ci.yml` running build, lint, unit and e2e tests.
