# PROMPTS: everything you give to Claude

Run these **in order**. Each one is also a standalone file in `prompts/`. Paste the content (or tell Claude Code: "Do the task in prompts/03-strip-renderer-polish.md").

| # | Prompt | What it builds |
|---|---|---|
| 01 | verify-setup | Build, lint, manual test checklist |
| 02 | detector-hardening | Reliable verdict detection + DOM fallback |
| 03 | strip-renderer-polish | The signature diagonal strip animation |
| 04 | audio-system | Many sounds, packs, volume, skip handling |
| 05 | theme-library | 30+ themes with original SVG art |
| 06 | options-gallery | Searchable gallery, test panel |
| 07 | studio-strip-editor | Custom strip designer + image upload |
| 08 | custom-sounds | Upload, trim, record sounds |
| 09 | game-engine-extensions | Rank-ups, unlocks, achievements (one streak) |
| 10 | popup-stats | Popup, stats, optional HUD |
| 11 | share-card | Shareable win image |
| 12 | theme-import-export | Safe community theme sharing |
| 13 | progress-backup | Backup, migration, race safety |
| 14 | accessibility-and-safety | Flashing safety, screen readers |
| 15 | testing-and-qa | Unit, e2e, CI |
| 16 | release-chrome-web-store | Store-ready release |
| 17 | firefox-edge-port | Other browsers |
| 18 | voice-packs | Recorded clips, voice persona builder, more languages |
| 90 | bug-fix | Template |
| 91 | new-feature | Template |

> Voices already work (12 personas, text-to-speech). Prompt 18 upgrades them. You can run it any time after 06.

---

# How to use these prompts

1. Open the project in **Claude Code** (`cd leetcode-effects && claude`) or attach the zip to a Claude chat.
2. Run the prompts **in numeric order**, one per session or conversation. Do not skip 01 and 02.
3. After each prompt: run `npm run build && npm test`, reload the extension in `chrome://extensions`, refresh LeetCode, and test by hand.
4. If something breaks, use `90-bug-fix.md`. For anything new, use `91-new-feature.md`.
5. Commit to git after every prompt so you can roll back.

Every prompt starts with the same instruction: read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md`. That keeps Claude aligned with the rules (one streak only, fixed strip size, JSON themes, no copyrighted assets).

## Project name
The project is called **LeetCode Effects**. Folder: `leetcode-effects`. Theme files use `.lcfx.json`, voice files use `.lcfx-voice.json`.

---

# 01 Verify the setup

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Goal
Confirm the scaffold builds, passes tests, and loads in Chrome without errors. Fix anything that does not.

## Tasks
1. Run `npm install`, `npm run build`, `npm test`. Fix any failure.
2. Review `manifest.json`: confirm MV3 validity, that `page-hook.js` runs in `world: "MAIN"` at `document_start`, and that `web_accessible_resources` covers `themes/*` and `assets/*`.
3. Read every file in `src/` and list (a) bugs, (b) anything that breaks on a LeetCode page when LeetCode's CSS or CSP interferes, (c) any `innerHTML` or unvalidated string use. Fix real bugs, and report the rest to me.
4. Add `npm run lint` using ESLint (flat config, recommended rules, browser + webextensions globals). Make it pass.
5. Write a manual test checklist in `docs/MANUAL_TESTS.md` (load unpacked, options preview win/loss, submit accepted, submit wrong answer, mute, reduced motion, Esc to skip).

## Acceptance
- Build, tests and lint pass.
- Options page previews work for all 6 themes in light and dark mode.
- No console errors when the options page or a LeetCode problem page loads.
- Give me a short report of every change.

---

# 02 Make verdict detection reliable

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Goal
The animation must fire exactly once per real submission, on every LeetCode problem page layout, and never for the "Run" button.

## Context
Detection currently relies on `src/content/page-hook.js` patching `fetch` and `XMLHttpRequest` for `/submissions/detail/<id>/check/`. LeetCode may change its internals, so add a fallback.

## Tasks
1. Ask me to open DevTools on a real problem page and paste the Network response of one `check` call for: Accepted, Wrong Answer, TLE, Compile Error. Use those real shapes to confirm field names (`status_code`, `status_runtime`, `runtime_percentile`, `memory_percentile`, `state`).
2. Verify detection works for: `/problems/<slug>/`, `/problems/<slug>/description/`, `/problems/<slug>/submissions/`, daily challenge (`?envType=daily-question`), and contest problem pages.
3. Add a **DOM fallback** in a new `src/content/dom-fallback.js`: a `MutationObserver` that detects the result panel showing "Accepted" or a failure verdict, used only if no network event arrived within 3 seconds of a Submit click. It must dedupe against network events so one submission never fires twice.
4. Make `fetchDifficulty` robust: cache per slug, a 3-second timeout, and a DOM fallback.
5. Handle SPA navigation (LeetCode changes slug without a page reload). Slug must be read at event time, not at load time.
6. Extract pure parsing into `src/content/parse.js` and unit test it with fixtures in `tests/fixtures/` (real JSON samples I paste).
7. Log with a `[LeetCode Effects]` prefix at `console.debug` only.

## Acceptance
- One submission = exactly one animation, for all 7 verdicts.
- "Run" never triggers anything.
- Tests cover parsing for every verdict with fixtures.
- Explain what breaks if LeetCode renames the endpoint, and how the fallback covers it.

---

# 03 Polish the strip animation (the signature moment)

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first. Also read `src/content/renderer.js`.

## Goal
Make the Accepted animation feel like the reference: a high-adrenaline diagonal strip that wipes in from the bottom-left, holds with punchy text, then exits to the top-right, with artwork and speed lines around it. The strip **size stays fixed** across all themes.

## Tasks
1. Improve the timing: fast whip-in, a small overshoot, a screen-wide impact flash on Hard, a hold, a faster exit. Keep every keyframe in CSS, no JS animation loops.
2. Add layered detail: halftone dots on the strip, thin parallel accent stripes, an angled shadow, a faint kanji or text echo behind the strip, and particle sparks (CSS only, at most 24 elements, removed on finish).
3. Make the artwork (`strip.image`) enter with a different easing than the text so it feels layered. Clip it with a diagonal mask so it looks cut into the strip.
4. Different personalities per verdict: Wrong Answer = heavy slam and desaturated tint; TLE = clock-tick pulse; Compile Error = glitch jitter on the text; Runtime Error = red scan lines. Choose via `view.verdict`.
5. Scale intensity by difficulty exactly as defined in `INTENSITY`. Add a "Hard" special: a brief slow-motion hold on the text.
6. Keep reduced-motion behaviour: fade only, no shake, no flash, no particles.
7. Make text fit: long custom text must shrink to fit the strip (use CSS clamp and `text-wrap: balance`, plus a JS fit step if needed). No overflow outside the strip.
8. Add `docs/RENDERER.md` documenting the layers and timeline.

## Constraints
No flashing faster than 3 per second. Do not change theme JSON fields without updating `docs/THEME_FORMAT.md` and `validate.js`.

## Acceptance
- Preview win/loss in options looks great on 1080p and on a 1366x768 laptop and on a narrow window.
- No layout shift on the LeetCode page, and the page remains clickable after the animation ends.
- Show me before/after notes.

---

# 04 Audio system and sound packs

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first. Also read `src/content/audio.js`.

## Goal
A rich, legal sound system: many original built-in sounds, random selection, text-to-speech voice lines, and clean support for user audio.

## Tasks
1. Add 20+ new **synthesized** built-in sounds (WebAudio) with distinct moods: victory fanfare, power-up, katana slash, coin cascade, boss KO, airhorn-style burst (original, not sampled), dramatic sting, glitch, sad trombone-style slide, record scratch, heartbeat, thunder. Name them clearly and export an id list with human-readable labels for the UI.
2. Create "sound packs" as arrays in `src/content/sound-packs.js` (e.g. Arcade, Orchestral-lite, Sci-fi, Comedy, Dramatic). A pack has `accepted` and `rejected` source lists.
3. Keep the simple `tts:` source support in `audio.js`. Full voice personas are built in prompt 18, so do not build a persona system here.
4. A per-theme `sound.sources` array picks randomly, but never the same one twice in a row.
5. Add a master volume, a mute, and a short fade-out so sounds stop when the user skips the animation.
6. Respect browser autoplay rules. If audio is blocked, fail silently and log once at debug level.
7. Add a sound preview button for every sound in the options page (new "Sounds" section).
8. Write unit tests for the pure parts (pack lookup, no-repeat random pick).

## Constraints
No copyrighted samples or imitations of specific copyrighted jingles. Keep total bundle growth under 60 KB.

## Acceptance
Each sound is audibly distinct, mute and volume work immediately, and skipping the animation stops the sound.

---

# 05 Build the huge theme library

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/THEME_FORMAT.md` first. Look at `themes/presets/`.

## Goal
Grow from 6 to **30+ themes** that feel genuinely different, all original and license-clean, grouped by tag.

## Tasks
1. Create themes across these groups (at least 3 each): Anime-inspired (original characters and motifs only), Vintage and paper, Cyberpunk and neon, Minimal, Retro arcade and 8-bit, Sports and stadium, Fantasy RPG, Sci-fi and space, Horror-lite, Nature and zen, Comedy and meme-style, Hacker terminal, Seasonal (Halloween, winter, spring).
2. Each theme needs: its own gradient or solid palette, text (include Japanese, Hindi, Spanish and English variants where it fits), a font choice, an accepted and a rejected side, and sound sources from the built-in synth or TTS lines.
3. Create **original artwork** as small inline SVG files in `assets/images/` (under 6 KB each): sakura branch, torii gate, lightning bolt, katana, sword crossed, trophy, rocket, pixel heart, circuit lines, etc. Reference them via `assets/images/<name>.svg` and set `image.position`. No traced or copied artwork.
4. Add each id to `themes/index.json`. Add a script `npm run themes:check` that validates every preset with `validate.js` and checks that every referenced asset file exists.
5. Add tag filters data (`tags`) so the gallery can filter. Give every theme a one-line `description` field and document it in `THEME_FORMAT.md`.
6. Unlockable themes: mark a few as `"unlock": "<achievement id>"` (for example `boss-fight` via ONE SHOT). Update `validate.js` and the loader so locked themes are visible but show a lock until unlocked.

## Acceptance
All themes pass `themes:check`, each previews well in light and dark options page, and the asset licensing table in `assets/LICENSING.md` lists every file as "original".

---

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

---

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

---

# 08 Custom sounds upload

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/THEME_FORMAT.md` first. Look at `src/content/audio.js`, `src/shared/assets.js`.

## Goal
Users can add their own sounds for accepted and rejected and attach them to any theme, including several sounds for random pick.

## Tasks
1. Sound manager in the Studio: upload MP3, WAV, OGG, M4A up to 5 MB each. Store in IndexedDB. Show name, duration and a play button. Rename and delete (delete must clean up references).
2. Trim tool: start and end sliders with a waveform preview (canvas), store trim points in the theme as `{ src, start, end }`. Extend the `sound.sources` format to accept objects, update `audio.js`, `validate.js`, `THEME_FORMAT.md` and tests.
3. Per-sound volume and a loudness warning (peak detection) if a file is very loud, plus auto-normalize option.
4. Let the user pick any mix of built-in synth sounds, TTS lines, and uploads for a side. Drag to reorder, tick for random pool.
5. A "Record your own" option using `MediaRecorder` (needs mic permission requested only on click, not in the manifest if avoidable). Max 6 seconds.
6. Clear errors for unsupported or oversized files.

## Constraints
Never upload anywhere. Do not bundle user files into exports unless the user chooses "include media" (see prompt 12).

## Acceptance
Upload a sound, trim it, attach it to the accepted side of a custom theme, and hear it on a real accepted submission, after a full browser restart.

---

# 09 Game layer: rank-ups, unlocks, polish

Read `CLAUDE.md` (especially the ONE STREAK rule), `docs/GAME_RULES.md`, then `src/engine/`.

## Goal
Make the game layer feel rewarding. Keep the engine pure and fully tested. **Do not add a daily streak or streak freeze.**

## Tasks
1. Rank-up and level-up get a full special strip (not just a banner): a gold variant of the active theme, with the rank name. Triggered by `levelUp` and `rankUp` effects with a priority order: rankUp > achievement > levelUp > combo.
2. Combo escalation visuals: tiers change the strip accent and speed-line intensity (x2 subtle, 5 fire, 10 lightning, 20 legendary). Document them.
3. Unlock gating: themes with `"unlock": "<achievement id>"` show locked until the engine's `state.unlocked.themes` contains them. Implement a helper `isThemeUnlocked(theme, state)` with tests.
4. Add 15 more achievements (declarative only): e.g. solve 5 Hards, solve 3 in a row without a failure, accepted at runtime percentile 100, comeback after 10 failures, solved all difficulty tiers, midnight solver, first solve in each of 5 topics (only if topic is available without extra permissions; otherwise skip), solve 25 Mediums, etc. Add matching condition keys with tests.
5. Add `schemaVersion` migration: `migrateState(oldState)` with tests, so future changes never wipe progress.
6. Re-check XP balance with a simulation script `scripts/simulate.mjs` that prints XP and level after N solves for typical players. Adjust `config.js` if the curve feels off. Report the table.
7. Mercy lines: expand to 20 encouraging lines, picked without repeating the last one.

## Acceptance
All new logic is covered by tests, `npm test` passes, and existing saved state migrates without loss.

---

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

---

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

---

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

---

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

---

# 14 Accessibility and photosensitivity

Read `CLAUDE.md`, `docs/SPEC.md`. Look at `src/content/renderer.js`, `src/options/`.

## Goal
Everyone can enjoy it safely.

## Tasks
1. Audit the renderer for flashes: nothing may flash more than 3 times per second or cover a large area at high contrast. Make the Hard flash a soft pulse. Document the analysis in `docs/ACCESSIBILITY.md`.
2. Honor `prefers-reduced-motion` automatically and add a "Safe mode" setting: no shake, no flash, no speed-line rotation, shorter duration.
3. Screen reader support: while the animation plays, announce the verdict through a visually hidden `aria-live="polite"` region (e.g. "Accepted. Beats 98.7 percent. Combo times three.").
4. Keyboard: Esc skips, and make sure focus is never trapped or stolen from the LeetCode editor. The overlay must not intercept typing.
5. Color contrast: check every preset's text vs strip background at AA for large text. Add `npm run themes:contrast` and fix failing presets.
6. Options page: full keyboard and screen-reader pass, labels, headings, focus order, high contrast mode.
7. First-run notice about flashing visuals with a Safe mode toggle.

## Acceptance
Zero flashing violations, all presets pass contrast, and the animation never interferes with typing in the code editor right after a submit.

---

# 15 Testing and QA

Read `CLAUDE.md`, `docs/MANUAL_TESTS.md` (create if missing).

## Goal
Confidence before release.

## Tasks
1. Unit tests: check coverage of `src/engine`, `src/themes`, parsing, import/export. Add missing tests. Add a coverage report (`node --test --experimental-test-coverage`) and list uncovered branches.
2. End-to-end tests with Playwright loading the unpacked extension against a **local mock page** (`tests/e2e/mock-leetcode.html`) that imitates `/submissions/detail/<id>/check/` responses for every verdict (served by a tiny local server). Never run automated tests against real leetcode.com.
3. Assertions: animation overlay appears once per verdict, "Run" does nothing, dedupe works, Esc skips, mute works, state updates, options preview works.
4. Performance: measure the content script's cost on page load (target under 5 ms) and animation frame rate (no long tasks above 50 ms during the strip).
5. Memory: confirm the overlay and object URLs are fully cleaned up after 100 consecutive previews.
6. Update `docs/MANUAL_TESTS.md` with a final release checklist including real-site checks on 3 problem types and 2 browsers.

## Acceptance
`npm test` and `npm run test:e2e` pass in CI. Add a GitHub Actions workflow `.github/workflows/ci.yml` running build, lint, unit and e2e tests.

---

# 16 Release to the Chrome Web Store

Read `CLAUDE.md`, `docs/PRIVACY.md`, `assets/LICENSING.md`.

## Goal
A clean, compliant first release.

## Tasks
1. Final permission review: justify each permission in a table in `docs/STORE_LISTING.md`. Remove anything unnecessary. Confirm there is no remote code.
2. Create store assets: 128 icon (final design, original), 5 screenshots (1280x800) described with exact steps to capture, a 440x280 promo tile and a 1400x560 marquee concept. Generate what can be generated (SVG/Canvas to PNG) and describe the rest.
3. Write the listing: name, 132-character summary, long description, category, 3 short feature bullets, and a "single purpose" statement (it must be: "Plays celebration or defeat animations and sounds for LeetCode submission results").
4. Finalize the privacy policy text, and fill in the "data usage" disclosures honestly (no data collected).
5. Version bump script, `CHANGELOG.md`, and `npm run package` producing a clean zip with no source maps, tests or dev files.
6. Audit `assets/LICENSING.md` so every bundled file has a license entry. Remove anything unlicensed.
7. Provide a pre-submission checklist and common rejection reasons to avoid (misleading claims, over-broad permissions, missing privacy policy, copyrighted media).

## Acceptance
The produced zip loads in a fresh Chrome profile with no warnings, and the checklist is fully ticked.

---

# 17 Firefox and Edge support

Read `CLAUDE.md`, `manifest.json`, `build.mjs`.

## Goal
Ship to Edge (near-identical) and Firefox.

## Tasks
1. Edge: confirm the Chrome build works unchanged and document Edge Add-ons submission.
2. Firefox: create a build target (`npm run build:firefox`) with a generated manifest: `browser_specific_settings.gecko`, `background.scripts` instead of a service worker if needed, and replace `"world": "MAIN"` handling with a Firefox-compatible injection (injecting `page-hook.js` via a `<script src>` element from the content script using `web_accessible_resources`, or `wrappedJSObject` approach). Explain the choice.
3. Use a tiny `src/shared/browser.js` wrapper (`globalThis.browser ?? globalThis.chrome`) and remove direct `chrome.*` usage elsewhere.
4. Verify audio, IndexedDB, Shadow DOM and `structuredClone` behave the same. Report differences.
5. Add the Firefox build to CI and the release script.

## Acceptance
The Firefox build loads via `about:debugging`, detects a mock submission and plays the animation.

---

# 18 Voice personas: recorded clips, voice studio, more voices

Read `CLAUDE.md`, `docs/VOICE_PACKS.md` and `docs/ARCHITECTURE.md` first. Then read `src/voice/`, `voices/personas/` and the Voices section in `src/options/`.

## Goal
Take the working voice-persona system (12 personas, text-to-speech) from "works" to "wow": real recorded clips, a persona builder for users, more languages, and the best possible voice matching.

## Tasks
1. **Recorded-clip support, end to end.** Make the player prefer `src` clips, fall back to text-to-speech, and preload the next likely clip to avoid delay. Handle missing or failed clips silently. Add a script `npm run voices:check` that validates every persona, confirms every referenced `src` file exists, warns on clips over 80 KB or over 3 seconds, and checks that `assets/LICENSING.md` lists each clip.
2. **Persona builder (Studio, new "Voice" tab).** Users create their own persona: name, gender, language, style, tags, TTS pitch/rate sliders with a live "hear it" button, then lines per category. For each line they can type text (spoken by TTS), upload an audio file (store in IndexedDB as `idb:<id>`, max 3 MB, trim to 6 seconds), or record with the microphone (ask for permission only on click). Show which categories are empty and how the fallback works.
3. **Category tester.** A panel where the user picks a scenario (first try, Hard, combo 5/10/20, level up, rank up, each failure type, mercy) and plays what the chosen personas would say, so they can hear every category.
4. **Per-persona TTS tuning.** Sliders for pitch and rate saved per persona (override JSON defaults), a reset button, and a warning when the browser voice ignores pitch.
5. **Better voice matching.** Improve `src/voice/tts-match.js` using real-world voice names for Windows, macOS, ChromeOS and Android. Add unit tests with fixture voice lists for each platform. When no suitable voice exists, show a clear message and an "Install a voice" help link text (no remote calls).
6. **More personas and languages.** Add at least 12 more general-audience personas, for example: Korean idol girl, Spanish telenovela narrator, French sophisticated critic, Kannada hype, Tamil hype, Hindi calm female, Japanese tsundere girl, Japanese energetic boy, drill sergeant, wise old wizard, pirate captain, game-show host, news anchor. Keep every line original, short (under 60 characters), and safe for all audiences. **No sexual or explicit content, no slurs, no copyrighted catchphrases.** Add each to `voices/index.json` and keep tests green.
7. **Per-verdict persona override (optional setting).** Let the user choose a different persona for wins and for losses (for example calm announcer for wins, villain for losses). Add to settings, the selector (with tests) and the options UI.
8. **Import and export.** Personas export as `<id>.lcfx-voice.json` with an option to embed audio as base64 (hard cap 8 MB). Import validates strictly with `validatePersona` (extend it for size caps, allowed `src` prefixes `assets/`, `idb:`, `data:audio/`, text length under 120, no markup, no `__proto__` keys), rewrites embedded audio to IndexedDB, and handles id collisions. Add malicious-input tests.
9. **Update docs.** `docs/VOICE_PACKS.md`, the persona table, and `assets/LICENSING.md`.

## Constraints
- Selection logic stays pure and tested.
- Never send any audio or text off the device. Spoken lines never contain code, problem names or page content.
- Mic permission only when the user presses Record, never in the manifest if avoidable.
- Bundled content stays general-audience.

## Acceptance
- `npm run build`, `npm test` and `npm run voices:check` pass.
- A user can build a persona, record or upload lines for at least three categories, tick it, and hear it on a real submission after restarting the browser.
- Every shipped persona previews correctly, and personas with no available browser voice say so instead of failing silently.

---

# 90 Bug fix template

Read `CLAUDE.md` and `docs/ARCHITECTURE.md` first.

## Bug
<describe what you did, what you expected, what happened>

## Evidence
<paste console errors, a screenshot description, the LeetCode page URL, the verdict, browser version>

## Tasks
1. Reproduce the bug locally (use the mock page or the options preview if possible). State your reproduction steps.
2. Find the root cause. Explain it in two sentences before changing code.
3. Make the smallest correct fix. Do not refactor unrelated code.
4. Add a regression test that fails before the fix and passes after.
5. Run `npm run build && npm test`.
6. Tell me how to verify it manually.

---

# 91 New feature template

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first.

## Feature
<describe it in plain words, who it is for, and why>

## Tasks
1. Check it against `docs/SPEC.md` and the non-negotiable rules in `CLAUDE.md`. If it conflicts (for example it adds a second streak), stop and tell me instead of building it.
2. Propose a short plan: files to change, data format changes, UI changes, risks. Wait for my "go" only if the plan changes the theme format or adds a permission; otherwise continue.
3. Implement with tests for all pure logic. Keep the engine pure.
4. Update `docs/` and the settings UI if needed.
5. Run `npm run build && npm test`.
6. Summarize what changed and how to verify it by hand.

---

