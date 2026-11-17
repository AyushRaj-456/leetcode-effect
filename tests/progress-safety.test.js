import test from 'node:test';
import assert from 'node:assert/strict';

// Set up mock chrome storage before importing storage.js
const mockLocalStorage = {};
const mockSyncStorage = {};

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
      get: (keys, cb) => {
        if (typeof keys === 'string') {
          cb({ [keys]: mockSyncStorage[keys] });
        } else {
          const res = {};
          const list = Array.isArray(keys) ? keys : Object.keys(keys);
          for (const k of list) {
            res[k] = mockSyncStorage[k];
          }
          cb(res);
        }
      },
      set: (items, cb) => {
        Object.assign(mockSyncStorage, items);
        if (cb) cb();
      },
      _store: mockSyncStorage,
    },
    onChanged: {
      addListener: () => {},
    },
  },
};

import {
  computeChecksum,
  exportProgressFile,
  importProgressFile,
  mergeStates,
  createCompactSyncState,
  mergeCompactSyncState,
} from '../src/shared/progress-backup.js';

import {
  getState,
  saveState,
  saveSettings,
  saveStateBackup,
  getStateBackup,
  restoreStateBackup,
  clearStateBackup,
  pullSyncState,
} from '../src/shared/storage.js';

import { createInitialState } from '../src/engine/engine.js';

test('computeChecksum generates deterministic checksum and ignores existing checksum property', async () => {
  const payload1 = {
    version: 1,
    schemaVersion: 2,
    state: { xp: 500, level: 3 },
  };
  const payload2 = {
    schemaVersion: 2,
    version: 1,
    state: { xp: 500, level: 3 },
    checksum: 'should-be-ignored-12345',
  };

  const hash1 = await computeChecksum(payload1);
  const hash2 = await computeChecksum(payload2);

  assert.equal(typeof hash1, 'string');
  assert.ok(hash1.length >= 16);
  assert.equal(hash1, hash2, 'Checksum should match regardless of property order or existing checksum');
});

test('exportProgressFile produces versioned, checksummed JSON string', async () => {
  const state = createInitialState();
  state.xp = 1250;
  state.level = 5;
  state.streak = 4;
  state.bestStreak = 7;
  state.solved['two-sum'] = { at: 1000, attempts: 1, difficulty: 'Easy' };

  const json = await exportProgressFile(state);
  assert.equal(typeof json, 'string');

  const parsed = JSON.parse(json);
  assert.equal(parsed.version, 1);
  assert.equal(parsed.schemaVersion, 2);
  assert.ok(parsed.exportedAt);
  assert.ok(parsed.checksum);
  assert.equal(parsed.state.xp, 1250);
  assert.equal(parsed.state.streak, 4);
  assert.ok(parsed.state.solved['two-sum']);
});

test('importProgressFile parses valid export and validates checksum', async () => {
  const state = createInitialState();
  state.xp = 800;
  state.streak = 3;
  state.solved['valid-anagram'] = { at: 2000, attempts: 2, difficulty: 'Easy' };

  const json = await exportProgressFile(state);
  const imported = await importProgressFile(json);

  assert.equal(imported.xp, 800);
  assert.equal(imported.streak, 3);
  assert.ok(imported.solved['valid-anagram']);
  assert.equal(imported.counters.totalSolved, 1);
});

test('importProgressFile rejects corrupted, tampered, or invalid JSON', async () => {
  // Empty content
  await assert.rejects(async () => {
    await importProgressFile('');
  }, /empty or invalid content/);

  // Invalid JSON syntax
  await assert.rejects(async () => {
    await importProgressFile('{ not json }');
  }, /invalid JSON format/);

  // Array root instead of object
  await assert.rejects(async () => {
    await importProgressFile('[]');
  }, /root content must be an object/);

  // Missing required state metrics
  await assert.rejects(async () => {
    await importProgressFile(JSON.stringify({ hello: 'world' }));
  }, /missing required progression metrics/);

  // Tampered file (modified XP but preserved original checksum)
  const validState = createInitialState();
  validState.xp = 300;
  const validJson = await exportProgressFile(validState);
  const tamperedObj = JSON.parse(validJson);
  tamperedObj.state.xp = 999999; // tampered!
  const tamperedJson = JSON.stringify(tamperedObj);

  await assert.rejects(async () => {
    await importProgressFile(tamperedJson);
  }, /checksum mismatch/);
});

test('importProgressFile migrates older legacy state without losing data', async () => {
  const legacyPayload = {
    version: 1,
    schemaVersion: 1,
    state: {
      xp: 450,
      level: 2,
      streak: 2,
      solved: {
        'reverse-string': { at: 100, attempts: 1, difficulty: 'Easy' },
      },
      counters: {
        totalSolved: 1,
        totalFailures: 2,
        failuresInRow: 0,
      },
    },
  };
  legacyPayload.checksum = await computeChecksum(legacyPayload);
  const json = JSON.stringify(legacyPayload);

  const imported = await importProgressFile(json);
  assert.equal(imported.schemaVersion, 2);
  assert.equal(imported.xp, 450);
  assert.ok(imported.solved['reverse-string']);
  assert.ok(Array.isArray(imported.achievements));
  assert.ok(imported.counters.byDifficulty);
});

test('mergeStates reconciles concurrent state changes without XP loss', () => {
  const base = createInitialState();
  base.xp = 1000;
  base.level = 4;
  base.streak = 2;
  base.bestStreak = 2;
  base.solved['two-sum'] = { at: 1000, attempts: 1, difficulty: 'Easy' };
  base.processedSubmissionIds = [101];

  // Tab A solved "add-two-numbers" (+160 XP)
  const tabA = structuredClone(base);
  tabA._baseXp = 1000;
  tabA.xp = 1160;
  tabA.streak = 3;
  tabA.bestStreak = 3;
  tabA.solved['add-two-numbers'] = { at: 2000, attempts: 1, difficulty: 'Medium' };
  tabA.processedSubmissionIds.push(102);

  // Tab B concurrently solved "3sum" (+180 XP)
  const tabB = structuredClone(base);
  tabB._baseXp = 1000;
  tabB.xp = 1180;
  tabB.streak = 3;
  tabB.bestStreak = 3;
  tabB.solved['3sum'] = { at: 2050, attempts: 1, difficulty: 'Medium' };
  tabB.processedSubmissionIds.push(103);

  // Merge Tab B into Tab A
  const merged = mergeStates(tabA, tabB);

  // Both submissions and solves are preserved
  assert.ok(merged.solved['two-sum']);
  assert.ok(merged.solved['add-two-numbers']);
  assert.ok(merged.solved['3sum']);
  assert.deepEqual(merged.processedSubmissionIds.sort(), [101, 102, 103]);

  // XP is accumulated: 1160 + (1180 - 1000) = 1340
  assert.equal(merged.xp, 1340);
  assert.equal(merged.counters.totalSolved, 3);
});

test('createCompactSyncState stays well under the 8 KB per-item limit', () => {
  const state = createInitialState();
  state.xp = 25000;
  state.level = 28;
  state.streak = 12;
  state.bestStreak = 15;

  // Simulate 150 solved problem slugs
  for (let i = 0; i < 150; i++) {
    state.solved[`problem-slug-number-${i}-longest-common-subsequence`] = {
      at: Date.now(),
      attempts: 1,
      difficulty: i % 3 === 0 ? 'Easy' : i % 3 === 1 ? 'Medium' : 'Hard',
    };
  }

  const compact = createCompactSyncState(state);
  const json = JSON.stringify(compact);
  const byteLength = new TextEncoder().encode(json).length;

  assert.equal(compact.schemaVersion, 2);
  assert.equal(compact.solvedSlugs.length, 150);
  // Must be strictly below 8192 bytes (8 KB chrome.storage.sync per-item quota)
  assert.ok(byteLength < 8000, `Compact sync size (${byteLength} bytes) must be < 8000 bytes`);
});

test('mergeCompactSyncState resolves conflicts keeping higher XP', () => {
  const local = createInitialState();
  local.xp = 2000;
  local.level = 6;
  local.streak = 2;
  local.bestStreak = 5;
  local.solved['problem-a'] = { at: 100, attempts: 1, difficulty: 'Easy' };

  // Sync state has higher XP (cloud device has more progress)
  const syncHigher = {
    schemaVersion: 2,
    xp: 3500,
    level: 9,
    streak: 6,
    bestStreak: 8,
    solvedSlugs: ['problem-a', 'problem-b', 'problem-c'],
    updatedAt: Date.now(),
  };

  const merged = mergeCompactSyncState(local, syncHigher);
  assert.equal(merged.xp, 3500);
  assert.equal(merged.level, 9);
  assert.equal(merged.streak, 6);
  assert.equal(merged.bestStreak, 8);
  assert.ok(merged.solved['problem-a']);
  assert.ok(merged.solved['problem-b']);
  assert.ok(merged.solved['problem-c']);
  assert.equal(merged.counters.totalSolved, 3);

  // If local has higher XP, sync lower is ignored
  const syncLower = {
    schemaVersion: 2,
    xp: 1500,
    level: 4,
    streak: 1,
    bestStreak: 3,
    solvedSlugs: ['problem-x'],
    updatedAt: Date.now(),
  };

  const preserved = mergeCompactSyncState(merged, syncLower);
  assert.equal(preserved.xp, 3500);
  assert.equal(preserved.level, 9);
  assert.equal(preserved.solved['problem-x'], undefined);
});

test('saveState serialize writes with sequence tracking and merges cross-tab conflicts', async () => {
  // Reset store
  for (const k of Object.keys(mockLocalStorage)) delete mockLocalStorage[k];

  // 1. Initial save
  const s1 = createInitialState();
  s1.xp = 100;
  const saved1 = await saveState(s1);
  assert.equal(saved1._writeSeq, 1);

  // 2. Sequential save from same tab
  saved1.xp = 200;
  const saved2 = await saveState(saved1);
  assert.equal(saved2._writeSeq, 2);

  // 3. Concurrent tab conflict: Tab B had s1 (expectedSeq = 1), but storage is now at _writeSeq = 2
  const tabBState = structuredClone(s1);
  tabBState._baseXp = 100;
  tabBState.xp = 250; // gained +150 XP on tab B
  tabBState._writeSeq = 1; // outdated sequence!
  tabBState.solved['concurrent-problem'] = { at: 1234, attempts: 1, difficulty: 'Medium' };

  const resolved = await saveState(tabBState);
  // Merged: 200 (from tab A) + 150 (delta from tab B) = 350
  assert.equal(resolved.xp, 350);
  assert.ok(resolved.solved['concurrent-problem']);
  assert.ok(resolved._writeSeq >= 3);
});

test('10-minute backup creation, retrieval, and expiration', async () => {
  for (const k of Object.keys(mockLocalStorage)) delete mockLocalStorage[k];

  const state = createInitialState();
  state.xp = 1200;
  state.streak = 5;

  // Save backup
  await saveStateBackup(state, 'reset');

  // Immediate retrieval returns valid backup
  const b1 = await getStateBackup();
  assert.ok(b1);
  assert.equal(b1.reason, 'reset');
  assert.equal(b1.state.xp, 1200);

  // Backup 5 minutes ago is still valid
  mockLocalStorage.stateBackup.timestamp = Date.now() - 5 * 60 * 1000;
  const b2 = await getStateBackup();
  assert.ok(b2);
  assert.equal(b2.state.xp, 1200);

  // Backup 11 minutes ago is expired and cleaned up
  mockLocalStorage.stateBackup.timestamp = Date.now() - 11 * 60 * 1000;
  const bExpired = await getStateBackup();
  assert.equal(bExpired, null);
  assert.equal(mockLocalStorage.stateBackup, null);

  // Test restoreStateBackup restores previous state and clears backup
  const oldState = createInitialState();
  oldState.xp = 999;
  await saveStateBackup(oldState, 'import');
  assert.ok(await getStateBackup());

  const restored = await restoreStateBackup();
  assert.equal(restored.xp, 999);
  assert.equal(await getStateBackup(), null);
  const current = await getState();
  assert.equal(current.xp, 999);

  // Test clearStateBackup explicitly
  await saveStateBackup(oldState, 'manual');
  assert.ok(await getStateBackup());
  await clearStateBackup();
  assert.equal(await getStateBackup(), null);
});

test('pullSyncState pulls cloud mirror when syncProgress is enabled and sync XP is higher', async () => {
  for (const k of Object.keys(mockLocalStorage)) delete mockLocalStorage[k];
  for (const k of Object.keys(mockSyncStorage)) delete mockSyncStorage[k];

  const localState = createInitialState();
  localState.xp = 500;
  await saveState(localState);

  // Cloud has higher XP
  mockSyncStorage.compactSync = {
    schemaVersion: 2,
    xp: 2200,
    level: 7,
    streak: 4,
    bestStreak: 6,
    solvedSlugs: ['cloud-solved-1', 'cloud-solved-2'],
    updatedAt: Date.now(),
  };

  // When syncProgress is false (default), pullSyncState does nothing
  await saveSettings({ syncProgress: false });
  const pullDisabled = await pullSyncState();
  assert.equal(pullDisabled, null);
  assert.equal((await getState()).xp, 500);

  // When syncProgress is true, pullSyncState updates local state
  await saveSettings({ syncProgress: true });
  const pullEnabled = await pullSyncState();
  assert.ok(pullEnabled);
  assert.equal(pullEnabled.xp, 2200);
  assert.ok(pullEnabled.solved['cloud-solved-1']);
  assert.equal((await getState()).xp, 2200);
});
