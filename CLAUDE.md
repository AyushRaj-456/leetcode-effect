# CLAUDE.md: project rules for LeetCode Effects

Read this file and `docs/SPEC.md` before changing anything.

## What this is
A Chrome MV3 extension for leetcode.com. On a submission verdict it plays a themed strip animation, a sound effect, and a voice line. It never changes LeetCode's own theme.

## Non-negotiable product rules
1. **No gamification**: no XP, levels, ranks, achievements, streaks, stats, locks or saved progress. Everything is unlocked. The extension only provides effects.
2. Strip size is fixed. Users customize color (solid or gradient), text, image, and sound, not dimensions.
3. Themes are JSON (`docs/THEME_FORMAT.md`). Presets, user themes and imported packs all use the same format.
4. Verdict -> effects trigger -> renderer. Keep these layers separate.
5. Voices are **personas** (JSON, `docs/VOICE_PACKS.md`) that are independent of themes. Selection logic stays pure in `src/voice/selector.js`.
6. Bundled voice content must be general-audience: **no sexual or explicit content**, no slurs, no real-person impersonation, no copyrighted catchphrases. Users may upload their own audio locally.
7. **Zero emojis**: no emojis anywhere in code, UI, data, or documentation.
8. **Dropdowns closed by default**: all galleries, accordions, and disclosures start strictly closed on page load.
9. **Plain language only**: all user-facing UI text must be simple and free of technical jargon (verdict -> result, persona -> voice, strip -> animation, TTS -> voice speed and pitch, SFX -> sound).

## Technical rules
- Vanilla JS, ES modules, bundled by esbuild. No frameworks unless a prompt says so.
- Never use `innerHTML` with theme, user or page-derived strings. Use `textContent`. Validate every color with `safeColor`.
- Renderer lives in a closed Shadow DOM so LeetCode CSS cannot break it. Do not leak styles to the page.
- Storage: user settings and last win metadata in `chrome.storage.local`, uploaded images and audio in IndexedDB (`src/shared/assets.js`).
- In-memory session memory: per-problem attempt count and failures-in-a-row live only in current page memory, never saved and never displayed.
- No remote code, no remote fonts, no analytics, no network calls except LeetCode's own GraphQL for difficulty.
- Permissions stay minimal: `storage`, `unlimitedStorage`, host `https://leetcode.com/*`. Ask before adding any.
- Honor `prefers-reduced-motion` and the in-app reduced-motion setting. No rapid flashing above 3 flashes per second.
- Spoken lines must never include code, problem names or page content.
- Do not ship copyrighted audio, images or fonts. Built-in sounds are synthesized. See `assets/LICENSING.md`.

## Commands
```
npm run build   # build to dist/
npm run dev     # watch
npm test        # unit tests
npm run package # zip for the Chrome Web Store
```

## Definition of done for any task
- `npm run build` and `npm test` pass
- New logic has tests; new UI works in light and dark mode and by keyboard
- No new permissions, no console errors on leetcode.com
- Docs updated if behavior or formats changed (`docs/`)
- Summarize what changed and how to verify it manually
