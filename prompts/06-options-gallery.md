# 06 Options page: gallery polish

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md` first. Look at `src/options/`.

## Goal
Make the settings page a delight: fast, searchable, previewable, accessible.

## Tasks
1. Theme gallery with search, tag filter chips, and a "Random" card. Show a **live miniature preview** of each strip (static CSS render of the strip, not the full animation) on each card.
2. A sticky "Currently using" bar showing the active accepted theme, rejected theme and sound.
3. Per-verdict mapping (optional section): allow a different theme or sound for Wrong Answer, TLE, MLE, Runtime Error, Compile Error. Store in settings with sensible fallback to the single rejected theme.
4. Keyboard accessible everywhere, visible focus, proper labels, `aria-pressed` states, contrast AA in light and dark.
5. Responsive from 360 px wide.
6. Keep the visual identity (manga paper, ink borders, halftone, one cobalt accent). Do not introduce a UI framework.
7. Add a "Test it" panel: choose difficulty, verdict and streak, then press play to preview exactly what a real submission would look like, including banners.

## Acceptance
All controls work with only a keyboard, previews render correctly for 30+ themes, and the page loads in under 300 ms with no layout jumps.
