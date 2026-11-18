import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTheme, safeSanitizeTheme, ALLOWED_SCENE_ENGINES } from '../src/themes/validate.js';

const BASE_VALID_THEME = {
  schema: 1,
  id: 'test-theme',
  name: 'Test Theme',
  accepted: {
    strip: {
      text: { main: 'WIN' },
      background: { type: 'solid', value: '#10b981' },
    },
  },
  rejected: {
    strip: {
      text: { main: 'LOSS' },
      background: { type: 'solid', value: '#ef4444' },
    },
  },
};

test('Old themes without scene still validate cleanly with schema 1', () => {
  const res = validateTheme(BASE_VALID_THEME);
  assert.equal(res.ok, true, res.errors.join('; '));
});

test('Themes with schema 1.1 and declarative scene validate cleanly', () => {
  const theme = {
    ...BASE_VALID_THEME,
    schema: 1.1,
    scene: {
      engine: 'rocket',
      intensity: 0.9,
    },
  };
  const res = validateTheme(theme);
  assert.equal(res.ok, true, res.errors.join('; '));
});

test('All ALLOWED_SCENE_ENGINES are recognized', () => {
  assert.equal(ALLOWED_SCENE_ENGINES.has('rocket'), true);
  assert.equal(ALLOWED_SCENE_ENGINES.has('thunderstorm'), true);
  assert.equal(ALLOWED_SCENE_ENGINES.has('neon-coast-sunset'), true);
  assert.equal(ALLOWED_SCENE_ENGINES.has('getaway-drive'), true);
  assert.equal(ALLOWED_SCENE_ENGINES.has('none'), true);

  for (const engine of ALLOWED_SCENE_ENGINES) {
    const t = {
      ...BASE_VALID_THEME,
      schema: 1.1,
      scene: { engine },
    };
    const res = validateTheme(t);
    assert.equal(res.ok, true, `Engine ${engine} failed: ` + res.errors.join('; '));
  }
});

test('Invalid scene engine or malicious script tags in scene are rejected', () => {
  const badEngine = {
    ...BASE_VALID_THEME,
    schema: 1.1,
    scene: { engine: 'malicious/engine-with-slashes' },
  };
  assert.equal(validateTheme(badEngine).ok, false);

  const scriptInject = {
    ...BASE_VALID_THEME,
    schema: 1.1,
    scene: {
      engine: 'rocket',
      preset: '<script>alert(1)</script>',
    },
  };
  assert.equal(validateTheme(scriptInject).ok, false);

  const urlInject = {
    ...BASE_VALID_THEME,
    schema: 1.1,
    scene: {
      engine: 'rocket',
      remoteSource: 'https://evil.com/payload.js',
    },
  };
  assert.equal(validateTheme(urlInject).ok, false);
});

test('safeSanitizeTheme copies valid scene and motion while dropping prototype pollution', () => {
  const raw = {
    ...BASE_VALID_THEME,
    schema: 1.1,
    scene: {
      engine: 'thunderstorm',
      intensity: 0.8,
    },
    accepted: {
      ...BASE_VALID_THEME.accepted,
      motion: {
        particles: 'rain',
        density: 1.2,
      },
    },
    __proto__: { evil: true },
    polluted: 'drop-me',
  };

  const clean = safeSanitizeTheme(raw);
  assert.equal(clean.schema, 1.1);
  assert.equal(clean.scene.engine, 'thunderstorm');
  assert.equal(clean.scene.intensity, 0.8);
  assert.equal(clean.accepted.motion.particles, 'rain');
  assert.equal(clean.polluted, undefined);
  assert.equal(Object.prototype.evil, undefined);
});
