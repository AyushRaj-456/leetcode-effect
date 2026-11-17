import test from 'node:test';
import assert from 'node:assert/strict';
import { getCelebration } from '../src/themes/celebration.js';
import { isThemeUnlocked } from '../src/themes/loader.js';

const mockStrip = {
  background: { type: 'solid', value: '#111111' },
  accentColor: '#1f4bff',
  text: { main: 'COMPLETED!', sub: 'ACCEPTED', color: '#ffffff', font: 'impact' },
  speedLines: false,
};

test('celebration priority order: rankUp > achievement > levelUp > combo', () => {
  const allEffects = [
    { type: 'combo', count: 15, tier: 'lightning' },
    { type: 'levelUp', level: 10, rank: 'Jonin' },
    { type: 'achievement', id: 'centurion', name: 'CENTURION', xp: 400 },
    { type: 'rankUp', rank: 'Jonin' },
  ];

  // With all 4 present, rankUp wins
  const cRank = getCelebration(mockStrip, allEffects, { level: 10 });
  assert.equal(cRank.dominantType, 'rankUp');
  assert.ok(cRank.celebrationClass.includes('is-rankup'));
  assert.ok(cRank.celebrationClass.includes('is-gold'));
  assert.equal(cRank.strip.text.main, 'RANK UP: JONIN');
  assert.ok(cRank.strip.background.stops.length >= 3);

  // Without rankUp, achievement wins over levelUp and combo
  const noRank = allEffects.filter((e) => e.type !== 'rankUp');
  const cAch = getCelebration(mockStrip, noRank);
  assert.equal(cAch.dominantType, 'achievement');
  assert.ok(cAch.celebrationClass.includes('is-achievement'));
  assert.equal(cAch.strip.text.main, 'CENTURION');

  // Without rankUp and achievement, levelUp wins over combo
  const noRankAch = noRank.filter((e) => e.type !== 'achievement');
  const cLvl = getCelebration(mockStrip, noRankAch);
  assert.equal(cLvl.dominantType, 'levelUp');
  assert.ok(cLvl.celebrationClass.includes('is-levelup'));
  assert.ok(cLvl.celebrationClass.includes('is-gold'));
  assert.equal(cAch.dominantType, 'achievement');

  // With only combo, combo wins
  const onlyCombo = [{ type: 'combo', count: 5, tier: 'fire' }];
  const cCombo = getCelebration(mockStrip, onlyCombo);
  assert.equal(cCombo.dominantType, 'combo');
  assert.equal(cCombo.comboTier, 'fire');
  assert.ok(cCombo.celebrationClass.includes('combo-fire'));
});

test('combo visual escalation changes accent color and speed lines across tiers', () => {
  // Tier 1: x2 subtle
  const c2 = getCelebration(mockStrip, [{ type: 'combo', count: 3 }], { streak: 3 });
  assert.equal(c2.comboTier, 'subtle');
  assert.equal(c2.strip.speedLines, true);
  assert.equal(c2.strip.accentColor, '#1f4bff'); // safe color preserved or sky blue

  // Tier 2: 5 fire
  const c5 = getCelebration(mockStrip, [{ type: 'combo', count: 5 }], { streak: 5 });
  assert.equal(c5.comboTier, 'fire');
  assert.equal(c5.strip.speedLines, true);
  assert.equal(c5.strip.accentColor, '#ff3d00'); // fiery orange-red

  // Tier 3: 10 lightning
  const c10 = getCelebration(mockStrip, [{ type: 'combo', count: 12 }], { streak: 12 });
  assert.equal(c10.comboTier, 'lightning');
  assert.equal(c10.strip.speedLines, true);
  assert.equal(c10.strip.accentColor, '#00e5ff'); // lightning cyan

  // Tier 4: 20 legendary
  const c20 = getCelebration(mockStrip, [{ type: 'combo', count: 25 }], { streak: 25 });
  assert.equal(c20.comboTier, 'legendary');
  assert.equal(c20.strip.speedLines, true);
  assert.equal(c20.strip.accentColor, '#ffd700'); // cosmic gold
});

test('isThemeUnlocked correctly gates locked themes', () => {
  const normalTheme = { id: 'cyber-neon', name: 'Cyber Neon' };
  const lockedTheme = { id: 'boss-fight', name: 'Boss Fight', unlock: 'one_shot_hard' };

  // Free theme is always unlocked even with empty state
  assert.equal(isThemeUnlocked(normalTheme, null), true);
  assert.equal(isThemeUnlocked(normalTheme, {}), true);

  // Locked theme requires unlock
  assert.equal(isThemeUnlocked(lockedTheme, null), false);
  assert.equal(isThemeUnlocked(lockedTheme, { unlocked: { themes: [] }, achievements: [] }), false);

  // Unlocked via unlocked.themes
  assert.equal(isThemeUnlocked(lockedTheme, { unlocked: { themes: ['boss-fight'] }, achievements: [] }), true);

  // Unlocked via achievements
  assert.equal(isThemeUnlocked(lockedTheme, { unlocked: { themes: [] }, achievements: ['one_shot_hard'] }), true);
});
