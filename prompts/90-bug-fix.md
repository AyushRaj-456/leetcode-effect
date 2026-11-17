# 90 Bug fix template

Read `CLAUDE.md` and `docs/ARCHITECTURE.md` first.

## Bug
<describe what you did, what you expected, what happened>

## Evidence
<paste console errors, a screenshot description, the LeetCode page URL, the verdict, browser version>

## Tasks
1. Reproduce the bug locally (use the mock page or the options preview if possible). State your reproduction steps.
2. Find the root cause. Explain it in two sentences before changing code.
3. Make the smallest correct fix. Do not refactor unrelated code.
4. Add a regression test that fails before the fix and passes after.
5. Run `npm run build && npm test`.
6. Tell me how to verify it manually.
