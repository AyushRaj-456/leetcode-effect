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

- Submission result detection by observing LeetCode's network responses
- Full-energy animation (energetic diagonal sweep, speed lines, impact flash, screen vibration, and particles) with a simple "Calmer animations" toggle
- 25 voice personas across multiple languages with context-aware lines (first try, Hard problems, repeated losses, and failure types)
- Shipped sound library (29 built-in sound effects across 8 categories) plus support for custom audio uploads and microphone recording
- 60 built-in preset themes with instant "Surprise me" random shuffle mode
- Create your own Studio: theme builder with live preview, custom sound recorder, Voice Studio, and Guided Voice Recorder with 12 voice effects presets (see docs/CUSTOM_VOICE.md)
- Intuitive settings page: sticky top bar with 5 core links, 5-second first screen, Level 1 selected previews, closed-by-default galleries, and unified Advanced settings
- Focused toolbar popup: master on/off switch, mute toggle, active summary, win/loss preview buttons, and settings shortcut
- Pure effects architecture: no XP, levels, ranks, achievements, streaks, or stored stats — all themes and voices are free and unlocked
- Plain language UI: zero technical jargon in visible text (verdict -> result, persona -> voice, strip -> animation, TTS -> voice speed and pitch)
- Strict quality standards: zero emojis anywhere, WCAG AA contrast compliance, responsive down to 360px viewport width, and full keyboard access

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
themes/presets/       preset theme JSON files (60)
voices/personas/      voice persona JSON files (25)
assets/               sounds, images, fonts (see assets/LICENSING.md)
docs/                 spec, architecture, theme format, voice packs, roadmap, accessibility
prompts/              reference prompts
tests/                node:test unit tests
```
