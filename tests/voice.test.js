import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { categoriesFor, pickVoiceLine } from '../src/voice/selector.js';
import { validatePersona } from '../src/voice/validate.js';
import { pickVoice } from '../src/voice/tts-match.js';

const personas = readdirSync('voices/personas').map((f) => JSON.parse(readFileSync(`voices/personas/${f}`, 'utf8')));
const byId = (id) => personas.find((p) => p.id === id);

test('all shipped personas are valid and ids match the index', () => {
  const index = JSON.parse(readFileSync('voices/index.json', 'utf8')).personas;
  assert.deepEqual([...index].sort(), personas.map((p) => p.id).sort());
  for (const p of personas) assert.ok(validatePersona(p).ok, `${p.id}: ${validatePersona(p).errors}`);
});

test('personas cover male, female, japanese, and multiple styles', () => {
  assert.ok(personas.some((p) => p.gender === 'male' && p.style === 'deep'));
  assert.ok(personas.some((p) => p.gender === 'female' && p.language === 'en'));
  assert.ok(personas.some((p) => p.language === 'ja' && p.gender === 'male'));
  assert.ok(personas.some((p) => p.language === 'ja' && p.gender === 'female'));
  assert.ok(personas.length >= 12);
});

test('accepted category priority: first try > hard > accepted', () => {
  const cats = categoriesFor('accepted', { attempt: 1, difficulty: 'Hard' }, []);
  assert.deepEqual(cats, ['accepted_first_try', 'accepted_hard', 'accepted']);

  const secondTryHard = categoriesFor('accepted', { attempt: 2, difficulty: 'Hard' }, []);
  assert.deepEqual(secondTryHard, ['accepted_hard', 'accepted']);

  const normalWin = categoriesFor('accepted', { attempt: 3, difficulty: 'Medium' }, []);
  assert.deepEqual(normalWin, ['accepted']);
});

test('rejected categories: mercy first, then verdict-specific, then generic', () => {
  assert.deepEqual(categoriesFor('rejected', { verdict: 'time_limit' }, [{ type: 'mercy' }]), ['mercy', 'rejected_time_limit', 'rejected']);
  assert.deepEqual(categoriesFor('rejected', { verdict: 'wrong_answer', failuresInARow: 5 }, []), ['mercy', 'rejected_wrong_answer', 'rejected']);
});

test('subsequent attempts (attempt > 1) do not trigger first try', () => {
  assert.ok(!categoriesFor('accepted', { attempt: 2 }, []).includes('accepted_first_try'));
});

test('only ticked personas can speak, and fixed mode uses the first one', () => {
  for (let i = 0; i < 30; i++) {
    const r = pickVoiceLine({ personas, selectedIds: ['villain', 'deep-commander'], side: 'accepted', view: {}, effects: [] });
    assert.ok(['villain', 'deep-commander'].includes(r.persona.id));
  }
  const fixed = pickVoiceLine({ personas, selectedIds: ['deep-commander', 'villain'], mode: 'fixed', side: 'accepted', view: {}, effects: [] });
  assert.equal(fixed.persona.id, 'deep-commander');
});

test('never repeats the previous line back to back', () => {
  let last = null;
  for (let i = 0; i < 60; i++) {
    const r = pickVoiceLine({ personas, selectedIds: ['deep-commander'], side: 'accepted', view: {}, effects: [], lastKey: last });
    assert.notEqual(r.key, last);
    last = r.key;
  }
});

test('first try line is chosen when attempt is 1', () => {
  const r = pickVoiceLine({ personas, selectedIds: ['deep-commander'], side: 'accepted', view: { attempt: 1 } });
  assert.equal(r.category, 'accepted_first_try');
});

test('hard line is chosen when difficulty is Hard on attempt 2', () => {
  const r = pickVoiceLine({ personas, selectedIds: ['deep-commander'], side: 'accepted', view: { attempt: 2, difficulty: 'Hard' } });
  assert.equal(r.category, 'accepted_hard');
});

test('falls back to a generic category when the persona lacks the specific one', () => {
  const p = { ...byId('deep-commander'), lines: { accepted: [{ text: 'ok' }], rejected: [{ text: 'no' }] } };
  const r = pickVoiceLine({ personas: [p], selectedIds: [p.id], side: 'accepted', view: { difficulty: 'Hard' }, effects: [] });
  assert.equal(r.category, 'accepted');
});

test('returns null when nothing is selected', () => {
  assert.equal(pickVoiceLine({ personas, selectedIds: [], side: 'accepted', view: {}, effects: [] }), null);
});

test('per-verdict and per-side persona overrides select specified persona', () => {
  // Override for wins
  const rWin = pickVoiceLine({
    personas,
    selectedIds: ['villain', 'deep-commander'],
    side: 'accepted',
    overrides: { accepted: 'calm-announcer', rejected: 'villain' },
    view: { verdict: 'accepted' },
  });
  assert.equal(rWin.persona.id, 'calm-announcer');

  // Override for specific failure verdict (wrong_answer)
  const rWa = pickVoiceLine({
    personas,
    selectedIds: ['deep-commander'],
    side: 'rejected',
    overrides: { accepted: 'calm-announcer', rejected: 'villain', wrong_answer: 'drill-sergeant' },
    view: { verdict: 'wrong_answer' },
  });
  assert.equal(rWa.persona.id, 'drill-sergeant');

  // Falls back to pool when override is null or not found
  const rFallback = pickVoiceLine({
    personas,
    selectedIds: ['deep-commander'],
    side: 'rejected',
    overrides: { accepted: 'calm-announcer', rejected: null },
    view: { verdict: 'time_limit' },
  });
  assert.equal(rFallback.persona.id, 'deep-commander');
});

test('platform voice matching across Windows, macOS, ChromeOS, and Android fixtures', () => {
  // 1. Windows voices fixture
  const windowsVoices = [
    { name: 'Microsoft David Desktop - English (United States)', lang: 'en-US', localService: true },
    { name: 'Microsoft Zira Desktop - English (United States)', lang: 'en-US', localService: true },
    { name: 'Microsoft Haruka - Japanese (Japan)', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Ichiro - Japanese (Japan)', lang: 'ja-JP', localService: true },
    { name: 'Microsoft Heera - Hindi (India)', lang: 'hi-IN', localService: true },
    { name: 'Microsoft Ravi - Hindi (India)', lang: 'hi-IN', localService: true },
    { name: 'Microsoft Sun-Hi - Korean (Korea)', lang: 'ko-KR', localService: true },
    { name: 'Microsoft Alvaro - Spanish (Spain)', lang: 'es-ES', localService: true },
    { name: 'Microsoft Paul - French (France)', lang: 'fr-FR', localService: true },
  ];
  assert.equal(pickVoice(windowsVoices, { lang: 'en-US', gender: 'female' }).name.includes('Zira'), true);
  assert.equal(pickVoice(windowsVoices, { lang: 'en-US', gender: 'male' }).name.includes('David'), true);
  assert.equal(pickVoice(windowsVoices, { lang: 'ja-JP', gender: 'female' }).name.includes('Haruka'), true);
  assert.equal(pickVoice(windowsVoices, { lang: 'ja-JP', gender: 'male' }).name.includes('Ichiro'), true);
  assert.equal(pickVoice(windowsVoices, { lang: 'hi-IN', gender: 'female' }).name.includes('Heera'), true);
  assert.equal(pickVoice(windowsVoices, { lang: 'ko-KR', gender: 'female' }).name.includes('Sun-Hi'), true);

  // 2. macOS voices fixture
  const macVoices = [
    { name: 'Samantha', lang: 'en-US', localService: true },
    { name: 'Alex', lang: 'en-US', localService: true },
    { name: 'Kyoko', lang: 'ja-JP', localService: true },
    { name: 'Otoya', lang: 'ja-JP', localService: true },
    { name: 'Thomas', lang: 'fr-FR', localService: true },
    { name: 'Yuna', lang: 'ko-KR', localService: true },
    { name: 'Jorge', lang: 'es-ES', localService: true },
  ];
  assert.equal(pickVoice(macVoices, { lang: 'ja-JP', gender: 'female', hints: ['kyoko'] }).name, 'Kyoko');
  assert.equal(pickVoice(macVoices, { lang: 'ja-JP', gender: 'male', hints: ['otoya'] }).name, 'Otoya');
  assert.equal(pickVoice(macVoices, { lang: 'en-US', gender: 'male' }).name, 'Alex');
  assert.equal(pickVoice(macVoices, { lang: 'fr-FR', gender: 'male' }).name, 'Thomas');

  // 3. ChromeOS voices fixture
  const chromeOsVoices = [
    { name: 'Google US English', lang: 'en-US', localService: true },
    { name: 'Google UK English Female', lang: 'en-GB', localService: true },
    { name: 'Google UK English Male', lang: 'en-GB', localService: true },
    { name: 'Google 日本語', lang: 'ja-JP', localService: true },
    { name: 'Google हिन्दी', lang: 'hi-IN', localService: true },
    { name: 'Google español', lang: 'es-ES', localService: true },
    { name: 'Google français', lang: 'fr-FR', localService: true },
    { name: 'Google 한국의', lang: 'ko-KR', localService: true },
  ];
  assert.equal(pickVoice(chromeOsVoices, { lang: 'en-GB', gender: 'female' }).name, 'Google UK English Female');
  assert.equal(pickVoice(chromeOsVoices, { lang: 'en-GB', gender: 'male' }).name, 'Google UK English Male');
  assert.equal(pickVoice(chromeOsVoices, { lang: 'ko-KR' }).name, 'Google 한국의');

  // 4. Android voices fixture
  const androidVoices = [
    { name: 'en-us-x-sfg#female', lang: 'en-us', localService: true },
    { name: 'en-us-x-sfg#male', lang: 'en-us', localService: true },
    { name: 'ja-jp-x-htm#female', lang: 'ja-jp', localService: true },
  ];
  assert.equal(pickVoice(androidVoices, { lang: 'en-US', gender: 'female' }).name, 'en-us-x-sfg#female');
  assert.equal(pickVoice(androidVoices, { lang: 'ja-JP', gender: 'female' }).name, 'ja-jp-x-htm#female');
});

test('voice matching: language is mandatory, gender and hints break ties', () => {
  const voices = [
    { name: 'Kyoko', lang: 'ja-JP', localService: true },
    { name: 'Otoya', lang: 'ja-JP', localService: true },
    { name: 'Daniel', lang: 'en-GB', localService: true },
    { name: 'Samantha', lang: 'en-US', localService: true },
  ];
  assert.equal(pickVoice(voices, { lang: 'ja-JP', gender: 'male' }).name, 'Otoya');
  assert.equal(pickVoice(voices, { lang: 'ja-JP', gender: 'female' }).name, 'Kyoko');
  assert.equal(pickVoice(voices, { lang: 'hi-IN' }), null);
  assert.equal(pickVoice(voices, { lang: 'en-US', gender: 'female' }).name, 'Samantha');
  assert.equal(pickVoice([{ name: 'Remote', lang: 'ja-JP', localService: false }], { lang: 'ja-JP', localOnly: true }), null);
});

test('featured expressive personas exist, validate, and have rich lines', () => {
  const personaIds = [
    'sultry-female-uk',
    'sultry-female-japan',
    'sultry-female-korea',
    'sultry-woman-30s',
    'sultry-elder-diva',
    'warm-mommy',
    'warm-mommy-japan',
    'sultry-mommy-uk',
  ];

  for (const id of personaIds) {
    const p = byId(id);
    assert.ok(p, `Persona ${id} must exist`);
    assert.equal(p.featured, true, `${id} must be marked as featured`);
    assert.ok(
      p.tags.includes('charming') || p.tags.includes('velvet') || p.tags.includes('warm'),
      `${id} must include an expressive tag like charming, velvet, or warm`
    );
    assert.ok(typeof p.direction === 'string' && p.direction.length > 10, `${id} must have voice direction`);

    const res = validatePersona(p);
    assert.ok(res.ok, `${id} must pass validation: ${res.errors}`);

    // Verify all active categories are present
    const expectedCats = [
      'accepted', 'accepted_first_try', 'accepted_hard',
      'rejected', 'rejected_wrong_answer', 'rejected_time_limit',
      'rejected_memory_limit', 'rejected_runtime_error', 'rejected_compile_error',
      'mercy',
    ];
    for (const cat of expectedCats) {
      assert.ok(Array.isArray(p.lines[cat]) && p.lines[cat].length > 0, `${id} must have lines for ${cat}`);
    }
  }
});

test('featured personas sort before all others in a stable order', () => {
  const sorted = [...personas].sort((a, b) => {
    const aFeat = Boolean(a.featured);
    const bFeat = Boolean(b.featured);
    if (aFeat && !bFeat) return -1;
    if (!aFeat && bFeat) return 1;
    return 0;
  });

  const featured = sorted.filter((p) => p.featured);
  assert.equal(featured.length, 8);
  // Verify first 8 items are all featured
  for (let i = 0; i < 8; i++) {
    assert.equal(sorted[i].featured, true, `Item ${i} should be featured`);
  }
  // Verify remaining items are unfeatured
  for (let i = 8; i < sorted.length; i++) {
    assert.equal(Boolean(sorted[i].featured), false, `Item ${i} should not be featured`);
  }
});

test('british-female-natural exists, validates, and has rich lines with unique ids', () => {
  const p = byId('british-female-natural');
  assert.ok(p, 'british-female-natural persona must exist');
  assert.equal(p.name, 'British Woman');
  assert.equal(p.gender, 'female');
  assert.equal(p.language, 'en');
  assert.equal(p.tts.lang, 'en-GB');
  assert.equal(p.tts.pitch, 1.0);
  assert.equal(p.tts.rate, 0.95);

  const seenIds = new Set();
  const expectedCats = [
    'accepted', 'accepted_first_try', 'accepted_hard',
    'rejected', 'rejected_wrong_answer', 'rejected_time_limit',
    'rejected_memory_limit', 'rejected_runtime_error', 'rejected_compile_error',
    'mercy',
  ];

  for (const cat of expectedCats) {
    assert.ok(Array.isArray(p.lines[cat]) && p.lines[cat].length >= 3, `Must have >= 3 lines for ${cat}`);
    for (const line of p.lines[cat]) {
      assert.ok(line.id, 'Line must have an id');
      assert.ok(!seenIds.has(line.id), `Duplicate line id found: ${line.id}`);
      seenIds.add(line.id);
      assert.ok(line.text.length > 5 && line.text.length < 150, `Line length sanity failed: ${line.text}`);
    }
  }
});

test('TTS quality ranking prioritizes Natural/Neural voices and deprioritizes robotic synthesizers', () => {
  // Edge / Windows fixture with Natural voices vs old Desktop voices
  const edgeVoices = [
    { name: 'Microsoft Hazel Desktop - English (Great Britain)', lang: 'en-GB', localService: true },
    { name: 'Microsoft George Desktop - English (Great Britain)', lang: 'en-GB', localService: true },
    { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
    { name: 'Microsoft Libby Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
  ];
  const pickedEdge = pickVoice(edgeVoices, { lang: 'en-GB', gender: 'female', hints: ['Sonia', 'Libby'] });
  assert.ok(pickedEdge.name.includes('Natural'), 'Should pick Natural online voice over Hazel Desktop');

  // Linux fixture with eSpeak vs Google Chrome
  const linuxVoices = [
    { name: 'eSpeak English (Great Britain)', lang: 'en-GB', localService: true },
    { name: 'Google UK English Female', lang: 'en-GB', localService: true },
    { name: 'festival-en-gb', lang: 'en-GB', localService: true },
  ];
  const pickedLinux = pickVoice(linuxVoices, { lang: 'en-GB', gender: 'female' });
  assert.equal(pickedLinux.name, 'Google UK English Female');

  // macOS fixture with Enhanced / Siri voices vs compact
  const macVoices = [
    { name: 'Serena (Enhanced)', lang: 'en-GB', localService: true },
    { name: 'Kate (Compact)', lang: 'en-GB', localService: true },
  ];
  const pickedMac = pickVoice(macVoices, { lang: 'en-GB', gender: 'female', hints: ['Serena'] });
  assert.equal(pickedMac.name, 'Serena (Enhanced)');

  // Android fixture
  const androidVoices = [
    { name: 'Google English UK', lang: 'en-GB', localService: true },
    { name: 'Android TTS compact', lang: 'en-GB', localService: true },
  ];
  const pickedAndroid = pickVoice(androidVoices, { lang: 'en-GB', gender: 'female' });
  assert.equal(pickedAndroid.name, 'Google English UK');
});
