# Inventory Before Gamification Removal

Recorded on: 2026-11-17
Extension: LeetCode Effects (Manifest V3)

This document records the exact state of all themes, sounds, voice personas, Studio features, settings keys, and options page sections prior to the removal of gamification, progress, and stats.

---

## 1. Themes (39 Total)

All 39 themes registered in `themes/index.json`:

1. `anime-studio`
2. `antique-quill`
3. `bit-champion`
4. `blood-moon` (unlock: `night_owl`)
5. `boss-fight` (unlock: `one_shot_hard`)
6. `cricket-fever`
7. `cyber-neon`
8. `deep-space`
9. `dragon-slayer` (unlock: `first_hard`)
10. `edo-scroll`
11. `el-clasico`
12. `halloween-spooky`
13. `haunted-crypt`
14. `hex-dump`
15. `legendary-loot`
16. `matrix-green`
17. `midnight-curse`
18. `minimal-clean`
19. `monochrome-swiss`
20. `monsoon-rain`
21. `neon-tokyo`
22. `nordic-frost`
23. `party-horn`
24. `pixel-dungeon`
25. `quantum-core`
26. `record-scratch-comedy` (unlock: `comeback`)
27. `retro-arcade`
28. `root-shell` (unlock: `speed_demon`)
29. `sakura-breeze`
30. `samurai-edge`
31. `shonen-spark`
32. `speedrunner-doge`
33. `spring-festival`
34. `stadium-glory`
35. `synthwave-80s`
36. `vintage-paper`
37. `warp-speed`
38. `winter-blizzard`
39. `zen-garden`

*Note: Exactly 5 themes currently define an `"unlock"` requirement.*

---

## 2. Sounds (29 Built-in Sound IDs)

Original WebAudio synthesized sounds in `src/content/audio.js`:

1. `airhorn-burst`
2. `applause-burst`
3. `boss-ko`
4. `buzzer-deny`
5. `coin-cascade`
6. `combo-ping`
7. `cyber-glitch`
8. `defeat-buzz`
9. `defeat-down`
10. `dramatic-sting`
11. `fanfare`
12. `glitch`
13. `heartbeat`
14. `katana-slash`
15. `ko-hit`
16. `laser-blast`
17. `level-up`
18. `magic-sparkle`
19. `pixel-jump`
20. `power-up`
21. `record-scratch`
22. `retro-game-over`
23. `sad-trombone`
24. `speed-whoosh`
25. `sub-drop`
26. `thunder`
27. `victory-chime`
28. `victory-rise`
29. `zen-gong`

---

## 3. Voice Personas (25 Personas & Line Counts)

All 25 personas registered in `voices/index.json`:

| Persona ID | Name | Total Lines | Categories Breakdown |
|---|---|---|---|
| `deep-commander` | Deep Commander | 19 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, combo_20: 1, level_up: 1, rank_up: 1, rejected: 3, rejected_time_limit: 1, rejected_compile_error: 1, mercy: 1 |
| `calm-announcer` | Calm Announcer | 16 | accepted: 3, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 3, rejected_time_limit: 1, mercy: 1 |
| `cute-jp-girl` | Cute Japanese Girl | 17 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, combo_20: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_time_limit: 1, mercy: 1 |
| `stoic-jp-male` | Stoic Japanese Hero | 15 | accepted: 3, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, mercy: 1 |
| `senpai-jp-female` | Calm Senpai | 15 | accepted: 3, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_time_limit: 1, mercy: 1 |
| `sports-commentator` | Sports Commentator | 17 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, combo_20: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_time_limit: 1, mercy: 1 |
| `robot-ai` | Robot AI | 15 | accepted: 3, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_runtime_error: 1, mercy: 1 |
| `villain` | Smooth Villain | 17 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, combo_20: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, mercy: 1 |
| `epic-narrator` | Epic Narrator | 16 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_time_limit: 1, mercy: 1 |
| `grandma` | Cheerful Grandma | 14 | accepted: 3, accepted_first_try: 2, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, mercy: 1 |
| `hindi-hype` | Hindi Hype | 17 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, combo_20: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_time_limit: 1, mercy: 1 |
| `smooth-operator` | Smooth Operator | 16 | accepted: 3, accepted_first_try: 2, accepted_hard: 2, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 3, rejected_time_limit: 1, mercy: 1 |
| `korean-idol` | Korean Idol Girl | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `telenovela-narrator` | Telenovela Narrator | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `french-critic` | French Critic | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `kannada-hype` | Kannada Hype | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `tamil-hype` | Tamil Hype | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `hindi-calm-female` | Hindi Calm Guide | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `tsundere-jp-girl` | Japanese Tsundere Girl | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `energetic-jp-boy` | Japanese Energetic Boy | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `drill-sergeant` | Drill Sergeant | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `wise-wizard` | Wise Old Wizard | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `pirate-captain` | Pirate Captain | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `game-show-host` | Game Show Host | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |
| `news-anchor` | Evening News Anchor | 14 | accepted: 3, accepted_first_try: 1, accepted_hard: 1, combo_5: 1, combo_10: 1, level_up: 1, rank_up: 1, rejected: 2, rejected_wrong_answer: 1, rejected_time_limit: 1, mercy: 1 |

---

## 4. Custom Studio Features

The Custom Studio provides comprehensive theme and voice persona authoring:

1. **Custom Strip Editor**: Fixed 200px height manga strip layout for Accepted and Rejected sides.
2. **Background Controls**: Linear gradient with angle slider and 2 to 4 color stops, or solid color mode.
3. **Typography & Text**: Main text and subtitle template with quick token interpolation (`{runtimePercentile}`, `{problem}`, `{difficulty}`, `{runtime}`, etc.).
4. **Font Selection**: Five font families (`impact`, `brush`, `serif`, `mono`, `clean`).
5. **Visual Accents & Effects**: Accent color for stripes/shadows, overlay screen tint with opacity slider, speed lines toggle.
6. **Cut-out Artwork Upload**: Drag-and-drop or file browse (PNG, JPG, WebP, SVG max 2 MB) with auto-resizing to <= 1024px and SVG script sanitization.
7. **Sound Pool Management**: Multi-sound pool supporting built-in synthesizers, voice line strings (`tts:...`), and custom library assets with non-repeating random selection.
8. **Audio Trimming & Auto-Normalization**: Visual waveform on `<canvas>`, start/end position sliders, peak loudness calculation, and auto-normalize gain button.
9. **Microphone Recording**: Click-to-record sound tool with countdown timer (max 6s) and local IndexedDB persistence.
10. **Custom Audio Library**: Local storage in IndexedDB (`idb:<id>`) with rename and deletion orphan tracking.
11. **Theme Package Import / Export**:
    - Single theme export to `.lcfx.json` with optional base64 media embedding.
    - Multi-theme bundle export to `.lcfx-pack.json`.
    - Drag-and-drop and file import with collision detection (`replace` vs `keep-both`) and strict schema/malicious input validation.
12. **Voice Studio Tab (Persona Builder)**:
    - Persona metadata: name, description, gender (`female`, `male`, `neutral`), language (BCP-47), style, and tags.
    - TTS tuning: pitch slider (0.5 to 2.0), rate slider (0.5 to 2.0), live "Hear Voice" test button.
    - Category Lines Builder: lines across 14 categories with fallback badges.
    - Per-line inputs: TTS text, audio file upload (max 3 MB, auto-trimmed to 6s, stored in IndexedDB), or live microphone recording (max 6s).
    - Voice persona export to `.lcfx-voice.json` and import with collision handling.

---

## 5. Settings Keys & Storage Keys

### `DEFAULT_SETTINGS` Keys (28 keys in `src/shared/storage.js`):
1. `enabled`
2. `muted`
3. `volume`
4. `reducedMotion`
5. `durationScale`
6. `showBanners` *(Gamification: to be removed)*
7. `themeMode`
8. `acceptedThemeId`
9. `rejectedThemeId`
10. `verdictThemes`
11. `verdictSounds`
12. `voiceEnabled`
13. `voiceMode`
14. `voiceIds`
15. `voiceLayering`
16. `voiceVolume`
17. `voiceLocalOnly`
18. `personaTuning`
19. `voiceOverrides`
20. `customThemes`
21. `customPersonas`
22. `customSounds`
23. `showHud` *(Gamification: to be removed)*
24. `hudPosition` *(Gamification: to be removed)*
25. `hideProblemName`
26. `syncProgress` *(Gamification: to be removed)*
27. `safeMode`
28. `hasSeenAccessibilityNotice`

### Other Local Storage Keys:
- `state`: Saved game engine progress (XP, level, streak, bestStreak, solved slugs, counters, achievements) *(Gamification: to be removed)*.
- `stateBackup`: 10-minute emergency rollback backup *(Gamification: to be removed)*.

---

## 6. Options Page Sections (8 Sections in `src/options/options.html`)

1. `general`: General extension settings (enable, volume, animation length, safe mode, sync, HUD).
2. `simulator`: "Test it" animation preview panel.
3. `themes`: Theme gallery, search, tag filters, random mode.
4. `verdictOverrides`: Per-verdict theme and sound overrides.
5. `voices`: Voice settings, overrides, category tester, voice gallery, TTS tuning.
6. `sounds`: Synthesized sound effect gallery.
7. `studio`: Custom Strip Studio and Voice Studio tabs.
8. `progress`: "Stats & Progression" section with metric cards, difficulty chart, achievements grid, backup/restore buttons *(Gamification: to be removed)*.
