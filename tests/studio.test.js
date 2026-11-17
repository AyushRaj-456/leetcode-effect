import test from 'node:test';
import assert from 'node:assert/strict';
import { generateThemeId, cloneTheme, createBlankTheme, HistoryStack, findOrphanedAssets } from '../src/themes/studio.js';
import { validateTheme } from '../src/themes/validate.js';

test('generateThemeId produces clean, unique, and valid theme IDs', () => {
  assert.equal(generateThemeId('Neon Cyber Blast'), 'neon-cyber-blast');
  assert.equal(generateThemeId('Special!! Symbols & More @@'), 'special-symbols-more');
  assert.equal(generateThemeId('A'), 'custom-theme');
  assert.equal(generateThemeId(''), 'custom-theme');

  const existing = ['my-theme', 'my-theme-2', 'super-fast'];
  assert.equal(generateThemeId('My Theme', existing), 'my-theme-3');
  assert.equal(generateThemeId('Super Fast', existing), 'super-fast-2');
  assert.equal(generateThemeId('Brand New Theme', existing), 'brand-new-theme');

  // Verify it satisfies regex /^[a-z0-9-]{2,40}$/
  const longName = 'This is an extremely long theme name that exceeds the character limit';
  const slug = generateThemeId(longName, []);
  assert.ok(/^[a-z0-9-]{2,40}$/.test(slug));
  assert.ok(slug.length <= 40);
});

test('createBlankTheme creates a theme that passes validateTheme', () => {
  const blank = createBlankTheme('test-theme', 'Test Theme');
  const v = validateTheme(blank);
  assert.ok(v.ok, `Validation failed: ${v.errors.join('; ')}`);
  assert.equal(blank.id, 'test-theme');
  assert.equal(blank.name, 'Test Theme');
  assert.ok(blank.accepted.strip.text.main);
  assert.ok(blank.rejected.strip.text.main);
});

test('cloneTheme produces an independent deep copy', () => {
  const original = createBlankTheme('theme-a', 'Theme A');
  const copy = cloneTheme(original);
  assert.deepEqual(copy, original);

  copy.name = 'Modified Name';
  copy.accepted.strip.text.main = 'Changed!';
  assert.notEqual(copy.name, original.name);
  assert.notEqual(copy.accepted.strip.text.main, original.accepted.strip.text.main);
});

test('HistoryStack correctly tracks undo and redo states', () => {
  const t1 = createBlankTheme('t1', 'Step 1');
  const stack = new HistoryStack(t1, 5);

  assert.equal(stack.canUndo(), false);
  assert.equal(stack.canRedo(), false);
  assert.equal(stack.current().name, 'Step 1');

  const t2 = { ...t1, name: 'Step 2' };
  stack.push(t2);
  assert.equal(stack.canUndo(), true);
  assert.equal(stack.canRedo(), false);
  assert.equal(stack.current().name, 'Step 2');

  const t3 = { ...t1, name: 'Step 3' };
  stack.push(t3);
  assert.equal(stack.current().name, 'Step 3');

  // Undo to Step 2
  const undone = stack.undo();
  assert.equal(undone.name, 'Step 2');
  assert.equal(stack.current().name, 'Step 2');
  assert.equal(stack.canUndo(), true);
  assert.equal(stack.canRedo(), true);

  // Redo to Step 3
  const redone = stack.redo();
  assert.equal(redone.name, 'Step 3');
  assert.equal(stack.canRedo(), false);

  // Undo and push branches history (dropping redo)
  stack.undo(); // back to Step 2
  const t4 = { ...t1, name: 'Step 4' };
  stack.push(t4);
  assert.equal(stack.canRedo(), false);
  assert.equal(stack.current().name, 'Step 4');
});

test('findOrphanedAssets identifies unreferenced IndexedDB assets', () => {
  const deleted = {
    id: 'del',
    accepted: { strip: { image: { src: 'idb:asset-1' } } },
    rejected: { strip: { image: { src: 'idb:asset-2' } } },
  };

  const remaining = [
    {
      id: 'keep-1',
      accepted: { strip: { image: { src: 'idb:asset-1' } } }, // shares asset-1
      rejected: { strip: { image: { src: 'assets/images/trophy.svg' } } },
    },
    {
      id: 'keep-2',
      accepted: { strip: { image: null } },
      rejected: { strip: { image: { src: 'idb:asset-3' } } },
    },
  ];

  const orphaned = findOrphanedAssets(deleted, remaining);
  assert.deepEqual(orphaned, ['idb:asset-2']);
});

test('findOrphanedAssets tracks audio sources and respects preserved refs', () => {
  const deleted = {
    id: 'del-sound',
    accepted: {
      strip: { image: { src: 'idb:img-1' } },
      sound: { sources: ['idb:snd-1', { src: 'idb:snd-2', start: 0, end: 1 }] },
    },
    rejected: {
      strip: { image: null },
      sound: { sources: ['idb:snd-3'] },
    },
  };

  const remaining = [
    {
      id: 'keep',
      accepted: {
        strip: { image: { src: 'idb:img-1' } },
        sound: { sources: ['idb:snd-1'] },
      },
      rejected: { sound: { sources: ['builtin:defeat-down'] } },
    },
  ];

  // Without preservedRefs, snd-2 and snd-3 are orphaned
  const orphaned = findOrphanedAssets(deleted, remaining);
  assert.deepEqual(orphaned.sort(), ['idb:snd-2', 'idb:snd-3'].sort());

  // With preservedRefs including snd-2 (e.g. in custom sounds library), only snd-3 is orphaned
  const preserved = ['idb:snd-2'];
  const orphanedWithPreserved = findOrphanedAssets(deleted, remaining, preserved);
  assert.deepEqual(orphanedWithPreserved, ['idb:snd-3']);
});
