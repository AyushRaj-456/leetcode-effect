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
- A spoken line on every result, from **personas**: deep male, calm female, cute Japanese girl, stoic Japanese male, calm Japanese female, sports commentator, robot, villain, narrator, grandma, Hindi hype, smooth operator, and more.
- Users tick the voices they like; the extension picks one at random (or always the first), then a line matching the moment: first try, Hard problem, combo 5/10/20, level up, rank up, a specific failure, or a mercy line after 5 failures. Never the same line twice in a row.
- Layering choice: voice + sound effect, voice only, or sound effect only.
- Recorded clips when available, browser text-to-speech otherwise. Full detail in `VOICE_PACKS.md`.
- Bundled voices stay general-audience: no sexual or explicit content.

## 3. Theme library
Many ready-made themes (strip look + accepted/rejected sounds), grouped by tag: Anime, Vintage, Cyberpunk, Minimal, Retro, Boss Fight, and more. One click to apply.

## 4. Custom studio
- **Sounds:** upload audio for accepted and rejected.
- **Voices:** build your own persona with your own recorded lines per category (see prompt 18).
- **Strip:** fixed size. Solid color or gradient, custom text, custom uploaded image displayed on the strip in a stylish way.

## 5. Game layer (one streak)
- Streak = consecutive accepted new solves; failure resets it. Escalating banners: COMBO x2, UNSTOPPABLE at 5, GODLIKE at 10, LEGENDARY at 20.
- XP and levels (see `GAME_RULES.md`). Ranks: Genin, Chunin, Jonin, ANBU, Hokage, with a rank-up moment.
- Achievements that can unlock themes and sounds.
- Mercy line after 5 failures in a row.
- Progress export and import.

## 6. Sharing
- Export and import a theme as one file.
- Optional share card image (problem, runtime, streak).

## Out of scope (do not build)
Daily streak, streak freeze, XP loss, public leaderboards (needs a backend), changing LeetCode's theme.
