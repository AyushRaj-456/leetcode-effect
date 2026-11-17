# 01 Verify the setup

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Goal
Confirm the scaffold builds, passes tests, and loads in Chrome without errors. Fix anything that does not.

## Tasks
1. Run `npm install`, `npm run build`, `npm test`. Fix any failure.
2. Review `manifest.json`: confirm MV3 validity, that `page-hook.js` runs in `world: "MAIN"` at `document_start`, and that `web_accessible_resources` covers `themes/*` and `assets/*`.
3. Read every file in `src/` and list (a) bugs, (b) anything that breaks on a LeetCode page when LeetCode's CSS or CSP interferes, (c) any `innerHTML` or unvalidated string use. Fix real bugs, and report the rest to me.
4. Add `npm run lint` using ESLint (flat config, recommended rules, browser + webextensions globals). Make it pass.
5. Write a manual test checklist in `docs/MANUAL_TESTS.md` (load unpacked, options preview win/loss, submit accepted, submit wrong answer, mute, reduced motion, Esc to skip).

## Acceptance
- Build, tests and lint pass.
- Options page previews work for all 6 themes in light and dark mode.
- No console errors when the options page or a LeetCode problem page loads.
- Give me a short report of every change.
