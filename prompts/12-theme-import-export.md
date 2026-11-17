# 12 Theme import and export (community sharing)

Read `CLAUDE.md`, `docs/THEME_FORMAT.md`. Look at `src/themes/validate.js`.

## Goal
Users can share themes as a single file and import other people's themes safely.

## Tasks
1. Export a custom theme to a `.lcfx.json` file. Option "include media": embeds images and audio as base64 data URLs (hard cap 8 MB total), otherwise references only built-ins.
2. Import: file picker and drag-drop. Validate strictly with an extended `validateTheme`: schema, id, size caps (image 2 MB, audio 5 MB), allowed `src` prefixes only (`builtin:`, `tts:`, `assets/`, `data:image/`, `data:audio/`), text length caps, color validation. Reject `http(s):` URLs and anything with markup.
3. On import, move embedded media into IndexedDB, rewrite `src` to `idb:` ids, and handle id collisions (offer replace or keep both).
4. Show an import preview (a mini play of both sides) and a clear summary of what the file contains before the user confirms.
5. Export/import a bundle of multiple themes (`.lcfx-pack.json`).
6. Add a malicious-input test suite (huge strings, script tags in text, bad colors, giant images, prototype pollution keys like `__proto__`). Parsing must use a safe copy of known keys only.

## Acceptance
Exported themes re-import identically, malicious files are rejected with a friendly message, and tests cover all rejection cases.
