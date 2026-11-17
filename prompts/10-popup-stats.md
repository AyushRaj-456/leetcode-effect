# 10 Popup and stats view

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/GAME_RULES.md`. Look at `src/popup/`.

## Goal
A fast, good-looking toolbar popup and a richer stats section.

## Tasks
1. Popup: rank name, level, XP bar, streak and best streak, solved count, quick mute toggle, quick theme switch (accepted and rejected dropdowns), "Preview" button, link to settings.
2. Stats section on the options page: solved by difficulty (simple bar chart in SVG or CSS), total failures, accept ratio, achievements grid with locked and unlocked states and tooltips for how to earn each.
3. Subscribe to `chrome.storage.onChanged` so open popup and options stay in sync.
4. On the LeetCode page, add an optional tiny HUD (setting, off by default) that shows streak and level in a corner inside the Shadow DOM, non-intrusive and draggable.
5. Empty states with clear next steps (e.g. "Solve your first problem to start your streak").

## Acceptance
Popup opens instantly, matches the manga identity, works in dark mode, and updates live after a submission.
