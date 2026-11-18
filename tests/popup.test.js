import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('DEFAULT_SETTINGS contains pure effects settings without gamification', () => {
  assert.equal(DEFAULT_SETTINGS.enabled, true);
  assert.equal(DEFAULT_SETTINGS.muted, false);
  assert.equal(DEFAULT_SETTINGS.volume, 0.8);
  assert.equal(DEFAULT_SETTINGS.voiceEnabled, true);
  assert.equal(DEFAULT_SETTINGS.themeMode, 'random');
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

test('Popup HTML contains only essential controls and no clutter', () => {
  const htmlPath = resolve('src/popup/popup.html');
  const html = readFileSync(htmlPath, 'utf8');

  // Kept controls
  assert.ok(html.includes('id="enabled"'), 'Must have master Effects on toggle');
  assert.ok(html.includes('id="muted"'), 'Must have Mute sounds toggle');
  assert.ok(html.includes('id="popupCurrentlyUsing"'), 'Must have Currently using container');
  assert.ok(html.includes('id="btnPlayWin"'), 'Must have Play a win button');
  assert.ok(html.includes('id="btnPlayLoss"'), 'Must have Play a loss button');
  assert.ok(html.includes('id="linkOpenSettings"'), 'Must have Open settings button/link');

  // Removed clutter
  assert.equal(html.includes('id="popupAcceptedTheme"'), false, 'Must not have theme select');
  assert.equal(html.includes('id="popupRejectedTheme"'), false, 'Must not have theme select');
  assert.equal(html.includes('id="btnCustomize"'), false, 'Must not have customize button');
  assert.equal(html.includes('id="btnShareLastWin"'), false, 'Must not have share last win button');
});
