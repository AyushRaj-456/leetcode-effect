# 02 Make verdict detection reliable

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Goal
The animation must fire exactly once per real submission, on every LeetCode problem page layout, and never for the "Run" button.

## Context
Detection currently relies on `src/content/page-hook.js` patching `fetch` and `XMLHttpRequest` for `/submissions/detail/<id>/check/`. LeetCode may change its internals, so add a fallback.

## Tasks
1. Ask me to open DevTools on a real problem page and paste the Network response of one `check` call for: Accepted, Wrong Answer, TLE, Compile Error. Use those real shapes to confirm field names (`status_code`, `status_runtime`, `runtime_percentile`, `memory_percentile`, `state`).
2. Verify detection works for: `/problems/<slug>/`, `/problems/<slug>/description/`, `/problems/<slug>/submissions/`, daily challenge (`?envType=daily-question`), and contest problem pages.
3. Add a **DOM fallback** in a new `src/content/dom-fallback.js`: a `MutationObserver` that detects the result panel showing "Accepted" or a failure verdict, used only if no network event arrived within 3 seconds of a Submit click. It must dedupe against network events so one submission never fires twice.
4. Make `fetchDifficulty` robust: cache per slug, a 3-second timeout, and a DOM fallback.
5. Handle SPA navigation (LeetCode changes slug without a page reload). Slug must be read at event time, not at load time.
6. Extract pure parsing into `src/content/parse.js` and unit test it with fixtures in `tests/fixtures/` (real JSON samples I paste).
7. Log with a `[LeetCode Effects]` prefix at `console.debug` only.

## Acceptance
- One submission = exactly one animation, for all 7 verdicts.
- "Run" never triggers anything.
- Tests cover parsing for every verdict with fixtures.
- Explain what breaks if LeetCode renames the endpoint, and how the fallback covers it.
