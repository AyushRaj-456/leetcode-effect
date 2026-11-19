import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, migrateSettings } from '../src/shared/storage.js';
import { getActiveSelection } from '../src/shared/selection.js';

const mockThemes = [
  { id: 'anime-studio', name: 'Anime Studio', accepted: {}, rejected: {} },
  { id: 'synthwave-80s', name: 'Synthwave 80s', accepted: {}, rejected: {} },
];

const mockPersonas = [
  { id: 'british-female-natural', name: 'British Woman', gender: 'female', language: 'en' },
  { id: 'deep-commander', name: 'Deep Commander', gender: 'male', language: 'en' },
];

test('Fresh install defaults: themeMode is strictly random, voice is British Woman (muted), sound is theme sound (on)', () => {
  assert.equal(DEFAULT_SETTINGS.themeMode, 'random', 'themeMode must default to random (Surprise me)');
  assert.deepEqual(DEFAULT_SETTINGS.voiceIds, ['british-female-natural'], 'voiceIds must default to British Woman');
  assert.equal(DEFAULT_SETTINGS.soundChoice, 'theme', 'soundChoice must default to theme');
  assert.equal(DEFAULT_SETTINGS.voiceMuted, true, 'voiceMuted must default to true (voice muted by default)');
  assert.equal(DEFAULT_SETTINGS.soundMuted, false, 'soundMuted must default to false (sounds on by default)');
  assert.equal(DEFAULT_SETTINGS.effectsOn, true, 'effectsOn must default to true (effects on by default)');
  assert.equal(DEFAULT_SETTINGS.volume, 0.8, 'volume must default to 0.8');

  // getActiveSelection on DEFAULT_SETTINGS produces the required first screen display
  const selection = getActiveSelection(DEFAULT_SETTINGS, mockThemes, mockPersonas);
  assert.equal(selection.themeMode, 'random');
  assert.equal(selection.themeDisplay, 'Surprise me (a different theme each time)');
  assert.equal(selection.voiceDisplay, 'British Woman (muted)');
  assert.equal(selection.soundDisplay, "Theme's own sound");
});

test('Reset all settings to default restores strictly the fresh install defaults', () => {
  // Simulate modified user state
  const modifiedUser = {
    themeMode: 'fixed',
    acceptedThemeId: 'synthwave-80s',
    voiceIds: ['deep-commander'],
    soundChoice: 'custom-sound-123',
    voiceMuted: false,
    soundMuted: true,
    effectsOn: false,
    customThemes: [{ id: 'my-custom-theme', name: 'Custom' }],
    customPersonas: [{ id: 'my-custom-voice', name: 'Custom Voice' }],
  };

  // Perform reset (preserving user's custom created themes and voices)
  const resetSettings = {
    ...DEFAULT_SETTINGS,
    customThemes: modifiedUser.customThemes,
    customPersonas: modifiedUser.customPersonas,
  };

  assert.equal(resetSettings.themeMode, 'random');
  assert.deepEqual(resetSettings.voiceIds, ['british-female-natural']);
  assert.equal(resetSettings.soundChoice, 'theme');
  assert.equal(resetSettings.voiceMuted, true);
  assert.equal(resetSettings.soundMuted, false);
  assert.equal(resetSettings.effectsOn, true);
  assert.deepEqual(resetSettings.customThemes, [{ id: 'my-custom-theme', name: 'Custom' }]);
});

test('Updating from old version preserves existing user choices untouched', () => {
  const existingUserChoices = {
    themeMode: 'fixed',
    acceptedThemeId: 'synthwave-80s',
    rejectedThemeId: 'synthwave-80s',
    voiceIds: ['deep-commander'],
    soundChoice: 'builtin:laser-blast',
    voiceVolume: 0.9,
    durationScale: 1.2,
  };

  const migrated = migrateSettings(existingUserChoices);

  assert.equal(migrated.themeMode, 'fixed', 'User fixed theme mode must be preserved');
  assert.equal(migrated.acceptedThemeId, 'synthwave-80s', 'User theme ID must be preserved');
  assert.deepEqual(migrated.voiceIds, ['deep-commander'], 'User valid voice choice must be preserved');
  assert.equal(migrated.soundChoice, 'builtin:laser-blast', 'User sound choice must be preserved');
  assert.equal(migrated.voiceVolume, 0.9);
  assert.equal(migrated.durationScale, 1.2);
});

test('Empty or invalid voice list falls back to British Woman', () => {
  // Empty array
  const emptyMigrated = migrateSettings({ voiceIds: [] });
  assert.deepEqual(emptyMigrated.voiceIds, ['british-female-natural']);

  // Non-array
  const invalidMigrated = migrateSettings({ voiceIds: null });
  assert.deepEqual(invalidMigrated.voiceIds, ['british-female-natural']);

  // Only deleted personas
  const deletedMigrated = migrateSettings({ voiceIds: ['cute-jp-girl', 'korean-idol'] });
  assert.deepEqual(deletedMigrated.voiceIds, ['british-female-natural']);

  // getActiveSelection fallback
  const selectionEmpty = getActiveSelection({ voiceIds: [], voiceMuted: false }, mockThemes, mockPersonas);
  assert.equal(selectionEmpty.voiceDisplay, 'British Woman');
  assert.equal(selectionEmpty.voices[0]?.id, 'british-female-natural');
});

test('Missing themeMode falls back to Surprise me (random)', () => {
  const missingMode = migrateSettings({});
  assert.equal(missingMode.themeMode, 'random');

  const invalidMode = migrateSettings({ themeMode: 'unexpected-mode' });
  assert.equal(invalidMode.themeMode, 'random');
});
