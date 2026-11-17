# CLAUDE.md: project rules for LeetCode Effects

Read this file and `docs/SPEC.md` before changing anything.

## What this is
A Chrome MV3 extension for leetcode.com. On a submission verdict it plays a strip animation and a sound, and updates a small game layer. It never changes LeetCode's own theme.

## Non-negotiable product rules
1. **One streak only**: consecutive accepted NEW solves. A failure resets it. There is no daily streak and no streak freeze. Do not add them.
2. XP is never removed. Re-solving a solved problem gives no XP and leaves the streak untouched.
3. Strip size is fixed. Users customize color (solid or gradient), text, image, and sound, not dimensions.
4. Themes are JSON (`docs/THEME_FORMAT.md`). Presets, user themes and imported packs all use the same format.
5. Verdict -> game engine -> renderer. Keep these three layers separate.
6. Voices are **personas** (JSON, `docs/VOICE_PACKS.md`) that are independent of themes. Selection logic stays pure in `src/voice/selector.js`.
7. Bundled voice content must be general-audience: **no sexual or explicit content**, no slurs, no real-person impersonation, no copyrighted catchphrases. Users may upload their own audio locally.

## Technical rules
- Vanilla JS, ES modules, bundled by esbuild. No frameworks unless a prompt says so.
- `src/engine/` is pure: no `chrome.*`, no DOM, no `Date.now()` inside logic (take timestamps from the event). Every change needs a test in `tests/`.
- Never use `innerHTML` with theme, user or page-derived strings. Use `textContent`. Validate every color with `safeColor`.
- Renderer lives in a closed Shadow DOM so LeetCode CSS cannot break it. Do not leak styles to the page.
- Storage: small data in `chrome.storage.local`, uploaded images and audio in IndexedDB (`src/shared/assets.js`).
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
