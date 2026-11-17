import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateTheme } from '../src/themes/validate.js';
import { buildBackground, fillTemplate, safeColor, FONT_STACKS } from '../src/themes/style.js';
import { pickTheme } from '../src/themes/loader.js';

const presets = readdirSync('themes/presets').filter((f) => f.endsWith('.json')).map((f) =>
  JSON.parse(readFileSync(`themes/presets/${f}`, 'utf8')),
);

test('all shipped themes validate successfully and match index', () => {
  const index = JSON.parse(readFileSync('themes/index.json', 'utf8')).themes;
  assert.deepEqual([...index].sort(), presets.map((t) => t.id).sort());
  for (const t of presets) {
    const v = validateTheme(t);
    assert.ok(v.ok, `${t.id} failed validation: ${v.errors.join(', ')}`);
  }
});

test('huge theme library contains at least 30 themes across varied tags', () => {
  assert.ok(presets.length >= 30, `Expected at least 30 themes, got ${presets.length}`);
  for (const t of presets) {
    assert.ok(t.accepted?.strip?.text?.main, `${t.id} missing accepted text`);
    assert.ok(t.rejected?.strip?.text?.main, `${t.id} missing rejected text`);
    assert.ok(t.accepted?.strip?.background, `${t.id} missing accepted background`);
    assert.ok(t.rejected?.strip?.background, `${t.id} missing rejected background`);
    assert.ok(typeof t.description === 'string' && t.description.length > 0, `${t.id} missing description`);
    assert.ok(Array.isArray(t.tags) && t.tags.length > 0, `${t.id} missing tags`);

    const font = t.accepted.strip.text.font;
    if (font) {
      assert.ok(FONT_STACKS[font], `${t.id} has invalid font stack '${font}'`);
    }
  }
});

test('locked themes are correctly identified and respected by pickTheme', () => {
  const unlockedTheme = { id: 'unlocked-1', name: 'Open', locked: false, accepted: { strip: { text: { main: 'Y' } } } };
  const lockedTheme = { id: 'boss-fight', name: 'Boss', unlock: 'one_shot_hard', locked: true, accepted: { strip: { text: { main: 'B' } } } };
  const pool = [lockedTheme, unlockedTheme];

  // In random mode, locked themes must never be picked if unlocked ones exist
  const randomSettings = { themeMode: 'random' };
  for (let i = 0; i < 20; i++) {
    const picked = pickTheme(pool, randomSettings, 'accepted');
    assert.equal(picked.id, 'unlocked-1');
  }

  // In fixed mode, requesting a locked theme falls back to an unlocked theme
  const fixedLocked = { themeMode: 'fixed', acceptedThemeId: 'boss-fight' };
  const fallback = pickTheme(pool, fixedLocked, 'accepted');
  assert.equal(fallback.id, 'unlocked-1');

  // Once unlocked, it can be chosen
  const unlockedBoss = { ...lockedTheme, locked: false };
  const unlockedPool = [unlockedBoss, unlockedTheme];
  const chosen = pickTheme(unlockedPool, fixedLocked, 'accepted');
  assert.equal(chosen.id, 'boss-fight');
});

test('buildBackground formats gradients and solid colors', () => {
  assert.equal(
    buildBackground({ type: 'gradient', angle: 45, stops: ['#ff0000', '#00ff00'] }),
    'linear-gradient(45deg, #ff0000, #00ff00)',
  );
  assert.equal(buildBackground({ value: '#123456' }), '#123456');
  assert.equal(buildBackground(null), '#222222');
});

test('safeColor preserves valid colors and rejects dangerous strings', () => {
  assert.equal(safeColor('#fff'), '#fff');
  assert.equal(safeColor('rgb(0, 0, 0)'), 'rgb(0, 0, 0)');
  assert.equal(safeColor('a'.repeat(100), '#000'), '#000');
  assert.equal(safeColor(123, '#000'), '#000');
});

test('fillTemplate interpolates keys and falls back to em dash', () => {
  const data = { problem: 'Two Sum', runtimePercentile: 98.7 };
  assert.equal(fillTemplate('{problem} ({runtimePercentile}%)', data), 'Two Sum (98.7%)');
  assert.equal(fillTemplate('{missing}', data), '—');
});

test('pickTheme returns correct theme for fixed and random modes', () => {
  const settings = {
    themeMode: 'fixed',
    acceptedThemeId: 'boss-fight',
    rejectedThemeId: 'cyber-neon',
  };
  assert.equal(pickTheme(presets, settings, 'accepted').id, 'boss-fight');
  assert.equal(pickTheme(presets, settings, 'rejected').id, 'cyber-neon');

  const randomSettings = { themeMode: 'random' };
  const picked = pickTheme(presets, randomSettings, 'accepted');
  assert.ok(presets.some((t) => t.id === picked.id));
});

test('pickTheme supports per-verdict overrides with fallback to rejected theme', () => {
  const settings = {
    themeMode: 'fixed',
    acceptedThemeId: 'anime-studio',
    rejectedThemeId: 'cyber-neon',
    verdictThemes: {
      time_limit: 'synthwave-80s',
      compile_error: 'matrix-green',
    },
  };
  assert.equal(pickTheme(presets, settings, 'rejected', 'time_limit').id, 'synthwave-80s');
  assert.equal(pickTheme(presets, settings, 'rejected', 'compile_error').id, 'matrix-green');
  assert.equal(pickTheme(presets, settings, 'rejected', 'wrong_answer').id, 'cyber-neon');
  assert.equal(pickTheme(presets, settings, 'accepted', 'time_limit').id, 'anime-studio');
});
