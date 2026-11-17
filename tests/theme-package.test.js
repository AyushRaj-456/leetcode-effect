import test from 'node:test';
import assert from 'node:assert/strict';

// Set up mock chrome storage before importing storage-dependent modules
const mockLocalStorage = {
  settings: {
    customThemes: [],
  },
};

globalThis.chrome = {
  storage: {
    local: {
      get: (keys, cb) => {
        if (typeof keys === 'string') {
          cb({ [keys]: mockLocalStorage[keys] });
        } else {
          const res = {};
          const list = Array.isArray(keys) ? keys : Object.keys(keys);
          for (const k of list) {
            res[k] = mockLocalStorage[k];
          }
          cb(res);
        }
      },
      set: (items, cb) => {
        Object.assign(mockLocalStorage, items);
        if (cb) cb();
      },
      _store: mockLocalStorage,
    },
    sync: {
      get: (keys, cb) => cb({}),
      set: (items, cb) => { if (cb) cb(); },
    },
    onChanged: {
      addListener: () => {},
    },
  },
};

import {
  exportTheme,
  exportThemePack,
  importThemeFile,
  installImportedTheme,
} from '../src/themes/package.js';

import { createBlankTheme } from '../src/themes/studio.js';

test('exportTheme prepares theme for download and generates .lcfx.json', async () => {
  const theme = createBlankTheme('my-test-theme', 'My Test Theme');
  theme.id = 'my-test-theme';

  const res = await exportTheme(theme, { includeMedia: false });
  assert.equal(res.ok, true);
  assert.equal(res.filename, 'my-test-theme.lcfx.json');
  assert.equal(typeof res.json, 'string');

  const parsed = JSON.parse(res.json);
  assert.equal(parsed.id, 'my-test-theme');
  assert.equal(parsed.name, 'My Test Theme');
});

test('exportTheme validates theme input and rejects invalid theme objects', async () => {
  await assert.rejects(async () => {
    await exportTheme(null);
  }, /Invalid theme object/);

  await assert.rejects(async () => {
    await exportTheme('not-a-theme');
  }, /Invalid theme object/);
});

test('exportThemePack exports multiple themes in single bundle', async () => {
  const t1 = createBlankTheme('Theme 1');
  t1.id = 'theme-1';
  const t2 = createBlankTheme('Theme 2');
  t2.id = 'theme-2';

  const pack = await exportThemePack([t1, t2], { packName: 'My Awesome Pack', includeMedia: false });
  assert.equal(pack.ok, true);
  assert.equal(pack.filename, 'leetcode-effects-pack.lcfx-pack.json');

  const parsed = JSON.parse(pack.json);
  assert.equal(parsed.type, 'theme-pack');
  assert.equal(parsed.name, 'My Awesome Pack');
  assert.equal(parsed.themes.length, 2);
  assert.equal(parsed.themes[0].id, 'theme-1');
  assert.equal(parsed.themes[1].id, 'theme-2');
});

test('exportThemePack rejects empty theme array', async () => {
  await assert.rejects(async () => {
    await exportThemePack([]);
  }, /Theme list is empty/);
});

test('importThemeFile parses and verifies incoming theme files', () => {
  const theme = createBlankTheme('Imported Theme');
  theme.id = 'imported-theme';
  const jsonStr = JSON.stringify(theme);

  const res = importThemeFile(jsonStr);
  assert.equal(res.ok, true);
  assert.equal(res.type, 'single');
  assert.equal(res.theme.id, 'imported-theme');

  // Pack file parsing
  const packJson = JSON.stringify({
    schema: 1,
    type: 'theme-pack',
    name: 'Test Pack',
    themes: [theme],
  });
  const packRes = importThemeFile(packJson);
  assert.equal(packRes.ok, true);
  assert.equal(packRes.type, 'pack');
  assert.equal(packRes.themes.length, 1);

  // Invalid JSON
  const invalidRes = importThemeFile('{ invalid json');
  assert.equal(invalidRes.ok, false);
  assert.ok(invalidRes.errors?.length > 0);

  // Empty or non-string inputs
  assert.equal(importThemeFile('').ok, false);
  assert.equal(importThemeFile('   ').ok, false);
  assert.equal(importThemeFile(null).ok, false);

  // Non-object JSON
  assert.equal(importThemeFile('42').ok, false);
  assert.equal(importThemeFile('"just a string"').ok, false);

  // Schema validation failure on imported theme
  const invalidTheme = createBlankTheme('bad-theme', 'Bad Theme');
  invalidTheme.accepted.strip.accentColor = 'invalid<script>';
  const valRes = importThemeFile(JSON.stringify(invalidTheme));
  assert.equal(valRes.ok, false);
  assert.ok(valRes.errors?.length > 0);
});

test('installImportedTheme installs theme into storage and handles replace collision', async () => {
  mockLocalStorage.settings.customThemes = [];

  const theme1 = createBlankTheme('alpha', 'Alpha');
  theme1.id = 'alpha';

  // 1. Initial install
  const ins1 = await installImportedTheme(theme1);
  assert.equal(ins1.ok, true);
  assert.equal(mockLocalStorage.settings.customThemes.length, 1);
  assert.equal(mockLocalStorage.settings.customThemes[0].id, 'alpha');

  // 2. Collision with 'replace' strategy
  const updatedTheme1 = createBlankTheme('alpha', 'Alpha Updated');
  updatedTheme1.id = 'alpha';
  const ins2 = await installImportedTheme(updatedTheme1, { collisionStrategy: 'replace' });
  assert.equal(ins2.ok, true);
  assert.equal(mockLocalStorage.settings.customThemes.length, 1);
  assert.equal(mockLocalStorage.settings.customThemes[0].name, 'Alpha Updated');

  // 3. Collision with 'keep-both' strategy
  const duplicateTheme = createBlankTheme('alpha', 'Alpha');
  duplicateTheme.id = 'alpha';
  const ins3 = await installImportedTheme(duplicateTheme, { collisionStrategy: 'keep-both' });
  assert.equal(ins3.ok, true);
  assert.equal(mockLocalStorage.settings.customThemes.length, 2);
  assert.equal(mockLocalStorage.settings.customThemes[1].id, 'alpha-copy');
  assert.ok(mockLocalStorage.settings.customThemes[1].name.includes('(Imported)'));
});
