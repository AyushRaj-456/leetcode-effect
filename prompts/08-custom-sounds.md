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
