import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pickVoice } from '../src/voice/tts-match.js';
import { speak } from '../src/content/audio.js';
import { getActiveSelection } from '../src/shared/selection.js';
import { playVerdictEffects } from '../src/content/runner.js';
import { DEFAULT_SETTINGS, migrateSettings } from '../src/shared/storage.js';

const presetsDir = resolve('themes/presets');
const presetFiles = readdirSync(presetsDir).filter((f) => f.endsWith('.json'));

const personasDir = resolve('voices/personas');
const personaFiles = readdirSync(personasDir).filter((f) => f.endsWith('.json'));
const allPersonas = personaFiles.map((f) => JSON.parse(readFileSync(join(personasDir, f), 'utf8')));

const britishWoman = allPersonas.find((p) => p.id === 'british-female-natural');

// Multi-platform voice fixtures
const WINDOWS_VOICES = [
  { name: 'Microsoft Haruka Desktop - Japanese', lang: 'ja-JP', localService: true },
  { name: 'Microsoft Ichiro Desktop - Japanese', lang: 'ja-JP', localService: true },
  { name: 'Microsoft David Desktop - English (United States)', lang: 'en-US', localService: true },
  { name: 'Microsoft Hazel Desktop - English (Great Britain)', lang: 'en-GB', localService: true },
  { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
];

const MACOS_VOICES = [
  { name: 'Kyoko', lang: 'ja_JP', localService: true },
  { name: 'Otoya', lang: 'ja_JP', localService: true },
  { name: 'Samantha', lang: 'en_US', localService: true },
  { name: 'Serena (Premium)', lang: 'en_GB', localService: true },
  { name: 'Daniel', lang: 'en_GB', localService: true },
];

const ANDROID_VOICES = [
  { name: 'Google 日本語', lang: 'ja-JP', localService: true },
  { name: 'Google US English', lang: 'en-US', localService: true },
  { name: 'Google UK English Female', lang: 'en-GB', localService: true },
];

const LINUX_VOICES = [
  { name: 'espeak-japanese', lang: 'ja', localService: true },
  { name: 'espeak-english', lang: 'en', localService: true },
  { name: 'espeak-en-gb', lang: 'en-gb', localService: true },
];

test('(1) British Woman matching across Windows, macOS, Android, and Linux fixtures always matches English, never Japanese', () => {
  assert.ok(britishWoman, 'british-female-natural persona must exist');

  for (const [platform, fixture] of [
    ['Windows', WINDOWS_VOICES],
    ['macOS', MACOS_VOICES],
    ['Android', ANDROID_VOICES],
    ['Linux', LINUX_VOICES],
  ]) {
    const matched = pickVoice(fixture, britishWoman.tts);
    assert.ok(matched, `Expected a matched voice on ${platform}`);
    const langBase = matched.lang.toLowerCase().replace(/_/g, '-').split('-')[0];
    assert.equal(langBase, 'en', `Voice matched on ${platform} (${matched.name}, ${matched.lang}) must be English, never Japanese`);
  }
});

test('(2) With ONLY Japanese voices installed, British Woman stays completely silent and does not invoke speak', async () => {
  const japaneseOnlyVoices = [
    { name: 'Microsoft Haruka Desktop - Japanese', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Ichiro Desktop - Japanese', lang: 'ja-JP', localService: true },
    { name: 'Kyoko', lang: 'ja-JP', localService: true },
  ];

  // pickVoice returns null
  const matched = pickVoice(japaneseOnlyVoices, britishWoman.tts);
  assert.equal(matched, null, 'pickVoice must return null when only Japanese voices are present');

  // Verify speak() stays silent
  let speakCalled = false;
  const originalSpeechSynthesis = global.speechSynthesis;
  const originalWindow = global.window;

  global.window = {
    speechSynthesis: {
      getVoices: () => japaneseOnlyVoices,
      cancel: () => {},
      speak: () => { speakCalled = true; },
      speaking: false,
    },
  };
  global.speechSynthesis = global.window.speechSynthesis;

  // Mock global.loadVoices or SpeechSynthesisVoice list via speak mock
  const debugLogs = [];
  const origDebug = console.debug;
  console.debug = (...args) => debugLogs.push(args.join(' '));

  try {
    // Calling speak with British Woman criteria and Japanese voices
    await speak('Hello there', {
      personaId: 'british-female-natural',
      lang: 'en-GB',
    });

    assert.equal(speakCalled, false, 'speechSynthesis.speak must NOT be called when no English voice exists');
    assert.ok(
      debugLogs.some((l) => l.includes('[LeetCode Effects] No matching voice for language')),
      'Must log debug message explaining silence'
    );
  } finally {
    console.debug = origDebug;
    global.speechSynthesis = originalSpeechSynthesis;
    global.window = originalWindow;
  }
});

test('(3) Every theme sound contains NO "tts:" source across all shipped themes', () => {
  const offenders = [];

  for (const file of presetFiles) {
    const raw = readFileSync(join(presetsDir, file), 'utf8');
    const theme = JSON.parse(raw);

    const checkSources = (sources, label) => {
      for (const s of sources || []) {
        const srcStr = typeof s === 'string' ? s : s?.src;
        if (typeof srcStr === 'string' && srcStr.toLowerCase().startsWith('tts:')) {
          offenders.push(`${file} (${label}: ${srcStr})`);
        }
      }
    };

    checkSources(theme.accepted?.sound?.sources, 'accepted');
    checkSources(theme.rejected?.sound?.sources, 'rejected');
  }

  assert.deepEqual(offenders, [], `Found theme presets containing "tts:" sound sources: ${offenders.join(', ')}`);
});

test('(4) Play path in Surprise me mode with British Woman never speaks non-English', async () => {
  const dummyThemes = [
    {
      id: 'anime-studio',
      name: 'Anime Studio',
      accepted: { sound: { sources: ['builtin:katana-slash'], volume: 1 } },
      rejected: { sound: { sources: ['builtin:dramatic-sting'], volume: 1 } },
    },
    {
      id: 'zen-garden',
      name: 'Zen Garden',
      accepted: { sound: { sources: ['builtin:zen-bell-wind'], volume: 1 } },
      rejected: { sound: { sources: ['builtin:zen-gong'], volume: 1 } },
    },
  ];

  const spokenLines = [];
  const origSpeechSynthesis = global.speechSynthesis;
  const origWindow = global.window;

  // Simulate window with English and Japanese voices available
  global.window = {
    speechSynthesis: {
      getVoices: () => WINDOWS_VOICES,
      cancel: () => {},
      speak: (u) => {
        spokenLines.push({
          text: u.text,
          lang: u.lang,
          voiceLang: u.voice?.lang,
          voiceName: u.voice?.name,
        });
        setTimeout(() => u.onend?.(), 10);
      },
      speaking: false,
    },
  };
  global.speechSynthesis = global.window.speechSynthesis;
  global.SpeechSynthesisUtterance = function (text) {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.pitch = 1;
    this.rate = 1;
    this.volume = 1;
  };

  try {
    const settings = {
      ...DEFAULT_SETTINGS,
      themeMode: 'random',
      voiceEnabled: true,
      voiceIds: ['british-female-natural'],
      soundChoice: 'theme',
    };

    // Run 10 verdict simulations in Surprise me mode
    for (let i = 0; i < 10; i++) {
      await playVerdictEffects({
        side: i % 2 === 0 ? 'accepted' : 'rejected',
        settings,
        themes: dummyThemes,
        personas: allPersonas,
        player: async () => {},
      });
    }

    // Every spoken line must be in English
    for (const spoken of spokenLines) {
      assert.ok(spoken.lang.startsWith('en'), `Utterance lang (${spoken.lang}) must be English`);
      assert.ok(spoken.voiceLang.startsWith('en'), `Voice lang (${spoken.voiceLang}) must be English`);
      assert.ok(!spoken.voiceName.includes('Japanese') && !spoken.voiceName.includes('Haruka'), 'Cannot use Japanese voice');
    }
  } finally {
    global.speechSynthesis = origSpeechSynthesis;
    global.window = origWindow;
    delete global.SpeechSynthesisUtterance;
  }
});

test('(5) Stale settings (removed persona ids, overrides pointing elsewhere) resolve safely', () => {
  const staleSettings = {
    themeMode: 'fixed',
    voiceIds: ['cute-jp-girl', 'korean-idol', 'tsundere-jp-girl'], // all removed
    voiceOverrides: { accepted: 'cute-jp-girl', rejected: 'non-existent-persona' },
    soundChoice: 'theme',
  };

  const migrated = migrateSettings(staleSettings);
  assert.deepEqual(migrated.voiceIds, ['british-female-natural'], 'Stale voice IDs must migrate to British Woman');
  assert.equal(migrated.voiceOverrides.accepted, null, 'Deleted persona in overrides must be cleaned to null');

  const selection = getActiveSelection(migrated, presetFiles, allPersonas);
  assert.equal(selection.voiceDisplay, 'British Woman');
  assert.equal(selection.voices[0]?.id, 'british-female-natural');
});
