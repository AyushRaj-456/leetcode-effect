# Theme Sound Design & Motion Audit

This document records the sound design, ambience beds, and motion layers across all 60 themes in the LeetCode Effects extension (Manifest V3), including the 39 upgraded legacy themes, the 16 new cinematic scene themes, and the 5 original neon-city themes.

## 1. Upgraded Legacy Themes (39 Presets)

Every legacy theme has been upgraded with a distinct signature win sound, loss sound, ambient bed tail for the hold phase, and lightweight motion layers (particles and light sweeps) while preserving original colors, typography, and visual identity.

| Theme ID | Display Name | New Win Sound | New Loss Sound | Ambience Bed | Added Motion Layer |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `anime-studio` | Anime Studio | `builtin:katana-slash` | `builtin:dramatic-sting` | Rain | Sparks |
| `antique-quill` | Antique Quill | `builtin:vinyl-warm-spin` | `builtin:haunted-creak-drone` | Mountain | Dust motes |
| `bit-champion` | 8-Bit Champion | `builtin:chiptune-arpeggio` | `builtin:retro-game-over` | City | Confetti |
| `blood-moon` | Blood Moon | `builtin:weather-thunder` | `builtin:heartbeat` | Wind | Embers |
| `boss-fight` | Boss Fight | `builtin:boss-ko` | `builtin:dramatic-sting` | Volcano | Embers |
| `cricket-fever` | Cricket Fever | `builtin:stadium-crowd-cheer` | `builtin:buzzer-deny` | City | Confetti |
| `cyber-neon` | Cyber Neon | `builtin:cyber-synth-sweep` | `builtin:cyber-glitch` | City | Code rain |
| `deep-space` | Deep Space | `builtin:space-hyperspace` | `builtin:space-warp-hum` | Space | Star streaks |
| `dragon-slayer` | Dragon Slayer | `builtin:fantasy-choir-chime` | `builtin:dramatic-sting` | Volcano | Embers |
| `edo-scroll` | Edo Scroll | `builtin:samurai-blade-ring` | `builtin:zen-bell-wind` | Mountain | Sakura petals |
| `el-clasico` | El Clásico | `builtin:stadium-crowd-cheer` | `builtin:buzzer-deny` | City | Confetti |
| `halloween-spooky` | Spooky Jack | `builtin:weather-thunder` | `builtin:haunted-creak-drone` | Wind | Embers |
| `haunted-crypt` | Haunted Crypt | `builtin:haunted-creak-drone` | `builtin:dramatic-sting` | Wind | Dust motes |
| `hex-dump` | Hex Dump | `builtin:hacker-data-burst` | `builtin:glitch` | Space | Code rain |
| `legendary-loot` | Legendary Loot | `builtin:fantasy-choir-chime` | `builtin:dramatic-sting` | Mountain | Sparks |
| `matrix-green` | Matrix Terminal | `builtin:hacker-data-burst` | `builtin:cyber-glitch` | Space | Code rain |
| `midnight-curse` | Midnight Curse | `builtin:weather-thunder` | `builtin:heartbeat` | Wind | Embers |
| `minimal-clean` | Minimal Clean | `builtin:victory-chime` | `builtin:defeat-buzz` | Mountain | Dust motes |
| `monochrome-swiss` | Monochrome Swiss | `builtin:combo-ping` | `builtin:buzzer-deny` | Mountain | Dust motes |
| `monsoon-rain` | Monsoon Rain | `builtin:monsoon-thunder-shower` | `builtin:weather-rain` | Rain | Rain streaks |
| `neon-tokyo` | Neon Tokyo | `builtin:cyber-synth-sweep` | `builtin:cyber-glitch` | City | Code rain |
| `nordic-frost` | Nordic Frost | `builtin:magic-sparkle` | `builtin:weather-blizzard` | Blizzard | Snow |
| `party-horn` | Party Horn | `builtin:airhorn-burst` | `builtin:sad-trombone` | City | Confetti |
| `pixel-dungeon` | Pixel Dungeon | `builtin:chiptune-arpeggio` | `builtin:retro-game-over` | City | Sparks |
| `quantum-core` | Quantum Core | `builtin:laser-blast` | `builtin:sub-drop` | Space | Sparks |
| `record-scratch-comedy` | Record Scratch | `builtin:vinyl-warm-spin` | `builtin:record-scratch` | City | Dust motes |
| `retro-arcade` | Retro Arcade | `builtin:coin-cascade` | `builtin:retro-game-over` | City | Confetti |
| `root-shell` | Root Shell | `builtin:hacker-data-burst` | `builtin:buzzer-deny` | Space | Code rain |
| `sakura-breeze` | Sakura Breeze | `builtin:zen-bell-wind` | `builtin:zen-gong` | Mountain | Sakura petals |
| `samurai-edge` | Samurai Edge | `builtin:samurai-blade-ring` | `builtin:dramatic-sting` | Mountain | Sparks |
| `shonen-spark` | Shonen Spark | `builtin:power-up` | `builtin:defeat-buzz` | Wind | Sparks |
| `speedrunner-doge` | Speedrunner Doge | `builtin:airhorn-burst` | `builtin:sad-trombone` | City | Confetti |
| `spring-festival` | Spring Festival | `builtin:fanfare` | `builtin:sad-trombone` | Mountain | Confetti |
| `stadium-glory` | Stadium Glory | `builtin:stadium-crowd-cheer` | `builtin:buzzer-deny` | City | Confetti |
| `synthwave-80s` | Synthwave 80s | `builtin:city-neon-sunset` | `builtin:cyber-glitch` | City | Code rain |
| `vintage-paper` | Vintage Paper | `builtin:vinyl-warm-spin` | `builtin:defeat-down` | Mountain | Dust motes |
| `warp-speed` | Warp Speed | `builtin:space-hyperspace` | `builtin:space-warp-hum` | Space | Star streaks |
| `winter-blizzard` | Winter Blizzard | `builtin:weather-blizzard` | `builtin:weather-wind-howl` | Blizzard | Snow |
| `zen-garden` | Zen Garden | `builtin:zen-bell-wind` | `builtin:zen-gong` | Mountain | Dust motes |

## 2. New Cinematic Scene Themes (16 Presets)

Cinematic scene themes render procedural SVG layers, Canvas 2D particle systems, and continuous hold ambience behind the strip.

| Theme ID | Name | Engine | Win Sound | Loss Sound | Ambience | Tags |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `rocket-launch` | Rocket Launch (Flagship) | `rocket` | `space-rocket-rumble` | `space-thruster` | Low rumble | Space, Flagship |
| `thunderstorm` | Thunderstorm (Flagship) | `thunderstorm` | `weather-thunder` | `weather-rain` | Rain & wind | Weather, Nature, Flagship |
| `tornado-vortex` | Tornado | `tornado` | `weather-wind-howl` | `weather-tornado` | Vortex wind | Weather, Nature |
| `volcanic-eruption` | Volcanic Eruption | `volcanic-eruption` | `impact-volcano` | `impact-volcano` | Lava rumble | Nature, Impacts |
| `earthquake-fault` | Earthquake | `earthquake` | `impact-earthquake` | `impact-earthquake` | Ground tremor | Nature, Impacts |
| `tsunami-wave` | Tsunami | `tsunami` | `impact-tsunami` | `impact-tsunami` | Water surge | Weather, Nature |
| `winter-blizzard-scene` | Blizzard | `blizzard` | `weather-blizzard` | `weather-wind-howl` | Freezing wind | Weather, Nature |
| `meteor-shower` | Meteor Shower | `meteor-shower` | `impact-meteor` | `space-thruster` | Space drift | Space, Nature |
| `sandstorm-dunes` | Sandstorm | `sandstorm` | `weather-sandstorm` | `weather-sandstorm` | Hissing sand | Weather, Nature |
| `aurora-borealis` | Aurora Night | `aurora-night` | `ambience-aurora` | `ambience-mountain-breeze` | Shimmer pad | Nature, Space, Zen |
| `lunar-landing` | Lunar Landing | `lunar-landing` | `space-lunar-silence` | `space-warp-hum` | Vacuum hum | Space, Zen |
| `orbital-sunrise` | Orbital Sunrise | `orbital-sunrise` | `space-orbital-sunrise` | `space-warp-hum` | Orbital drone | Space, Nature |
| `ocean-sunset-scene` | Ocean Sunset | `ocean-sunset` | `ambience-ocean-waves` | `ambience-ocean-waves` | Surf waves | Nature, Zen |
| `mountain-sunrise` | Mountain Sunrise | `mountain-sunrise` | `ambience-mountain-breeze` | `ambience-mountain-breeze` | Mountain wind | Nature, Zen |
| `hyperspace-jump` | Hyperspace Jump | `hyperspace-jump` | `space-hyperspace` | `space-warp-hum` | Sublight hum | Space, Sci-Fi |
| `deep-sea-trench` | Deep Sea | `deep-sea` | `ambience-deep-sea` | `ambience-deep-sea` | Abyssal pulse | Nature, Zen |

## 3. Original Neon-City Themes (5 Presets)

100% original synthwave sound design and coastal dusk aesthetics complying strictly with legal guardrails (zero trademarked logos, no weapons, no character likenesses).

| Theme ID | Name | Engine | Win Sound | Loss Sound | On-Strip Win | On-Strip Loss |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `neon-coast-sunset` | Neon Coast Sunset | `neon-coast-sunset` | `city-neon-sunset` | `city-wet-asphalt` | SMOOTH RUN | LOST THE TRAIL |
| `palm-street-night` | Palm Street Night | `palm-street-night` | `city-wet-asphalt` | `buzzer-deny` | JOB DONE | ROADBLOCK |
| `getaway-drive` | Getaway Drive | `getaway-drive` | `city-getaway-rev` | `city-wet-asphalt` | CLEAN GETAWAY | TRY AGAIN |
| `beachfront-cruise` | Beachfront Cruise | `beachfront-cruise` | `city-beachfront-cruise` | `city-beachfront-cruise` | COAST CLEAR | TAKE A DETOUR |
| `skyline-searchlights` | Skyline Searchlights | `skyline-searchlights` | `city-skyline-searchlight` | `city-skyline-searchlight` | IN THE CLEAR | SPOTTED |

## 4. Replaced Catchphrases in Existing Themes

To ensure strict compliance with legal guardrails, the following old themes were audited and their copied catchphrases replaced with original wording:

1. `boss-fight.json`:
   - Previous loss text: `"YOU DIED"`
   - New original wording: `"FALLEN IN BATTLE"`
2. `retro-arcade.json`:
   - Previous loss text: `"GAME OVER"`
   - New original wording: `"OUT OF CREDITS"`
