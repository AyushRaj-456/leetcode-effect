import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { DEFAULT_SETTINGS, migrateSettings } from '../src/shared/storage.js';
import { getActiveSelection } from '../src/shared/selection.js';
import { pickVoiceLine } from '../src/voice/selector.js';
import { playVerdictEffects } from '../src/content/runner.js';
import { isScriptMismatch } from '../src/content/audio.js';
import { pickVoice } from '../src/voice/tts-match.js';

const presetsDir = resolve('themes/presets');
const presetFiles = readdirSync(presetsDir).filter((f) => f.endsWith('.json'));
const allThemes = presetFiles.map((f) => JSON.parse(readFileSync(join(presetsDir, f), 'utf8')));

const personasDir = resolve('voices/personas');
const personaFiles = readdirSync(personasDir).filter((f) => f.endsWith('.json'));
const allPersonas = personaFiles.map((f) => JSON.parse(readFileSync(join(personasDir, f), 'utf8')));
const britishWoman = allPersonas.find((p) => p.id === 'british-female-natural');

const WINDOWS_VOICES = [
  { name: 'Microsoft Haruka Desktop - Japanese', lang: 'ja-JP', localService: true },
  { name: 'Microsoft Ichiro Desktop - Japanese', lang: 'ja-JP', localService: true },
  { name: 'Microsoft David Desktop - English (United States)', lang: 'en-US', localService: true },
  { name: 'Microsoft Hazel Desktop - English (Great Britain)', lang: 'en-GB', localService: true },
  { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
];

test('Regression: stale wins override with unset losses override resolves strictly to British Woman for both', () => {
  // Stale settings where accepted was overridden to a removed/Japanese voice, rejected unset
  const staleSettings = {
    ...DEFAULT_SETTINGS,
    themeMode: 'random',
    voiceEnabled: true,
    voiceIds: ['british-female-natural'],
    voiceOverrides: { accepted: 'cute-jp-girl', rejected: null },
  };

  const migrated = migrateSettings(staleSettings);
  assert.equal(migrated.voiceOverrides.accepted, null, 'Deleted/unselected persona override must be cleared');
  assert.equal(migrated.voiceOverrides.rejected, null);

  const sel = getActiveSelection(migrated, allThemes, allPersonas);
  assert.equal(sel.voiceDisplay, 'British Woman');
  assert.equal(sel.voices.length, 1);
  assert.equal(sel.voices[0].id, 'british-female-natural');

  // Verify pickVoiceLine on accepted and rejected both choose British Woman
  const winPick = pickVoiceLine({
    personas: allPersonas,
    selectedIds: sel.voices.map((p) => p.id),
    mode: 'fixed',
    side: 'accepted',
    overrides: sel.validOverrides,
  });
  assert.equal(winPick.persona.id, 'british-female-natural');

  const lossPick = pickVoiceLine({
    personas: allPersonas,
    selectedIds: sel.voices.map((p) => p.id),
    mode: 'fixed',
    side: 'rejected',
    overrides: sel.validOverrides,
  });
  assert.equal(lossPick.persona.id, 'british-female-natural');
});

test('Fixture of old saved settings containing removed voice IDs in every place resolves cleanly to British Woman', () => {
  const oldSavedSettings = {
    themeMode: 'random',
    voiceEnabled: true,
    voiceIds: ['cute-jp-girl', 'energetic-jp-boy', 'korean-idol'],
    voiceOverrides: { accepted: 'cute-jp-girl', rejected: 'tsundere-jp-girl' },
    personaTuning: {
      'cute-jp-girl': { pitch: 1.2, rate: 1.1 },
      'hindi-hype': { pitch: 1.0, rate: 1.0 },
    },
    testerPersona: 'cute-jp-girl',
  };

  const migrated = migrateSettings(oldSavedSettings);
  assert.deepEqual(migrated.voiceIds, ['british-female-natural'], 'voiceIds must default to British Woman');
  assert.equal(migrated.voiceOverrides.accepted, null, 'Accepted override must be cleared');
  assert.equal(migrated.voiceOverrides.rejected, null, 'Rejected override must be cleared');
  assert.equal('cute-jp-girl' in migrated.personaTuning, false, 'Tuning for removed voice must be pruned');
  assert.equal(migrated.testerPersona, '__active__', 'Tester persona must reset to active');

  const sel = getActiveSelection(migrated, allThemes, allPersonas);
  assert.equal(sel.voiceDisplay, 'British Woman');
  assert.equal(sel.voices[0].id, 'british-female-natural');
});

test('50 simulated accepted results and 50 simulated rejected results with default settings across random themes', async () => {
  const spokenLog = [];
  const origSpeechSynthesis = global.speechSynthesis;
  const origWindow = global.window;
  const origSpeechSynthesisUtterance = global.SpeechSynthesisUtterance;

  global.window = {
    speechSynthesis: {
      getVoices: () => WINDOWS_VOICES,
      cancel: () => {},
      speak: (u) => {
        spokenLog.push({
          text: u.text,
          lang: u.lang,
          voiceLang: u.voice?.lang,
          voiceName: u.voice?.name,
        });
        setTimeout(() => u.onend?.(), 5);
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
      voiceLayering: 'voice-only',
      voiceIds: ['british-female-natural'],
      soundChoice: 'theme',
    };

    const mockPlayer = async (_v, _c, _view, { holdUntil } = {}) => {
      if (holdUntil) await holdUntil;
    };

    let lastVoiceKey = null;

    // 50 Accepted submissions
    for (let i = 0; i < 50; i++) {
      const res = await playVerdictEffects({
        side: 'accepted',
        verdict: 'accepted',
        settings,
        themes: allThemes,
        personas: allPersonas,
        lastVoiceKey,
        player: mockPlayer,
      });
      assert.ok(res.lastVoiceKey, 'Must have a voice key for accepted');
      assert.notEqual(res.lastVoiceKey, lastVoiceKey, 'Line must not repeat back to back');
      lastVoiceKey = res.lastVoiceKey;
    }

    assert.equal(spokenLog.length, 50, 'Must have spoken 50 accepted lines');
    for (const item of spokenLog) {
      assert.ok(item.lang.startsWith('en'), `Accepted lang ${item.lang} must be English`);
      assert.ok(item.voiceLang.startsWith('en'), `Voice lang ${item.voiceLang} must be English`);
      assert.ok(!item.voiceName.toLowerCase().includes('japanese'), 'Cannot be spoken by Japanese voice');
      // No Japanese characters in text
      assert.equal(isScriptMismatch('en', item.text), false, 'English line cannot contain Japanese script');
    }

    spokenLog.length = 0;
    lastVoiceKey = null;

    // 50 Rejected submissions
    for (let i = 0; i < 50; i++) {
      const res = await playVerdictEffects({
        side: 'rejected',
        verdict: 'wrong_answer',
        settings,
        themes: allThemes,
        personas: allPersonas,
        lastVoiceKey,
        player: mockPlayer,
      });
      assert.ok(res.lastVoiceKey, 'Must have a voice key for rejected');
      assert.notEqual(res.lastVoiceKey, lastVoiceKey, 'Line must not repeat back to back');
      lastVoiceKey = res.lastVoiceKey;
    }

    assert.equal(spokenLog.length, 50, 'Must have spoken 50 rejected lines');
    for (const item of spokenLog) {
      assert.ok(item.lang.startsWith('en'), `Rejected lang ${item.lang} must be English`);
      assert.ok(item.voiceLang.startsWith('en'), `Voice lang ${item.voiceLang} must be English`);
      assert.ok(!item.voiceName.toLowerCase().includes('japanese'), 'Cannot be spoken by Japanese voice');
      assert.equal(isScriptMismatch('en', item.text), false, 'English line cannot contain Japanese script');
    }
  } finally {
    global.speechSynthesis = origSpeechSynthesis;
    global.window = origWindow;
    global.SpeechSynthesisUtterance = origSpeechSynthesisUtterance;
  }
});

test('Play button, Preview menu, and Test tools route through unified speech with identical persona and category', async () => {
  const loggedActions = [];
  const origSpeechSynthesis = global.speechSynthesis;
  const origWindow = global.window;
  const origSpeechSynthesisUtterance = global.SpeechSynthesisUtterance;
  const origDebug = console.debug;

  console.debug = (...args) => {
    const str = args.join(' ');
    if (str.includes('[LeetCode Effects] Spoken line:')) {
      loggedActions.push(args[1]);
    }
  };

  global.window = {
    speechSynthesis: {
      getVoices: () => WINDOWS_VOICES,
      cancel: () => {},
      speak: (u) => {
        setTimeout(() => u.onend?.(), 5);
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
      voiceLayering: 'voice-only',
      voiceIds: ['british-female-natural'],
    };

    const mockPlayer = async (_v, _c, _view, { holdUntil } = {}) => {
      if (holdUntil) await holdUntil;
    };

    // 1. Play button
    await playVerdictEffects({
      side: 'accepted',
      verdict: 'accepted',
      settings,
      themes: allThemes,
      personas: allPersonas,
      path: 'Play',
      player: mockPlayer,
    });

    // 2. Preview menu
    await playVerdictEffects({
      side: 'rejected',
      verdict: 'wrong_answer',
      settings,
      themes: allThemes,
      personas: allPersonas,
      path: 'Preview',
      player: mockPlayer,
    });

    // 3. Test tools
    await playVerdictEffects({
      side: 'accepted',
      verdict: 'accepted',
      settings,
      themes: allThemes,
      personas: allPersonas,
      path: 'Test',
      player: mockPlayer,
    });

    assert.equal(loggedActions.length, 3);
    assert.equal(loggedActions[0].path, 'Play');
    assert.equal(loggedActions[0].personaId, 'british-female-natural');
    assert.equal(loggedActions[0].side, 'accepted');

    assert.equal(loggedActions[1].path, 'Preview');
    assert.equal(loggedActions[1].personaId, 'british-female-natural');
    assert.equal(loggedActions[1].side, 'rejected');

    assert.equal(loggedActions[2].path, 'Test');
    assert.equal(loggedActions[2].personaId, 'british-female-natural');
    assert.equal(loggedActions[2].side, 'accepted');
  } finally {
    console.debug = origDebug;
    global.speechSynthesis = origSpeechSynthesis;
    global.window = origWindow;
    global.SpeechSynthesisUtterance = origSpeechSynthesisUtterance;
  }
});

test('Japanese voices listed first never cause British Woman to speak with Japanese voice; silent if only Japanese available', async () => {
  const voicesJapaneseFirst = [
    { name: 'Microsoft Haruka Desktop - Japanese', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Ichiro Desktop - Japanese', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
  ];

  const matched = pickVoice(voicesJapaneseFirst, britishWoman.tts);
  assert.equal(matched.name, 'Microsoft Sonia Online (Natural) - English (United Kingdom)');
  assert.equal(matched.lang, 'en-GB');

  const voicesOnlyJapanese = [
    { name: 'Microsoft Haruka Desktop - Japanese', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Ichiro Desktop - Japanese', lang: 'ja-JP', localService: true },
  ];
  const matchedNone = pickVoice(voicesOnlyJapanese, britishWoman.tts);
  assert.equal(matchedNone, null, 'Must be null when no matching English voice exists');
});

test('Persona lacking a category falls back to the same persona general category, never another persona', () => {
  const personaNoHard = {
    id: 'test-no-hard',
    name: 'Test No Hard',
    language: 'en',
    lines: {
      accepted: [{ id: 't-acc-1', text: 'General accepted line' }],
    },
  };
  const otherPersona = {
    id: 'test-other',
    name: 'Test Other',
    language: 'en',
    lines: {
      accepted_hard: [{ id: 'o-hard-1', text: 'Other hard line' }],
      accepted: [{ id: 'o-acc-1', text: 'Other accepted line' }],
    },
  };

  const pick = pickVoiceLine({
    personas: [personaNoHard, otherPersona],
    selectedIds: ['test-no-hard'],
    mode: 'fixed',
    side: 'accepted',
    view: { difficulty: 'Hard', attempt: 2 },
  });

  assert.ok(pick);
  assert.equal(pick.persona.id, 'test-no-hard', 'Must stay within selected persona');
  assert.equal(pick.category, 'accepted', 'Must fall back to general accepted');
  assert.equal(pick.line.text, 'General accepted line');

  // If persona has no accepted lines at all, returns null
  const personaOnlyRejected = {
    id: 'test-only-rej',
    name: 'Test Only Rejected',
    language: 'en',
    lines: {
      rejected: [{ id: 'r-1', text: 'Rejected line' }],
    },
  };
  const silentPick = pickVoiceLine({
    personas: [personaOnlyRejected, otherPersona],
    selectedIds: ['test-only-rej'],
    mode: 'fixed',
    side: 'accepted',
    view: {},
  });
  assert.equal(silentPick, null, 'Must return null and stay silent, never borrow from otherPersona');
});

test('Static check: speechSynthesis.speak is called ONLY from src/content/audio.js', () => {
  const srcFiles = [];
  function walkDir(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = join(dir, ent.name);
      if (ent.isDirectory()) {
        walkDir(full);
      } else if (ent.name.endsWith('.js')) {
        srcFiles.push(full);
      }
    }
  }
  walkDir(resolve('src'));

  const speakCallers = [];
  for (const file of srcFiles) {
    const code = readFileSync(file, 'utf8');
    // Match calls to .speak(...)
    if (/(\.speechSynthesis|speechSynthesis)\.speak\s*\(/.test(code)) {
      speakCallers.push(file);
    }
  }

  assert.equal(speakCallers.length, 1, `Expected exactly 1 file calling speechSynthesis.speak, got: ${speakCallers.join(', ')}`);
  assert.ok(speakCallers[0].endsWith('audio.js'), 'audio.js must be the sole caller of speechSynthesis.speak');
});

test('Theme sound audit: zero theme presets contain a tts: speech source', () => {
  for (const f of presetFiles) {
    const theme = JSON.parse(readFileSync(join(presetsDir, f), 'utf8'));
    for (const side of ['accepted', 'rejected']) {
      const sound = theme[side]?.sound;
      if (sound && sound.sources) {
        for (const s of sound.sources) {
          const srcStr = typeof s === 'string' ? s : s?.src;
          assert.ok(!srcStr?.startsWith('tts:'), `Theme preset ${f} contains banned 'tts:' source`);
        }
      }
    }
  }
});
