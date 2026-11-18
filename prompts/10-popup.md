# 10 Toolbar popup and quick controls

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`. Look at `src/popup/`.

## Goal
A fast, good-looking toolbar popup for quick access to audio and theme controls.

## Tasks
1. Popup: quick mute toggle, voice toggle, quick theme switch (accepted and rejected dropdowns), "Preview" button, "Share last win" button, link to settings.
2. Clean typography using system font stack, high contrast WCAG AA, dark and light mode support.
3. Subscribe to `chrome.storage.onChanged` so open popup and options stay in sync.
4. Pure effects: no gamification or progress tracking (no XP, level, streak, rank, or mini HUD).

## Acceptance
Popup opens instantly, works smoothly in dark and light mode, and updates settings in real time.
