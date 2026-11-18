import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('DEFAULT_SETTINGS contains pure effects settings without gamification', () => {
  assert.equal(DEFAULT_SETTINGS.enabled, true);
  assert.equal(DEFAULT_SETTINGS.muted, false);
  assert.equal(DEFAULT_SETTINGS.volume, 0.8);
  assert.equal(DEFAULT_SETTINGS.voiceEnabled, true);
  assert.equal(DEFAULT_SETTINGS.themeMode, 'fixed');
  assert.equal(DEFAULT_SETTINGS.hideProblemName, false);
  assert.equal(DEFAULT_SETTINGS.safeMode, false);
  assert.equal(DEFAULT_SETTINGS.reducedMotion, false);

  // Gamification & progress keys must NOT exist in DEFAULT_SETTINGS
  assert.equal('showHud' in DEFAULT_SETTINGS, false);
  assert.equal('hudPosition' in DEFAULT_SETTINGS, false);
  assert.equal('showBanners' in DEFAULT_SETTINGS, false);
  assert.equal('syncProgress' in DEFAULT_SETTINGS, false);
  assert.equal('xp' in DEFAULT_SETTINGS, false);
  assert.equal('level' in DEFAULT_SETTINGS, false);
  assert.equal('streak' in DEFAULT_SETTINGS, false);
});
