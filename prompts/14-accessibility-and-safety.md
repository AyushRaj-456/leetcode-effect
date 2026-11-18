# 14 Accessibility and photosensitivity

Read `CLAUDE.md`, `docs/SPEC.md`. Look at `src/content/renderer.js`, `src/options/`.

## Goal
Everyone can enjoy it safely.

## Tasks
1. Audit the renderer for flashes: nothing may flash more than 3 times per second or cover a large area at high contrast. Make the Hard flash a soft pulse. Document the analysis in `docs/ACCESSIBILITY.md`.
2. Honor `prefers-reduced-motion` automatically and add a "Safe mode" setting: no shake, no flash, no speed-line rotation, shorter duration.
3. Screen reader support: while the animation plays, announce the verdict through a visually hidden `aria-live="polite"` region (e.g. "Accepted. Runtime 45 milliseconds, beats 98.7 percent.").
4. Keyboard: Esc skips, and make sure focus is never trapped or stolen from the LeetCode editor. The overlay must not intercept typing.
5. Color contrast: check every preset's text vs strip background at AA for large text. Add `npm run themes:contrast` and fix failing presets.
6. Options page: full keyboard and screen-reader pass, labels, headings, focus order, high contrast mode.
7. First-run notice about flashing visuals with a Safe mode toggle.

## Acceptance
Zero flashing violations, all presets pass contrast, and the animation never interferes with typing in the code editor right after a submit.
