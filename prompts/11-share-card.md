# 11 Share card

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`.

## Goal
After an Accepted result, let the user generate a shareable image of their win.

## Tasks
1. Add a small "Share" button that appears for a few seconds after an accepted animation (inside the Shadow DOM), and also a "Last win" share button in the popup.
2. Render a 1200x630 PNG with `<canvas>`: the active theme's strip look, problem title, difficulty, runtime and memory percentile, streak, level and rank. No usernames or code, nothing else from the page.
3. Actions: Download PNG, Copy image to clipboard (`navigator.clipboard.write`), with graceful fallback to download if clipboard is unavailable.
4. Respect fonts: only the allowed font stacks. Handle Japanese text.
5. Make the card layout a pure function of data so it can be unit tested for text fitting.
6. Add a privacy toggle "Hide problem name" in settings.

## Acceptance
The PNG looks polished for every preset theme, copies to the clipboard in Chrome, and contains no code or personal data.
