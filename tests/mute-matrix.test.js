import test from 'node:test';
import assert from 'node:assert/strict';
import { playVerdictEffects } from '../src/content/runner.js';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';
import { playVoiceLine } from '../src/content/audio.js';

const mockThemes = [
  {
    id: 'anime-studio',
    name: 'Anime Studio',
    accepted: {
      sound: { sources: ['builtin:victory-rise'], volume: 1 },
      particles: 'confetti',
    },
    rejected: {
      sound: { sources: ['builtin:defeat-down'], volume: 1 },
      particles: 'rain',
    },
  },
];

const mockPersonas = [
  {
    id: 'british-female-natural',
    name: 'British Woman',
    gender: 'female',
    language: 'en',
    lines: {
      accepted: ['Splendid solution.'],
      rejected: ['Cheer up, try again.'],
    },
  },
];

test('Mute Matrix: all 4 combinations of soundMuted and voiceMuted', async () => {
  const combinations = [
    { soundMuted: false, voiceMuted: false, expectSound: true, expectVoice: true },
    { soundMuted: true, voiceMuted: false, expectSound: false, expectVoice: true },
    { soundMuted: false, voiceMuted: true, expectSound: true, expectVoice: false },
    { soundMuted: true, voiceMuted: true, expectSound: false, expectVoice: false },
  ];

  for (const combo of combinations) {
    let animationExecuted = false;
    let receivedHoldUntil = null;

    const testSettings = {
      ...DEFAULT_SETTINGS,
      themeMode: 'fixed',
      acceptedThemeId: 'anime-studio',
      soundMuted: combo.soundMuted,
      voiceMuted: combo.voiceMuted,
      effectsOn: true,
      voiceLayering: 'both',
    };

    const mockPlayer = async (_verdict, _config, _view, options) => {
      animationExecuted = true;
      receivedHoldUntil = options.holdUntil;
    };

    const origSpeechSynthesis = globalThis.speechSynthesis;
    const origUtterance = globalThis.SpeechSynthesisUtterance;
    const spokenLines = [];

    globalThis.speechSynthesis = {
      speak: (u) => {
        spokenLines.push(u.text);
        setTimeout(() => u.onend?.(), 5);
      },
      cancel: () => {},
      getVoices: () => [{ name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' }],
      speaking: false,
    };
    globalThis.SpeechSynthesisUtterance = function (text) {
      this.text = text;
      this.lang = '';
      this.voice = null;
      this.pitch = 1;
      this.rate = 1;
      this.volume = 1;
    };

    try {
      const result = await playVerdictEffects({
        side: 'accepted',
        verdict: 'accepted',
        settings: testSettings,
        themes: mockThemes,
        personas: mockPersonas,
        player: mockPlayer,
      });

      assert.equal(animationExecuted, true, `Animation must execute for combo ${JSON.stringify(combo)}`);

      if (combo.expectVoice) {
        assert.ok(result?.lastVoiceKey, `Must have voice key when voice unmuted`);
        assert.ok(receivedHoldUntil !== null, `holdUntil must be provided when voice is playing`);
      } else {
        assert.equal(result?.lastVoiceKey, null, `Must NOT have voice key when voice is muted`);
        assert.equal(receivedHoldUntil, null, `holdUntil must be null when voice is muted (no waiting for muted voice)`);
      }
    } finally {
      if (origSpeechSynthesis) globalThis.speechSynthesis = origSpeechSynthesis;
      else delete globalThis.speechSynthesis;
      if (origUtterance) globalThis.SpeechSynthesisUtterance = origUtterance;
      else delete globalThis.SpeechSynthesisUtterance;
    }
  }
});

test('Mutes always win over voiceLayering options', async () => {
  // 1. voiceLayering: 'voice-only', but voiceMuted: true
  // Result: sound disallowed by layering, voice disallowed by mute -> neither plays, animation still runs
  let anim1Ran = false;
  let holdUntil1 = null;
  const s1 = {
    ...DEFAULT_SETTINGS,
    voiceLayering: 'voice-only',
    voiceMuted: true,
    soundMuted: false,
  };
  await playVerdictEffects({
    side: 'accepted',
    settings: s1,
    themes: mockThemes,
    personas: mockPersonas,
    player: async (_v, _c, _view, { holdUntil }) => {
      anim1Ran = true;
      holdUntil1 = holdUntil;
    },
  });
  assert.equal(anim1Ran, true, 'Animation must still run');
  assert.equal(holdUntil1, null, 'Voice must not play even though layering was voice-only');

  // 2. voiceLayering: 'sfx-only', but soundMuted: true
  // Result: voice disallowed by layering, sound disallowed by mute -> neither plays, animation still runs
  let anim2Ran = false;
  const s2 = {
    ...DEFAULT_SETTINGS,
    voiceLayering: 'sfx-only',
    soundMuted: true,
    voiceMuted: false,
  };
  await playVerdictEffects({
    side: 'accepted',
    settings: s2,
    themes: mockThemes,
    personas: mockPersonas,
    player: async () => {
      anim2Ran = true;
    },
  });
  assert.equal(anim2Ran, true, 'Animation must still run');
});

test('effectsOn: false stops everything (no animation, no sound, no voice)', async () => {
  let animationRan = false;
  const s = {
    ...DEFAULT_SETTINGS,
    effectsOn: false,
    soundMuted: false,
    voiceMuted: false,
  };

  const res = await playVerdictEffects({
    side: 'accepted',
    settings: s,
    themes: mockThemes,
    personas: mockPersonas,
    player: async () => {
      animationRan = true;
    },
  });

  assert.equal(res, null, 'playVerdictEffects must return null when effectsOn is false');
  assert.equal(animationRan, false, 'Animation must NOT execute when effectsOn is false');
});

test('Explicit previews bypass voiceMuted, while regular playback respects it', async () => {
  const origSpeech = globalThis.speechSynthesis;
  const origWindow = globalThis.window;
  const origUtterance = globalThis.SpeechSynthesisUtterance;
  const spoken = [];

  const mockSynthesis = {
    speak: (utt) => {
      spoken.push(utt.text);
      setTimeout(() => utt.onend?.(), 5);
    },
    cancel: () => {},
    getVoices: () => [{ name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' }],
    speaking: false,
  };

  globalThis.speechSynthesis = mockSynthesis;
  globalThis.window = { speechSynthesis: mockSynthesis };
  globalThis.SpeechSynthesisUtterance = function (text) {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.pitch = 1;
    this.rate = 1;
    this.volume = 1;
  };

  try {
    const pick = {
      persona: mockPersonas[0],
      line: 'A splendid submission!',
      category: 'accepted',
      key: 'test-1',
    };

    const mutedSettings = {
      ...DEFAULT_SETTINGS,
      voiceMuted: true,
    };

    // 1. Regular playback without explicitPreview -> must NOT play
    await playVoiceLine(pick, mutedSettings, { explicitPreview: false });
    assert.equal(spoken.length, 0, 'Regular playback must be silenced when voice is muted');

    // 2. Explicit preview with explicitPreview: true -> MUST play
    await playVoiceLine(pick, mutedSettings, { explicitPreview: true });
    assert.equal(spoken.length, 1, 'Explicit preview must play even when voice is muted');
    assert.equal(spoken[0], 'A splendid submission!');
  } finally {
    if (origSpeech) globalThis.speechSynthesis = origSpeech;
    else delete globalThis.speechSynthesis;
    if (origWindow) globalThis.window = origWindow;
    else delete globalThis.window;
    if (origUtterance) globalThis.SpeechSynthesisUtterance = origUtterance;
    else delete globalThis.SpeechSynthesisUtterance;
  }
});
