import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('DEFAULT_SETTINGS contains pure effects settings without gamification', () => {
  assert.equal(DEFAULT_SETTINGS.effectsOn, true);
  assert.equal(DEFAULT_SETTINGS.soundMuted, false);
  assert.equal(DEFAULT_SETTINGS.voiceMuted, true);
  assert.equal(DEFAULT_SETTINGS.settingsVersion, 2);
  assert.equal(DEFAULT_SETTINGS.volume, 0.8);
  assert.equal(DEFAULT_SETTINGS.themeMode, 'random');
  assert.equal(DEFAULT_SETTINGS.hideProblemName, false);
  assert.equal(DEFAULT_SETTINGS.safeMode, false);
  assert.equal(DEFAULT_SETTINGS.reducedMotion, false);

  // Replaced / merged keys must NOT exist in DEFAULT_SETTINGS
  assert.equal('enabled' in DEFAULT_SETTINGS, false);
  assert.equal('muted' in DEFAULT_SETTINGS, false);
  assert.equal('voiceEnabled' in DEFAULT_SETTINGS, false);

  // Gamification & progress keys must NOT exist in DEFAULT_SETTINGS
  assert.equal('showHud' in DEFAULT_SETTINGS, false);
  assert.equal('hudPosition' in DEFAULT_SETTINGS, false);
  assert.equal('showBanners' in DEFAULT_SETTINGS, false);
  assert.equal('syncProgress' in DEFAULT_SETTINGS, false);
  assert.equal('xp' in DEFAULT_SETTINGS, false);
  assert.equal('level' in DEFAULT_SETTINGS, false);
  assert.equal('streak' in DEFAULT_SETTINGS, false);
});

test('Popup HTML contains only essential controls and exactly three switches in order', () => {
  const htmlPath = resolve('src/popup/popup.html');
  const html = readFileSync(htmlPath, 'utf8');

  // Exact three switches in order
  const idxEffectsOn = html.indexOf('id="effectsOn"');
  const idxSoundMuted = html.indexOf('id="soundMuted"');
  const idxVoiceMuted = html.indexOf('id="voiceMuted"');

  assert.ok(idxEffectsOn !== -1, 'Must have effectsOn switch');
  assert.ok(idxSoundMuted !== -1, 'Must have soundMuted switch');
  assert.ok(idxVoiceMuted !== -1, 'Must have voiceMuted switch');
  assert.ok(idxEffectsOn < idxSoundMuted, 'effectsOn must be before soundMuted');
  assert.ok(idxSoundMuted < idxVoiceMuted, 'soundMuted must be before voiceMuted');

  // Helper lines
  assert.ok(html.includes('Animation, sound and voice'), 'Must have Effects on helper line');
  assert.ok(html.includes('Sound effects only'), 'Must have Mute sounds helper line');
  assert.ok(html.includes('Spoken lines only'), 'Must have Mute voice helper line');

  // Container & Buttons
  assert.ok(html.includes('id="popupCurrentlyUsing"'), 'Must have Currently using container');
  assert.ok(html.includes('id="btnPlayWin"'), 'Must have Play a win button');
  assert.ok(html.includes('id="btnPlayLoss"'), 'Must have Play a loss button');

  // Customization link
  assert.ok(html.includes('id="linkOpenCustomization"'), 'Must have Open customization button/link');
  assert.ok(html.includes('Open customization'), 'Must have label Open customization');
  assert.equal(html.includes('Open settings'), false, 'Must NOT contain Open settings');

  // Friendly voice muted hint
  assert.ok(html.includes('id="voiceMutedHint"'), 'Must have voice muted hint container');

  // Removed clutter
  assert.equal(html.includes('id="popupAcceptedTheme"'), false, 'Must not have theme select');
  assert.equal(html.includes('id="popupRejectedTheme"'), false, 'Must not have theme select');
  assert.equal(html.includes('id="btnCustomize"'), false, 'Must not have customize button');
  assert.equal(html.includes('id="btnShareLastWin"'), false, 'Must not have share last win button');
});
