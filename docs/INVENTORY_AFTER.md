# Inventory After Gamification Removal

Recorded on: 2026-11-17
Extension: LeetCode Effects (Manifest V3)

This document records the verified inventory of all themes, sounds, voice personas, Studio features, settings keys, and options page sections following the complete removal of gamification, progress, and stats.

---

## 1. Themes (39 Total - All 100% Unlocked)

All 39 themes registered in `themes/index.json` are free and unlocked from the start:

1. `anime-studio`
2. `antique-quill`
3. `bit-champion`
4. `blood-moon` (unlock removed; unlocked from start)
5. `boss-fight` (unlock removed; unlocked from start)
6. `cricket-fever`
7. `cyber-neon`
8. `deep-space`
9. `dragon-slayer` (unlock removed; unlocked from start)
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
26. `record-scratch-comedy` (unlock removed; unlocked from start)
27. `retro-arcade`
28. `root-shell` (unlock removed; unlocked from start)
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

*Diff vs Before: 0 themes deleted. Exactly 5 preset themes had their `"unlock"` condition removed so all 39 presets are unlocked immediately.*

---

## 2. Sounds (29 Built-in Sound IDs Preserved)

All 29 WebAudio synthesized sound effects in `src/content/audio.js` are preserved:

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

*Diff vs Before: 0 sounds deleted. Sounds named "Level Up" and "Combo Ping" are kept as audio assets.*

---

## 3. Voice Personas (34 Total Personas & Line Counts)

All 34 voice personas registered in `voices/index.json`:

### Featured Sultry & Warm Personas (Highlighted with Red Border & New Badge)
| Persona ID | Name | Total Lines | Categories Breakdown |
|---|---|---|---|
| `sultry-male-deep` | Sultry Deep Male | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-female-us` | Sultry Velvet Female | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-female-uk` | Sultry British Elegance | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-female-japan` | Sultry Japanese Siren | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-female-korea` | Sultry Korean Grace | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-woman-30s` | Confident Playful 30s | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `sultry-elder-diva` | Classic Cinema Diva | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `warm-mommy` | Warm Supportive Guide | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |
| `warm-mommy-japan` | Warm Japanese Motherly Guide | 23 | accepted: 4, accepted_first_try: 2, accepted_hard: 2, rejected: 3, rejected_wrong_answer: 2, rejected_time_limit: 2, rejected_memory_limit: 2, rejected_runtime_error: 2, rejected_compile_error: 2, mercy: 2 |

### Classic & Character Personas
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

*Diff vs Before: 0 persona files deleted, 0 lines deleted. Lines for non-triggering categories (`combo_5`, `combo_10`, `combo_20`, `level_up`, `rank_up`) remain safely preserved as inert data.*

---

## 4. Custom Studio Features (All Preserved)

All Custom Studio functionality remains intact:

1. **Custom Strip Editor**: 200px manga strip layout for Accepted and Rejected sides.
2. **Background Controls**: Linear gradient with angle slider and color stops, or solid color.
3. **Typography & Text**: Main text and subtitle template with tokens (`{problem}`, `{difficulty}`, `{runtime}`, `{runtimePercentile}`, `{memoryPercentile}`).
4. **Font Selection**: Five font families (`impact`, `brush`, `serif`, `mono`, `clean`).
5. **Visual Accents & Effects**: Accent color, screen tint with opacity, speed lines toggle.
6. **Cut-out Artwork Upload**: File upload & drag-drop (PNG, JPG, WebP, SVG max 2 MB) with auto-resizing <= 1024px and safe sanitization.
7. **Sound Pool Management**: Multi-sound pool mixing built-in synths, TTS, and custom audio assets.
8. **Audio Trimming & Auto-Normalization**: Canvas waveform, start/end sliders, peak loudness, and auto-gain normalize.
9. **Microphone Recording**: 6-second recording tool saved to IndexedDB.
10. **Custom Audio Library**: Local storage in IndexedDB (`idb:<id>`).
11. **Theme Package Import / Export**:
    - Single theme `.lcfx.json` export with optional media embedding.
    - Multi-theme `.lcfx-pack.json` bundle export.
    - Safe drag-drop/file import with collision handling (`replace` vs `keep-both`).
12. **Voice Studio Tab (Persona Builder)**:
    - Persona metadata: name, description, gender, language (BCP-47), style, tags.
    - TTS tuning: pitch and rate sliders with live "Hear Voice" preview.
    - Category Lines Builder: lines across categories with fallback status.
    - Per-line inputs: TTS text, audio upload (<= 3 MB / 6s), or live mic recording (<= 6s).
    - Voice persona `.lcfx-voice.json` export and import.

*Diff vs Before: 0 Studio features removed.*

---

## 5. Settings Keys & Storage Keys (Cleaned)

### `DEFAULT_SETTINGS` Keys (24 keys):
1. `enabled`
2. `muted`
3. `volume`
4. `reducedMotion`
5. `durationScale`
6. `themeMode`
7. `acceptedThemeId`
8. `rejectedThemeId`
9. `verdictThemes`
10. `verdictSounds`
11. `voiceEnabled`
12. `voiceMode`
13. `voiceIds`
14. `voiceLayering`
15. `voiceVolume`
16. `voiceLocalOnly`
17. `personaTuning`
18. `voiceOverrides`
19. `customThemes`
20. `customPersonas`
21. `customSounds`
22. `hideProblemName`
23. `safeMode`
24. `hasSeenAccessibilityNotice`

*Removed Keys: `showBanners`, `showHud`, `hudPosition`, `syncProgress`.*

### Local Storage Cleaned:
- `state`: Completely removed.
- `stateBackup`: Completely removed.
- `compactSync`: Completely removed.
- `lastWin`: Retained for 1-click share card generation (`problem`, `difficulty`, `runtime`, `memoryPercentile`, `timestamp`).

---

## 6. Options Page Sections (7 Sections + Sticky Top Nav)

### Navigation Bar:
Sticky top `<nav class="settings-nav">` with links:
- General (`#general`)
- Simulator (`#simulator`)
- Themes (`#themes`)
- Verdict Overrides (`#verdictOverrides`)
- Voices (`#voices`)
- Sounds (`#sounds`)
- Studio (`#studio`)

### Sections:
1. `#general`: Extension enable, master volume, animation speed, Safe mode, reduced-motion.
2. `#simulator`: Live "Test it" animation playground with side and verdict controls.
3. `#themes`: Theme gallery with search, tag filters, random mode.
4. `#verdictOverrides`: Per-verdict theme and sound custom mappings.
5. `#voices`: Voice persona toggles, voice volume, category tester, voice library, TTS tuning.
6. `#sounds`: Synthesized sound effect catalog with play previews.
7. `#studio`: Custom Strip Studio and Voice Studio tabs.

*Diff vs Before: `#progress` section completely removed. Sticky top navigation bar added with clean system typography and smooth anchor jumping.*
