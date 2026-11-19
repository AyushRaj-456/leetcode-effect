import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveSelection, getSoundLabel } from '../src/shared/selection.js';
import { DEFAULT_SETTINGS, migrateSettings } from '../src/shared/storage.js';
import { playVerdictEffects } from '../src/content/runner.js';

const mockThemes = [
  {
    id: 'anime-studio',
    name: 'Anime Studio',
    accepted: { sound: { sources: ['builtin:victory-rise'], volume: 1 } },
    rejected: { sound: { sources: ['builtin:defeat-drop'], volume: 1 } },
  },
  {
    id: 'synthwave-80s',
    name: 'Synthwave 80s',
    accepted: { sound: { sources: ['builtin:synthwave-chords'], volume: 1 } },
    rejected: { sound: { sources: ['builtin:record-scratch'], volume: 1 } },
  },
  {
    id: 'deep-space',
    name: 'Deep Space',
    accepted: { sound: { sources: ['builtin:space-sweep'], volume: 1 } },
    rejected: { sound: { sources: ['builtin:engine-flameout'], volume: 1 } },
  },
];

const mockPersonas = [
  { id: 'british-female-natural', name: 'British Woman', gender: 'female', language: 'en', lines: { accepted: [{ text: 'Brilliant.' }], rejected: [{ text: 'Have another go.' }] } },
  { id: 'deep-commander', name: 'Deep Commander', gender: 'male', language: 'en', lines: { accepted: [{ text: 'Mission success.' }], rejected: [{ text: 'Mission failure.' }] } },
  { id: 'calm-announcer', name: 'Calm Announcer', gender: 'female', language: 'en', lines: { accepted: [{ text: 'Accepted.' }], rejected: [{ text: 'Rejected.' }] } },
];

test('(a) Selection resolver: fixed mode with standard theme, single voice, theme sound', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'fixed',
    acceptedThemeId: 'anime-studio',
    rejectedThemeId: 'anime-studio',
    voiceEnabled: true,
    voiceIds: ['british-female-natural'],
    soundChoice: 'theme',
  };
  const sel = getActiveSelection(settings, mockThemes, mockPersonas);

  assert.equal(sel.themeMode, 'fixed');
  assert.equal(sel.winTheme.id, 'anime-studio');
  assert.equal(sel.lossTheme.id, 'anime-studio');
  assert.equal(sel.themeDisplay, 'Anime Studio');
  assert.equal(sel.voiceDisplay, 'British Woman');
  assert.equal(sel.soundDisplay, "Theme's own sound");
  assert.deepEqual(sel.winSound, { sources: ['builtin:victory-rise'], volume: 1 });
});

test('(a) Selection resolver: surprise me (random) mode', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'random',
    acceptedThemeId: 'anime-studio',
    voiceEnabled: true,
    voiceIds: ['british-female-natural'],
    soundChoice: 'theme',
  };
  const sel = getActiveSelection(settings, mockThemes, mockPersonas);

  assert.equal(sel.themeMode, 'random');
  assert.ok(mockThemes.some((t) => t.id === sel.winTheme.id));
  assert.equal(sel.themeDisplay, 'Surprise me (a different theme each time)');
});

test('(a) Selection resolver: different win and loss themes', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'fixed',
    separateWinLossThemes: true,
    acceptedThemeId: 'anime-studio',
    rejectedThemeId: 'deep-space',
    voiceEnabled: true,
    voiceIds: ['british-female-natural'],
    soundChoice: 'theme',
  };
  const sel = getActiveSelection(settings, mockThemes, mockPersonas);

  assert.equal(sel.winTheme.id, 'anime-studio');
  assert.equal(sel.lossTheme.id, 'deep-space');
  assert.equal(sel.themeDisplay, 'Wins: Anime Studio, Losses: Deep Space');
});

test('(a) Selection resolver: voice display variations (none, single, multiple, off)', () => {
  // Voice off
  const sOff = { ...DEFAULT_SETTINGS, voiceEnabled: false, voiceIds: ['british-female-natural'] };
  assert.equal(getActiveSelection(sOff, mockThemes, mockPersonas).voiceDisplay, 'Off');

  // No voices ticked falls back to British Woman per FIX 3
  const sNone = { ...DEFAULT_SETTINGS, voiceEnabled: true, voiceIds: [] };
  assert.equal(getActiveSelection(sNone, mockThemes, mockPersonas).voiceDisplay, 'British Woman');

  // When no personas exist or match, voiceDisplay is 'None'
  assert.equal(getActiveSelection(sNone, mockThemes, []).voiceDisplay, 'None');

  // Single voice
  const sOne = { ...DEFAULT_SETTINGS, voiceEnabled: true, voiceIds: ['british-female-natural'] };
  assert.equal(getActiveSelection(sOne, mockThemes, mockPersonas).voiceDisplay, 'British Woman');

  // Multiple voices
  const sMulti = { ...DEFAULT_SETTINGS, voiceEnabled: true, voiceIds: ['british-female-natural', 'deep-commander', 'calm-announcer'] };
  assert.equal(getActiveSelection(sMulti, mockThemes, mockPersonas).voiceDisplay, 'British Woman and 2 more (one is picked each time)');
});

test('(a) Selection resolver: sound choice replaces theme sound', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'fixed',
    acceptedThemeId: 'anime-studio',
    soundChoice: 'rocket-ignition',
  };
  const sel = getActiveSelection(settings, mockThemes, mockPersonas);

  assert.equal(sel.soundChoice, 'rocket-ignition');
  assert.equal(sel.soundDisplay, 'Rocket Ignition');
  assert.deepEqual(sel.winSound, { sources: ['builtin:rocket-ignition'], volume: 1 });
  assert.deepEqual(sel.lossSound, { sources: ['builtin:rocket-ignition'], volume: 1 });
});

test('(b) Choosing a specific theme turns Surprise me off', () => {
  // Simulate clicking "Use this theme" when random mode was previously active
  const previous = { ...DEFAULT_SETTINGS, themeMode: 'random' };
  const patch = {
    acceptedThemeId: 'synthwave-80s',
    rejectedThemeId: 'synthwave-80s',
    themeMode: 'fixed',
  };
  const updated = migrateSettings({ ...previous, ...patch });
  assert.equal(updated.themeMode, 'fixed');
  assert.equal(updated.acceptedThemeId, 'synthwave-80s');

  const sel = getActiveSelection(updated, mockThemes, mockPersonas);
  assert.equal(sel.themeDisplay, 'Synthwave 80s');
});

test('(c) getSoundLabel helper handles theme, builtin, and formatting', () => {
  assert.equal(getSoundLabel('theme'), "Theme's own sound");
  assert.equal(getSoundLabel(null), "Theme's own sound");
  assert.equal(getSoundLabel('victory-rise'), 'Victory Rise');
  assert.equal(getSoundLabel('thunder-crack'), 'Thunder Crack');
  assert.equal(getSoundLabel('custom-sound-id', [{ id: 'custom-sound-id', name: 'My Recorded Whistle' }]), 'My Recorded Whistle');
});

test('(d) playVerdictEffects resolves the exact selected theme and sound', async () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'fixed',
    acceptedThemeId: 'deep-space',
    soundChoice: 'cosmic-shimmer',
    voiceEnabled: false,
  };

  let mockPlayerCalled = false;
  let receivedVerdict = null;
  let receivedTheme = null;

  const resWin = await playVerdictEffects({
    side: 'accepted',
    verdict: 'accepted',
    settings,
    themes: mockThemes,
    personas: mockPersonas,
    player: async (verdict, sideConfig, view, options) => {
      mockPlayerCalled = true;
      receivedVerdict = verdict;
      receivedTheme = options.theme;
    },
  });

  assert.equal(mockPlayerCalled, true);
  assert.equal(receivedVerdict, 'accepted');
  assert.equal(receivedTheme.id, 'deep-space');
  assert.equal(resWin.theme.id, 'deep-space');
  assert.equal(resWin.selection.soundChoice, 'cosmic-shimmer');
  assert.equal(resWin.view.problem, 'Two Sum');
  assert.equal(resWin.view.runtimePercentile, 98.7);
});

test('(f) Settings migration prunes deleted voices and defaults to British Woman', () => {
  // User had Cute Japanese Girl and Hindi Hype ticked
  const oldSettings = {
    voiceIds: ['cute-jp-girl', 'hindi-hype'],
    voiceOverrides: { accepted: 'cute-jp-girl', rejected: 'korean-idol', wrong_answer: 'deep-commander' },
    personaTuning: { 'cute-jp-girl': { pitch: 1.5, rate: 1.1 }, 'deep-commander': { pitch: 0.8, rate: 1.0 } },
    testerPersona: 'cute-jp-girl',
  };

  const migrated = migrateSettings(oldSettings);

  // Deleted voices removed from voiceIds; since all were deleted, defaults to british-female-natural
  assert.deepEqual(migrated.voiceIds, ['british-female-natural']);

  // Overrides cleared for deleted voices, preserved for valid ones
  assert.equal(migrated.voiceOverrides.accepted, null);
  assert.equal(migrated.voiceOverrides.rejected, null);
  assert.equal(migrated.voiceOverrides.wrong_answer, 'deep-commander');

  // Tuning pruned
  assert.equal('cute-jp-girl' in migrated.personaTuning, false);
  assert.equal('deep-commander' in migrated.personaTuning, true);

  // Tester reset
  assert.equal(migrated.testerPersona, '__active__');
});

test('(f) Settings migration preserves valid voice selections', () => {
  // User had Deep Commander and Cute Japanese Girl
  const oldSettings = {
    voiceIds: ['deep-commander', 'cute-jp-girl'],
  };
  const migrated = migrateSettings(oldSettings);
  assert.deepEqual(migrated.voiceIds, ['deep-commander']);
});
