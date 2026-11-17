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
