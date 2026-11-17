# LeetCode Effects

A Chrome extension (Manifest V3) that makes every LeetCode verdict feel epic. It adds a strip animation, sound effects, **voice personas** (deep male, female, cute Japanese girl, stoic Japanese hero and more), a combo streak, XP and ranks. When a submission is **Accepted**, a diagonal strip sweeps across the screen with speed lines, big text, optional artwork and a sound. Rejections get their own strip and sound. A light game layer tracks XP, one combo streak, ranks and achievements.

It does **not** change LeetCode's theme. Other extensions already do that.

## Quick start

```bash
npm install
npm run build      # outputs dist/
npm test           # game engine tests
npm run dev        # rebuild on change
```

1. Open `chrome://extensions`, turn on **Developer mode**.
2. Click **Load unpacked** and choose the `dist/` folder.
3. Open the extension's settings page, pick a theme and press **Preview win**.
4. Submit a solution on leetcode.com to see it live.

After every rebuild, press the reload icon on the extension card, then refresh the LeetCode tab.

## What is already working

- Verdict detection by observing LeetCode's `/submissions/detail/<id>/check/` response
- Strip animation (diagonal sweep, speed lines, shake and flash on Hard, reduced-motion mode)
- 12 voice personas with context-aware lines (first try, Hard, combo, rank-up, mercy), picked at random from the ones you tick
- Built-in synthesized sounds (original, copyright-free) plus support for custom audio and text-to-speech lines
- 6 preset themes in JSON
- Game engine: XP, one streak, levels, ranks, declarative achievements, dedupe, tested
- Options page (theme gallery, previews, volume, progress export/import/reset) and a stats popup

## What you build next (with Claude)

Open `PROMPTS.md`. It lists every prompt in order. Each prompt is also a file in `prompts/`. Paste them into Claude Code (or Claude chat with the project zipped) one at a time.

## Project map

```
manifest.json         MV3 manifest
build.mjs             esbuild bundler (src/ -> dist/)
src/engine/           pure game logic (no browser APIs)
src/content/          page hook, detector, renderer, audio, orchestrator
src/voice/            voice persona selection, validation, TTS voice matching
src/themes/           theme loading, validation, safe style helpers
src/shared/           constants, storage, asset (IndexedDB) helpers
src/options/          settings page
src/popup/            toolbar popup
themes/presets/       preset theme JSON files
voices/personas/      voice persona JSON files (12)
assets/               sounds, images, fonts (see assets/LICENSING.md)
docs/                 spec, architecture, theme format, voice packs, game rules, roadmap, privacy
prompts/              the Claude prompts, in build order
tests/                node:test unit tests
```

## Honest status

The engine is unit-tested. The page hook, renderer and options UI were built to spec but have **not** been run against live leetcode.com yet. Prompt 01 and 02 walk you and Claude through that first verification.
