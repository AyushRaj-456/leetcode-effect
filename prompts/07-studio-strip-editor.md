# 07 Custom studio: strip editor

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/THEME_FORMAT.md` first. Look at `src/options/`, `src/themes/`, `src/shared/assets.js`.

## Goal
Let users design their own strip. **The strip size is fixed.** They only change style.

## Tasks
1. New "Studio" section in the options page with a live preview on the left and controls on the right.
2. Controls: solid color or gradient (2-4 stops, angle slider, color pickers), main text, sub text (with token buttons for `{runtimePercentile}`, `{problem}`, `{streak}` and so on), text color, font (the 5 allowed fonts), accent color, speed lines on/off, overlay tint.
3. Image upload: file picker and drag-drop (PNG, JPG, WebP, SVG up to 2 MB). Resize large images client-side to max 1024 px, store in IndexedDB via `putAsset`, set `image.src = idb:<id>`. Position left/right. Show a cut-out preview. Strongly warn that SVG uploads are rendered as `<img>` only.
4. Separate tabs for **Accepted** and **Rejected** sides.
5. Save as a user theme into `settings.customThemes`, with name, id (slug, auto unique), and validate with `validateTheme`. Edit, duplicate and delete existing custom themes. Deleting must also delete orphaned IndexedDB assets.
6. "Play preview" runs the real renderer with the draft, not the saved copy.
7. Undo and redo for edits (simple history stack), and a reset-to-preset button.

## Constraints
All user strings via `textContent`. Colors via `safeColor`. Do not let the user alter strip dimensions.

## Acceptance
Create a theme with a gradient, custom text and an uploaded image, save it, reload the browser, see it in the gallery, use it on a real submission. Add tests for any pure helpers (id generation, validation, history stack).
