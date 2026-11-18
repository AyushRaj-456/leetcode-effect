# LeetCode Effects

A Chrome extension (Manifest V3) that makes every LeetCode verdict feel epic. It is a pure effects extension: when a submission finishes, it plays a themed strip animation, a sound effect, and a voice persona line. Users pick from dozens of built-in themes, synthesized sounds, and voice personas, or build and share their own in the Custom Studio. Every theme, sound, and voice is free and unlocked from the start. There is NO progress tracking or game layer inside the extension — LeetCode already tracks your progress.

It does **not** change LeetCode's theme. Other extensions already do that.

## Quick start

```bash
npm install
npm run build      # outputs dist/
npm test           # unit tests
npm run dev        # rebuild on change
```

1. Open `chrome://extensions`, turn on **Developer mode**.
2. Click **Load unpacked** and choose the `dist/` folder.
3. Open the extension's settings page, pick a theme and press **Preview win**.
4. Submit a solution on leetcode.com to see it live.

After every rebuild, press the reload icon on the extension card, then refresh the LeetCode tab.

## Features

- Verdict detection by observing LeetCode's submission responses
- Strip animation (diagonal sweep, speed lines, shake and soft pulse on Hard, reduced-motion and Safe mode)
- 25 voice personas across multiple languages with context-aware lines (first try, Hard, mercy, failure types)
- Built-in synthesized sound library (original, copyright-free) plus support for custom audio and text-to-speech lines
- 39 built-in preset themes in JSON
- Custom Studio: strip editor, custom audio recording/upload, voice studio, and theme/pack export & import
- Options page with sticky top navigation, clean typography, live simulator, and per-verdict overrides
- Quick popup for toggling mute, voice, active themes, and previewing effects
- Pure effects architecture: no XP, levels, ranks, achievements, streaks, or stored stats

## Project map

```
manifest.json         MV3 manifest
build.mjs             esbuild bundler (src/ -> dist/)
src/content/          page hook, detector, renderer, audio, orchestrator, session tracker
src/voice/            voice persona selection, validation, TTS voice matching
src/themes/           theme loading, validation, safe style helpers
src/shared/           constants, storage, asset (IndexedDB) helpers
src/options/          settings page (top navigation, theme gallery, studio)
src/popup/            toolbar popup (quick controls, theme picker)
themes/presets/       preset theme JSON files (39)
voices/personas/      voice persona JSON files (25)
assets/               sounds, images, fonts (see assets/LICENSING.md)
docs/                 spec, architecture, theme format, voice packs, roadmap, accessibility
prompts/              reference prompts
tests/                node:test unit tests
```
