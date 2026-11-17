# 91 New feature template

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Feature
<describe it in plain words, who it is for, and why>

## Tasks
1. Check it against `docs/SPEC.md` and the non-negotiable rules in `CLAUDE.md`. If it conflicts (for example it adds a second streak), stop and tell me instead of building it.
2. Propose a short plan: files to change, data format changes, UI changes, risks. Wait for my "go" only if the plan changes the theme format or adds a permission; otherwise continue.
3. Implement with tests for all pure logic. Keep the engine pure.
4. Update `docs/` and the settings UI if needed.
5. Run `npm run build && npm test`.
6. Summarize what changed and how to verify it by hand.
