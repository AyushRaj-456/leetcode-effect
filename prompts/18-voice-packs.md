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
