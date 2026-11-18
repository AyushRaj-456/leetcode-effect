# Product spec

## Concept
A LeetCode extension that reacts to submission results. It does not retheme the site.

## 1. Result strip
- **Accepted:** a diagonal strip sweeps from bottom-left to top-right, with speed lines, big text (e.g. `完了!`), sub text with real data (`ACCEPTED · BEATS 98.7%`) and artwork around the strip.
- **Rejected** (Wrong Answer, TLE, MLE, Runtime Error, Compile Error, Output Limit): a different strip and sound.
- Intensity scales with difficulty: Easy light, Medium normal, Hard full effect (shake, flash).
- Click or Esc skips the animation.

## 2. Sound
- Separate sounds for accepted and rejected.
- Voice and sound options inspired by movies, anime and games (original or user-supplied; see licensing).
- Choose a sound, or "random" for a different one each time. Volume, mute, preview.

## 2b. Voice personas
- A spoken line on every result, from **personas**: deep male, calm female, cute Japanese girl, stoic Japanese male, calm Japanese female, sports commentator, robot, villain, narrator, grandma, Hindi hype, smooth operator, and more (25 total).
- Users tick the voices they like; the extension picks one at random (or always the first), then a line matching the moment: first try, Hard problem, a specific failure, or a mercy line after 5 failures. Never the same line twice in a row.
- Layering choice: voice + sound effect, voice only, or sound effect only.
- Recorded clips when available, browser text-to-speech otherwise. Full detail in `VOICE_PACKS.md`.
- Bundled voices stay general-audience: no sexual or explicit content.

## 3. Theme library
Many ready-made themes (strip look + accepted/rejected sounds), grouped by tag: Anime, Vintage, Cyberpunk, Minimal, Retro, Boss Fight, and more. One click to apply. Every theme is free and unlocked from the start.

## 4. Custom studio
- **Sounds:** upload audio for accepted and rejected.
- **Voices:** build your own persona with your own recorded lines per category.
- **Strip:** fixed size. Solid color or gradient, custom text, custom uploaded image displayed on the strip in a stylish way.

## 5. Pure effects (no gamification)
- Pure submission effects extension: no XP, levels, ranks, achievements, streaks, or stored game progress. LeetCode already tracks user progress.
- Lightweight in-memory session counters track per-problem attempts (for first-try lines) and consecutive failures (for mercy lines) strictly during the active page session; they are never saved to storage and never shown in the UI.

## 6. Sharing
- Export and import a theme as one `.lcfx.json` file, or multiple themes as `.lcfx-pack.json`.
- Share card image (problem, difficulty, runtime, memory percentile).

## Out of scope (do not build)
Gamification, progress tracking, XP, levels, ranks, achievements, streaks, daily streak, streak freeze, public leaderboards, changing LeetCode's theme.
