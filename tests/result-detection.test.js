import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { resolveStrictVerdict, resolveOutcome, KNOWN_VERDICTS, SOUND_POLARITY } from '../src/content/verdict.js';
import { resolveVerdict } from '../src/content/parse.js';
import { findDomVerdict } from '../src/content/dom-fallback.js';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';
import { playVerdictEffects } from '../src/content/runner.js';
import { playSound, playVoiceLine } from '../src/content/audio.js';
import { categoriesFor, pickVoiceLine } from '../src/voice/selector.js';

// --- SUITE 1: Strict Verdict Function ---

test('Strict verdict function: Accepted requires all valid conditions', () => {
  const validAccepted = {
    state: 'SUCCESS',
    status_code: 10,
    status_msg: 'Accepted',
    total_correct: 50,
    total_testcases: 50,
  };
  assert.equal(resolveStrictVerdict(validAccepted), 'accepted');

  // Conflicting signals give unknown
  assert.equal(resolveStrictVerdict({ ...validAccepted, compile_error: 'syntax error' }), 'unknown');
  assert.equal(resolveStrictVerdict({ ...validAccepted, full_compile_error: 'error' }), 'unknown');
  assert.equal(resolveStrictVerdict({ ...validAccepted, runtime_error: 'NullPointerException' }), 'unknown');
  assert.equal(resolveStrictVerdict({ ...validAccepted, status_msg: 'Wrong Answer' }), 'unknown');
  assert.equal(resolveStrictVerdict({ ...validAccepted, state: 'PENDING' }), 'unknown');
  assert.equal(resolveStrictVerdict({ ...validAccepted, total_correct: 49, total_testcases: 50 }), 'unknown');
});

test('Strict verdict function: Compile Error payload maps correctly', () => {
  const ce1 = { status_code: 20, status_msg: 'Compile Error', compile_error: "Line 2: error: ';' expected" };
  assert.equal(resolveStrictVerdict(ce1), 'compile_error');

  const ce2 = { status_msg: 'Compile Error', full_compile_error: 'fatal error' };
  assert.equal(resolveStrictVerdict(ce2), 'compile_error');

  // Conflicting status_code 10 with compile error field must return unknown
  assert.equal(resolveStrictVerdict({ status_code: 10, compile_error: 'error' }), 'unknown');
});

test('Strict verdict function: All known failure codes map cleanly', () => {
  assert.equal(resolveStrictVerdict({ status_code: 11, status_msg: 'Wrong Answer' }), 'wrong_answer');
  assert.equal(resolveStrictVerdict({ status_code: 12, status_msg: 'Memory Limit Exceeded' }), 'memory_limit');
  assert.equal(resolveStrictVerdict({ status_code: 13, status_msg: 'Output Limit Exceeded' }), 'output_limit');
  assert.equal(resolveStrictVerdict({ status_code: 14, status_msg: 'Time Limit Exceeded' }), 'time_limit');
  assert.equal(resolveStrictVerdict({ status_code: 15, status_msg: 'Runtime Error' }), 'runtime_error');
  assert.equal(resolveStrictVerdict({ status_code: 20, status_msg: 'Compile Error' }), 'compile_error');
});

test('Strict verdict function: Missing, empty, or unexpected fields return unknown (never wrong_answer or accepted)', () => {
  assert.equal(resolveStrictVerdict(null), 'unknown');
  assert.equal(resolveStrictVerdict({}), 'unknown');
  assert.equal(resolveStrictVerdict({ status_code: 99 }), 'unknown');
  assert.equal(resolveStrictVerdict({ status_code: 500 }), 'unknown');
  assert.equal(resolveStrictVerdict({ status_msg: 'Some Novel Verdict' }), 'unknown');
  assert.equal(resolveStrictVerdict('garbage'), 'unknown');

  // resolveVerdict parser wrapper returns unknown
  assert.deepEqual(resolveVerdict('Some Novel Verdict'), { verdict: 'unknown', verdictLabel: 'UNKNOWN' });
  assert.deepEqual(resolveVerdict(999), { verdict: 'unknown', verdictLabel: 'UNKNOWN' });
});

// --- SUITE 2: Single Source of Truth: resolveOutcome ---

test('resolveOutcome strictly determines side and polarity for all known verdicts', () => {
  for (const verdict of KNOWN_VERDICTS) {
    const outcome = resolveOutcome(verdict);
    assert.equal(outcome.play, true);
    if (verdict === 'accepted') {
      assert.equal(outcome.side, 'accepted');
      assert.equal(outcome.themeSide, 'accepted');
      assert.equal(outcome.soundPolarity, 'success');
      assert.equal(outcome.voicePolarity, 'success');
      assert.equal(outcome.allowSharePrompt, true);
    } else {
      assert.equal(outcome.side, 'rejected');
      assert.equal(outcome.themeSide, 'rejected');
      assert.equal(outcome.soundPolarity, 'failure');
      assert.equal(outcome.voicePolarity, 'failure');
      assert.equal(outcome.allowSharePrompt, false);
    }
  }

  // Unknown returns play: false and side: null
  const unknownOutcome = resolveOutcome('unknown');
  assert.equal(unknownOutcome.play, false);
  assert.equal(unknownOutcome.side, null);
  assert.equal(unknownOutcome.allowSharePrompt, false);
});

// --- SUITE 3: DOM Fallback Restrictions ---

test('DOM fallback: Compile error panel with history list showing older Accepted rows ignores history rows', () => {
  const mockDoc = {
    querySelector: (sel) => {
      // In active result locator, Compile Error is shown
      if (sel === '[data-e2e-locator="submission-result"]') {
        return { textContent: 'Compile Error', closest: () => null };
      }
      return null;
    },
    querySelectorAll: () => {
      // History table has an old Accepted row
      return [
        { children: [], textContent: 'Accepted', closest: (s) => (s.includes('table') ? {} : null) },
      ];
    },
  };

  const res = findDomVerdict(mockDoc);
  assert.ok(res);
  assert.equal(res.verdict, 'compile_error');
  assert.equal(res.verdictLabel, 'COMPILE ERROR');
});

test('DOM fallback: Accepted without runtime and memory blocks is rejected (never invents success)', () => {
  const mockIncompleteAccepted = {
    querySelector: (sel) => {
      if (sel === '[data-e2e-locator="submission-result"]') {
        return {
          textContent: 'Accepted',
          closest: () => ({ querySelectorAll: () => [] }),
        };
      }
      return null;
    },
  };

  const res = findDomVerdict(mockIncompleteAccepted);
  assert.equal(res, null, 'DOM fallback must never declare Accepted without runtime/memory confirmation');
});

test('DOM fallback: Substring "Accepted" in arbitrary text does not match', () => {
  const mockTextDoc = {
    querySelector: () => null,
    querySelectorAll: () => [
      {
        children: [],
        textContent: 'Solutions are usually Accepted within 200ms',
        closest: () => null,
      },
    ],
  };

  const res = findDomVerdict(mockTextDoc);
  assert.equal(res, null, 'Substring matching is strictly disallowed');
});

// --- SUITE 4: Sound and Voice Polarity Runtime Guards ---

test('Audio Guard: Refuses failure sound on Accepted result', async () => {
  let warned = false;
  const origDebug = console.debug;
  console.debug = (...args) => {
    if (args.some((a) => String(a).includes('Refused failure sound on Accepted result'))) {
      warned = true;
    }
  };

  try {
    const defeatSound = { sources: ['builtin:defeat-buzz'] };
    await playSound(defeatSound, { volume: 0.8 }, { side: 'accepted' });
    assert.equal(warned, true, 'Guard must refuse defeat sound when side is accepted');
  } finally {
    console.debug = origDebug;
  }
});

test('Audio Guard: Refuses victory sound on Rejected result', async () => {
  let warned = false;
  const origDebug = console.debug;
  console.debug = (...args) => {
    if (args.some((a) => String(a).includes('Refused success sound on Rejected result'))) {
      warned = true;
    }
  };

  try {
    const winSound = { sources: ['builtin:fanfare'] };
    await playSound(winSound, { volume: 0.8 }, { side: 'rejected' });
    assert.equal(warned, true, 'Guard must refuse victory sound when side is rejected');
  } finally {
    console.debug = origDebug;
  }
});

test('Audio Guard: Refuses sound when side is missing or unknown', async () => {
  let warned = false;
  const origDebug = console.debug;
  console.debug = (...args) => {
    if (args.some((a) => String(a).includes('Refused sound: missing or unknown side'))) {
      warned = true;
    }
  };

  try {
    await playSound({ sources: ['builtin:victory-chime'] }, { volume: 0.8 }, { side: null });
    assert.equal(warned, true);
  } finally {
    console.debug = origDebug;
  }
});

test('Voice Guard: Refuses victory voice category on Rejected result', async () => {
  let warned = false;
  const origDebug = console.debug;
  console.debug = (...args) => {
    if (args.some((a) => String(a).includes('Refused success voice category on Rejected result'))) {
      warned = true;
    }
  };

  try {
    const mockPick = {
      persona: { id: 'british-female-natural' },
      category: 'accepted',
      line: { text: 'Brilliant!' },
    };
    await playVoiceLine(mockPick, { voiceEnabled: true }, { side: 'rejected', category: 'accepted' });
    assert.equal(warned, true);
  } finally {
    console.debug = origDebug;
  }
});

test('Voice Guard: Refuses failure voice category on Accepted result', async () => {
  let warned = false;
  const origDebug = console.debug;
  console.debug = (...args) => {
    if (args.some((a) => String(a).includes('Refused failure voice category on Accepted result'))) {
      warned = true;
    }
  };

  try {
    const mockPick = {
      persona: { id: 'british-female-natural' },
      category: 'rejected_wrong_answer',
      line: { text: 'Not quite.' },
    };
    await playVoiceLine(mockPick, { voiceEnabled: true }, { side: 'accepted', category: 'rejected_wrong_answer' });
    assert.equal(warned, true);
  } finally {
    console.debug = origDebug;
  }
});

test('Voice Guard: Explicit previews bypass polarity checks without affecting state', async () => {
  let spoken = false;
  const origWindow = global.window;
  const origSpeechSynthesis = global.speechSynthesis;
  const origUtterance = global.SpeechSynthesisUtterance;

  global.SpeechSynthesisUtterance = function (t) {
    this.text = t;
    this.lang = '';
    this.voice = null;
  };
  global.window = {
    speechSynthesis: {
      getVoices: () => [{ name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' }],
      cancel: () => {},
      speak: (u) => {
        spoken = true;
        setTimeout(() => u.onend?.(), 5);
      },
      speaking: false,
    },
  };
  global.speechSynthesis = global.window.speechSynthesis;

  try {
    const mockPick = {
      persona: { id: 'british-female-natural', tts: { lang: 'en-GB' } },
      category: 'rejected_wrong_answer',
      line: { text: 'Sample preview line.' },
    };
    await playVoiceLine(mockPick, { voiceEnabled: true }, { explicitPreview: true, side: 'accepted' });
    assert.equal(spoken, true, 'Explicit previews must be allowed through');
  } finally {
    global.window = origWindow;
    global.speechSynthesis = origSpeechSynthesis;
    global.SpeechSynthesisUtterance = origUtterance;
  }
});

// --- SUITE 5: Cross-side Fallback Disallowed ---

test('Voice Selector: Categories for side never cross over to opposite side', () => {
  const winCats = categoriesFor('accepted', { attempt: 1, difficulty: 'Hard' });
  for (const c of winCats) {
    assert.ok(c.startsWith('accepted'), `Accepted categories must all start with accepted: ${c}`);
  }

  const lossCats = categoriesFor('rejected', { verdict: 'compile_error', failuresInARow: 10 }, [{ type: 'mercy' }]);
  for (const c of lossCats) {
    assert.ok(c.startsWith('rejected') || c === 'mercy', `Loss categories cannot contain accepted: ${c}`);
  }

  // Invalid side returns empty array
  assert.deepEqual(categoriesFor('unknown'), []);
  assert.deepEqual(categoriesFor(null), []);
});

test('Voice Selector: Persona missing failure categories stays completely silent', () => {
  const personaOnlyAccepted = {
    id: 'only-win',
    lines: {
      accepted: [{ text: 'Win!' }],
    },
  };

  const pick = pickVoiceLine({
    personas: [personaOnlyAccepted],
    selectedIds: ['only-win'],
    side: 'rejected',
    view: { verdict: 'compile_error' },
  });

  assert.equal(pick, null, 'Persona with no failure lines must stay silent on failure');
});

// --- SUITE 6: Theme Data Integrity Across Presets ---

test('Theme Data Integrity: No preset rejected section has victory text, and sides are non-identical', () => {
  const presetsDir = 'themes/presets';
  const files = readdirSync(presetsDir).filter((f) => f.endsWith('.json'));
  const victoryWords = ['victory', 'won', 'winner', 'worked', 'success', 'accepted', 'complete', 'cleared'];

  assert.ok(files.length >= 60, 'Must audit all 60 presets');

  for (const file of files) {
    const theme = JSON.parse(readFileSync(join(presetsDir, file), 'utf8'));
    assert.ok(theme.accepted, `Theme ${file} missing accepted`);
    assert.ok(theme.rejected, `Theme ${file} missing rejected`);

    const accText = JSON.stringify(theme.accepted.strip?.text || '').toLowerCase();
    const rejText = JSON.stringify(theme.rejected.strip?.text || '').toLowerCase();

    assert.notEqual(accText, rejText, `Theme ${file} has identical strip text on both sides!`);

    for (const w of victoryWords) {
      assert.ok(!rejText.includes(w), `Theme ${file} contains victory word "${w}" in rejected strip text!`);
    }

    // Check sounds
    const accSounds = theme.accepted.sound?.sources || [];
    const rejSounds = theme.rejected.sound?.sources || [];

    assert.notDeepEqual(accSounds, rejSounds, `Theme ${file} has identical sounds on both sides!`);

    for (const src of accSounds) {
      if (src.startsWith('builtin:')) {
        const id = src.slice(8);
        const pol = SOUND_POLARITY[id];
        assert.notEqual(pol, 'failure', `Theme ${file} accepted sound ${id} has failure polarity`);
      }
    }

    for (const src of rejSounds) {
      if (src.startsWith('builtin:')) {
        const id = src.slice(8);
        const pol = SOUND_POLARITY[id];
        assert.notEqual(pol, 'success', `Theme ${file} rejected sound ${id} has success polarity`);
      }
    }
  }
});

// --- SUITE 7: End-to-End User Scenario & Integration Matrix ---

test('Exact User Scenario: [Compile Error, Compile Error, Compile Error, Accepted] sequence', async () => {
  const eventsHandled = [];
  const mockThemes = [
    {
      id: 'record-scratch-comedy',
      name: 'Record Scratch',
      accepted: {
        strip: { text: { main: 'HOLD UP... IT WORKED?!', sub: 'COMEBACK VICTORY' } },
        sound: { sources: ['builtin:vinyl-warm-spin'] },
      },
      rejected: {
        strip: { text: { main: 'WAMP WAMP...', sub: 'Compile Error' } },
        sound: { sources: ['builtin:record-scratch'] },
      },
    },
  ];
  const mockPersonas = [
    {
      id: 'british-female-natural',
      tts: { lang: 'en-GB' },
      lines: {
        accepted: [{ text: 'Brilliant!' }],
        rejected_compile_error: [{ text: 'Check the syntax.' }],
      },
    },
  ];

  const mockPlayer = async (verdict, sideConfig) => {
    eventsHandled.push({
      verdict,
      side: sideConfig === mockThemes[0].accepted ? 'accepted' : 'rejected',
      mainText: sideConfig.strip.text.main,
    });
  };

  const verdictsSequence = ['compile_error', 'compile_error', 'compile_error', 'accepted'];

  for (const v of verdictsSequence) {
    const outcome = resolveOutcome(v);
    assert.equal(outcome.play, true);

    await playVerdictEffects({
      verdict: v,
      side: outcome.side,
      settings: { ...DEFAULT_SETTINGS, soundChoice: 'theme' },
      themes: mockThemes,
      personas: mockPersonas,
      player: mockPlayer,
    });
  }

  assert.equal(eventsHandled.length, 4);

  // Tries 1, 2, 3 must be compile error / rejected
  for (let i = 0; i < 3; i++) {
    assert.equal(eventsHandled[i].verdict, 'compile_error');
    assert.equal(eventsHandled[i].side, 'rejected');
    assert.equal(eventsHandled[i].mainText, 'WAMP WAMP...');
  }

  // Try 4 must be accepted
  assert.equal(eventsHandled[3].verdict, 'accepted');
  assert.equal(eventsHandled[3].side, 'accepted');
  assert.equal(eventsHandled[3].mainText, 'HOLD UP... IT WORKED?!');
});

test('Static check: No default verdict branches exist in detection modules', () => {
  const parseCode = readFileSync('src/content/parse.js', 'utf8');
  assert.ok(!parseCode.includes("verdict: 'wrong_answer'"), 'parse.js must not contain default wrong_answer branch');
  assert.ok(!parseCode.includes("verdict: 'accepted'"), 'parse.js must not contain default accepted branch');

  const verdictCode = readFileSync('src/content/verdict.js', 'utf8');
  assert.ok(verdictCode.includes("return 'unknown';"), 'verdict.js must end with return unknown');
  assert.ok(!verdictCode.includes("// Fallback to wrong answer"), 'verdict.js must not have fallback to wrong answer');
});

// --- SUITE 8: Simulated Hook & Detector Submission Tracking ---

test('Submission tracking: Foreign, runcode, duplicate, and conflicting checks are ignored', () => {
  const ourSubmissions = new Set();
  const handledIds = new Set();
  const events = [];

  const simulateSubmit = (id) => {
    ourSubmissions.add(String(id));
  };

  const simulateCheckResponse = (id, payload) => {
    const sId = String(id);
    if (sId.toLowerCase().startsWith('runcode')) return;
    if (!ourSubmissions.has(sId)) {
      // Untracked / foreign submission (e.g. historical submission list click)
      return;
    }
    if (handledIds.has(sId)) {
      // Duplicate or late conflicting signal
      return;
    }
    handledIds.add(sId);
    const strictVerdict = resolveStrictVerdict(payload);
    if (strictVerdict === 'unknown') return;
    const outcome = resolveOutcome(strictVerdict);
    if (!outcome.play) return;

    events.push({ id: sId, verdict: strictVerdict, side: outcome.side });
  };

  // 1. Submit creates our submission ID
  simulateSubmit('1001');

  // 2. An untracked check arrives from old history (Accepted from yesterday)
  simulateCheckResponse('8888', {
    state: 'SUCCESS',
    status_code: 10,
    status_msg: 'Accepted',
    total_correct: 50,
    total_testcases: 50,
  });
  assert.equal(events.length, 0, 'Untracked history check must be ignored');

  // 3. A runcode check arrives
  simulateCheckResponse('runcode_9999', {
    state: 'SUCCESS',
    status_code: 10,
    status_msg: 'Run Code Finished',
  });
  assert.equal(events.length, 0, 'Runcode check must be ignored');

  // 4. Our submission check arrives with Compile Error
  simulateCheckResponse('1001', {
    state: 'SUCCESS',
    status_code: 20,
    status_msg: 'Compile Error',
    compile_error: 'Error on line 1',
  });
  assert.equal(events.length, 1);
  assert.equal(events[0].id, '1001');
  assert.equal(events[0].verdict, 'compile_error');
  assert.equal(events[0].side, 'rejected');

  // 5. Duplicate check arrives for our submission
  simulateCheckResponse('1001', {
    state: 'SUCCESS',
    status_code: 20,
    status_msg: 'Compile Error',
  });
  assert.equal(events.length, 1, 'Duplicate check must not trigger second effect');

  // 6. Conflicting check arrives for our submission (e.g. accepted payload on same ID)
  simulateCheckResponse('1001', {
    state: 'SUCCESS',
    status_code: 10,
    status_msg: 'Accepted',
  });
  assert.equal(events.length, 1, 'Conflicting check on resolved ID must be ignored');
});

// --- SUITE 9: Fuzzing Matrix (200 randomized combinations) ---

test('Fuzzing Matrix: 200 combinations assert visuals, sound, and voice never mismatch and unknown plays nothing', async () => {
  const allVerdicts = [...KNOWN_VERDICTS, 'unknown', 'arbitrary_garbage', 999, null];
  const themesFixture = [
    {
      id: 'theme-1',
      accepted: {
        strip: { text: { main: 'WIN' } },
        sound: { sources: ['builtin:victory-chime'] },
      },
      rejected: {
        strip: { text: { main: 'LOSS' } },
        sound: { sources: ['builtin:defeat-buzz'] },
      },
    },
  ];
  const personasFixture = [
    {
      id: 'british-female-natural',
      lines: {
        accepted: [{ text: 'Yes!' }],
        rejected: [{ text: 'No.' }],
      },
    },
  ];

  for (let i = 0; i < 200; i++) {
    const verdict = allVerdicts[i % allVerdicts.length];
    const outcome = resolveOutcome(verdict);

    if (!outcome.play) {
      assert.equal(outcome.side, null);
      assert.equal(outcome.allowSharePrompt, false);
      const res = await playVerdictEffects({
        verdict: verdict || 'unknown',
        settings: DEFAULT_SETTINGS,
        themes: themesFixture,
        personas: personasFixture,
      });
      assert.equal(res, null, 'Unknown or invalid verdict must play nothing');
      continue;
    }

    let playedSide = null;
    const mockPlayer = async (_v, sideConfig) => {
      playedSide = sideConfig === themesFixture[0].accepted ? 'accepted' : 'rejected';
    };

    const res = await playVerdictEffects({
      verdict,
      settings: DEFAULT_SETTINGS,
      themes: themesFixture,
      personas: personasFixture,
      player: mockPlayer,
    });

    assert.ok(res, `Valid verdict ${verdict} must produce result`);
    assert.equal(res.outcome.side, outcome.side);
    assert.equal(playedSide, outcome.side, 'Visual side must match outcome side');

    if (outcome.side === 'accepted') {
      assert.equal(outcome.soundPolarity, 'success');
      assert.equal(outcome.voicePolarity, 'success');
      assert.equal(outcome.allowSharePrompt, true);
    } else {
      assert.equal(outcome.soundPolarity, 'failure');
      assert.equal(outcome.voicePolarity, 'failure');
      assert.equal(outcome.allowSharePrompt, false);
    }
  }
});

