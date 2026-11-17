# Game rules

## Streak (the only streak)
Consecutive accepted **new** solves. Any failed verdict resets it to 0. Re-solving an already solved problem changes nothing. There is no daily streak and no streak freeze.
Banners: 2+ `COMBO x{n}`, 5+ `UNSTOPPABLE`, 10+ `GODLIKE`, 20+ `LEGENDARY`.

### Combo Escalation Visuals
Consecutive streaks visually escalate the Accepted celebration strip:
- **x2 Subtle (Streak 2–4)**: Subtle electric cyan accent (`#40c4ff`), clean high-speed conic lines (`opacity: 0.65`).
- **5 Fire (Streak 5–9, "UNSTOPPABLE")**: Blazing fiery orange-red accent (`#ff3d00`), dense fire conic rays (`opacity: 0.85`), fiery ember sparks.
- **10 Lightning (Streak 10–19, "GODLIKE")**: Electric lightning cyan/white accent (`#00e5ff`), rapid high-contrast strobe rays (`opacity: 0.95`), intense cyan electric sparks.
- **20 Legendary (Streak 20+, "LEGENDARY")**: Cosmic celestial gold accent (`#ffd700`), iridescent prismatic borders, ultra-dense chromatic rays (`opacity: 1.0`), legendary radiant sparks.

## Celebration Strips & Priority
Special milestones trigger dedicated celebration strip variations instead of standard theme text, evaluated with strict priority:
$$\text{rankUp} > \text{achievement} > \text{levelUp} > \text{combo}$$

1. **Rank Up**: Shimmering metallic gold strip variant with the promoted rank name (e.g. `RANK UP: JONIN`), gold borders, and glowing amber text.
2. **Achievement**: Majestic royal purple-and-gold strip celebrating the unlocked achievement name and XP reward.
3. **Level Up**: Gold strip variant announcing the new level and current rank (e.g. `LEVEL UP! LEVEL 5 REACHED · CHUNIN`).
4. **Combo**: Escalated visual accents and high-speed conic lines matching the current combo tier.

All milestone banners also stack at the bottom of the viewport so every reward is visible simultaneously.

## XP (new solves only)
`xp = base * firstTry * daily * contest * (1 + min(0.5, 0.05 * streakAfter))` plus `+20% base` if runtime percentile >= 90.
Base: Easy 10, Medium 25, Hard 60. First try x1.5. Daily x2. Contest x1.5. Failures give 0 and never subtract.

## Levels
Total XP to reach level n = `round(100 * (n-1)^1.5)`.

## Ranks
- **Genin**: Level 1+
- **Chunin**: Level 5+ (800 XP)
- **Jonin**: Level 10+ (2,700 XP)
- **ANBU**: Level 20+ (8,282 XP)
- **Hokage**: Level 30+ (15,617 XP)

## Achievements & Unlock Gating
Declarative achievements live in `src/engine/achievements.js` (26 total). Conditions evaluate strictly on new accepted solves.
Themes specifying `"unlock": "<achievement_id>"` remain locked in the gallery and picker until earned in `state.unlocked.themes` or `state.achievements`, checked via `isThemeUnlocked(theme, state)`.

## Schema Version Migration
`migrateState(oldState)` safely migrates legacy states (v1 or unversioned) to `schemaVersion: 2` without data loss, ensuring counters, streaks, and unlocks persist across extension updates.

## Mercy
Every 5 failed submissions in a row (`failuresInRow % 5 === 0`), a random encouraging line is displayed from 20 curated lines, never repeating the same line back-to-back.

All tunable numbers live in `src/engine/config.js`.
