# 13 Progress backup and safety

Read `CLAUDE.md`, `docs/GAME_RULES.md`. Look at `src/shared/storage.js`, `src/options/options.js`.

## Goal
Players never lose progress.

## Tasks
1. Strengthen export/import: include `schemaVersion`, a checksum, and run `migrateState`. Reject corrupted files with a clear message and never overwrite valid state on failure.
2. Before any import or reset, automatically keep one local "previous state" backup and offer "Undo last import/reset" for 10 minutes.
3. Optional `chrome.storage.sync` mirror of a compact state (XP, level, streak, solved slugs only, respecting the 100 KB limit and per-item limits) behind a setting, off by default, with conflict resolution "keep higher XP".
4. Prevent cross-tab write races: serialize state writes using a simple versioned compare-and-set in `saveState`, with retry.
5. Reset progress needs a typed confirmation word.
6. Tests for migration, checksum, merge logic and race handling.

## Acceptance
Import a deliberately corrupted file and see nothing lost. Two tabs submitting at once never lose an XP update (describe how you tested it).
