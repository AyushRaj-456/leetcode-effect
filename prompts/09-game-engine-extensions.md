# 09 Game layer: rank-ups, unlocks, polish

Read `CLAUDE.md` (especially the ONE STREAK rule), `docs/GAME_RULES.md`, then `src/engine/`.

## Goal
Make the game layer feel rewarding. Keep the engine pure and fully tested. **Do not add a daily streak or streak freeze.**

## Tasks
1. Rank-up and level-up get a full special strip (not just a banner): a gold variant of the active theme, with the rank name. Triggered by `levelUp` and `rankUp` effects with a priority order: rankUp > achievement > levelUp > combo.
2. Combo escalation visuals: tiers change the strip accent and speed-line intensity (x2 subtle, 5 fire, 10 lightning, 20 legendary). Document them.
3. Unlock gating: themes with `"unlock": "<achievement id>"` show locked until the engine's `state.unlocked.themes` contains them. Implement a helper `isThemeUnlocked(theme, state)` with tests.
4. Add 15 more achievements (declarative only): e.g. solve 5 Hards, solve 3 in a row without a failure, accepted at runtime percentile 100, comeback after 10 failures, solved all difficulty tiers, midnight solver, first solve in each of 5 topics (only if topic is available without extra permissions; otherwise skip), solve 25 Mediums, etc. Add matching condition keys with tests.
5. Add `schemaVersion` migration: `migrateState(oldState)` with tests, so future changes never wipe progress.
6. Re-check XP balance with a simulation script `scripts/simulate.mjs` that prints XP and level after N solves for typical players. Adjust `config.js` if the curve feels off. Report the table.
7. Mercy lines: expand to 20 encouraging lines, picked without repeating the last one.

## Acceptance
All new logic is covered by tests, `npm test` passes, and existing saved state migrates without loss.
