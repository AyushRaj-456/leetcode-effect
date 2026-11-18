import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  migrateSettings,
  setCalmAnimations,
  setUnifiedTheme,
} from '../src/shared/storage.js';

test('migrateSettings handles null or missing input with defaults', () => {
  const result = migrateSettings(null);
  assert.equal(result.calmAnimations, false);
  assert.equal(result.screenShake, true);
  assert.equal(result.safeMode, false);
  assert.equal(result.reducedMotion, false);
  assert.equal(result.separateWinLossThemes, false);
  assert.equal(result.acceptedThemeId, 'anime-studio');
  assert.equal(result.rejectedThemeId, 'anime-studio');
  assert.deepEqual(result.voiceIds, ['british-female-natural']);
});

test('Calmer animations merges safeMode, reducedMotion, and screenShake', () => {
  // Direct calmAnimations: true
  const calm = setCalmAnimations(DEFAULT_SETTINGS, true);
  assert.equal(calm.calmAnimations, true);
  assert.equal(calm.safeMode, true);
  assert.equal(calm.reducedMotion, true);
  assert.equal(calm.screenShake, false);

  // Direct calmAnimations: false
  const active = setCalmAnimations(calm, false);
  assert.equal(active.calmAnimations, false);
  assert.equal(active.safeMode, false);
  assert.equal(active.reducedMotion, false);
  assert.equal(active.screenShake, true);
});

test('Old saved settings with safeMode or disabled shake migrate to calmAnimations: true', () => {
  // Legacy safeMode true
  const migrated1 = migrateSettings({ safeMode: true });
  assert.equal(migrated1.calmAnimations, true);
  assert.equal(migrated1.safeMode, true);
  assert.equal(migrated1.screenShake, false);

  // Legacy reducedMotion true
  const migrated2 = migrateSettings({ reducedMotion: true });
  assert.equal(migrated2.calmAnimations, true);
  assert.equal(migrated2.safeMode, true);
  assert.equal(migrated2.screenShake, false);

  // Legacy screenShake false
  const migrated3 = migrateSettings({ screenShake: false });
  assert.equal(migrated3.calmAnimations, true);
  assert.equal(migrated3.safeMode, true);
  assert.equal(migrated3.reducedMotion, true);
  assert.equal(migrated3.screenShake, false);

  // Legacy standard settings (screenShake true, safeMode false)
  const migrated4 = migrateSettings({ screenShake: true, safeMode: false, reducedMotion: false });
  assert.equal(migrated4.calmAnimations, false);
  assert.equal(migrated4.safeMode, false);
  assert.equal(migrated4.reducedMotion, false);
  assert.equal(migrated4.screenShake, true);
});

test('Old voiceMode "fixed" with multiple voices migrates to single voice', () => {
  const old = {
    voiceMode: 'fixed',
    voiceIds: ['deep-commander', 'glitch-demon', 'cyber-idol'],
  };
  const migrated = migrateSettings(old);
  assert.deepEqual(migrated.voiceIds, ['deep-commander']);
});

test('Voice IDs array is always valid and preserved when multiple voices selected in random mode', () => {
  const old = {
    voiceMode: 'random',
    voiceIds: ['deep-commander', 'glitch-demon'],
  };
  const migrated = migrateSettings(old);
  assert.deepEqual(migrated.voiceIds, ['deep-commander', 'glitch-demon']);
});

test('Separate win/loss themes detection during migration', () => {
  // User had different themes
  const diffThemes = {
    acceptedThemeId: 'anime-studio',
    rejectedThemeId: 'blood-moon',
  };
  const m1 = migrateSettings(diffThemes);
  assert.equal(m1.separateWinLossThemes, true);

  // User had same theme
  const sameTheme = {
    acceptedThemeId: 'blood-moon',
    rejectedThemeId: 'blood-moon',
  };
  const m2 = migrateSettings(sameTheme);
  assert.equal(m2.separateWinLossThemes, false);
});

test('setUnifiedTheme sets both win and loss themes or separate depending on setting', () => {
  // Single unified theme mode (default)
  const s1 = { ...DEFAULT_SETTINGS, separateWinLossThemes: false };
  const updated1 = setUnifiedTheme(s1, 'retro-arcade');
  assert.equal(updated1.acceptedThemeId, 'retro-arcade');
  assert.equal(updated1.rejectedThemeId, 'retro-arcade');

  // Dual theme mode enabled in Advanced
  const s2 = { ...DEFAULT_SETTINGS, separateWinLossThemes: true, rejectedThemeId: 'record-scratch-comedy' };
  const updated2 = setUnifiedTheme(s2, 'blood-moon');
  assert.equal(updated2.acceptedThemeId, 'blood-moon');
  assert.equal(updated2.rejectedThemeId, 'record-scratch-comedy');
});

test('Deleted personas are pruned from voiceIds, overrides, tuning, and tester; falls back to British Woman if empty', () => {
  const oldSettings = {
    voiceIds: ['grandma', 'sultry-male-deep', 'sultry-female-us'],
    voiceOverrides: {
      accepted: 'sultry-female-us',
      rejected: 'deep-commander',
      wrong_answer: 'grandma',
    },
    personaTuning: {
      grandma: { pitch: 1.2, rate: 0.9 },
      'sultry-male-deep': { pitch: 0.8, rate: 1.0 },
      'deep-commander': { pitch: 1.0, rate: 1.0 },
    },
    testerPersona: 'sultry-male-deep',
  };

  const migrated = migrateSettings(oldSettings);

  // If nothing valid remains, fallback to British Woman
  assert.deepEqual(migrated.voiceIds, ['british-female-natural']);
  assert.equal(migrated.voiceOverrides.accepted, null);
  assert.equal(migrated.voiceOverrides.rejected, 'deep-commander');
  assert.equal(migrated.voiceOverrides.wrong_answer, null);
  assert.equal(migrated.personaTuning.grandma, undefined);
  assert.equal(migrated.personaTuning['sultry-male-deep'], undefined);
  assert.deepEqual(migrated.personaTuning['deep-commander'], { pitch: 1.0, rate: 1.0 });
  assert.equal(migrated.testerPersona, '__active__');

  // If another valid persona was also selected, it is preserved
  const partiallyDeleted = {
    voiceIds: ['grandma', 'deep-commander'],
  };
  const m2 = migrateSettings(partiallyDeleted);
  assert.deepEqual(m2.voiceIds, ['deep-commander']);
});
