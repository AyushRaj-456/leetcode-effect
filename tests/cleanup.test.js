import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanupLegacyData } from '../src/shared/storage.js';

test('cleanupLegacyData deletes saved game state and dead settings keys while preserving user customizations', async () => {
  const localStore = {
    state: { xp: 1250, level: 5, streak: 8, achievements: ['first_blood'] },
    stateBackup: { state: { xp: 1200 }, timestamp: Date.now() },
    compactSync: { xp: 1250, level: 5 },
    lastWin: { problem: 'Two Sum', difficulty: 'Easy' },
    settings: {
      acceptedThemeId: 'blood-moon',
      volume: 0.65,
      muted: true,
      customThemes: [{ id: 'my-custom-theme', name: 'My Theme' }],
      customPersonas: [{ id: 'my-persona', name: 'My Voice' }],
      showBanners: true,
      showHud: true,
      hudPosition: { x: 50, y: 100 },
      syncProgress: true,
    },
  };

  const syncStore = {
    compactSync: { xp: 1250 },
  };

  globalThis.chrome = {
    runtime: {},
    storage: {
      local: {
        get: (key, cb) => cb({ [key]: localStore[key] }),
        set: (obj, cb) => {
          Object.assign(localStore, obj);
          cb?.();
        },
        remove: (keys, cb) => {
          const arr = Array.isArray(keys) ? keys : [keys];
          for (const k of arr) {
            delete localStore[k];
          }
          cb?.();
        },
      },
      sync: {
        remove: (key, cb) => {
          delete syncStore[key];
          cb?.();
        },
      },
    },
  };

  // Run cleanupLegacyData
  await cleanupLegacyData();

  // 1. Dead keys removed from local storage
  assert.equal('state' in localStore, false);
  assert.equal('stateBackup' in localStore, false);
  assert.equal('compactSync' in localStore, false);

  // 2. Dead keys stripped from settings
  assert.equal('showBanners' in localStore.settings, false);
  assert.equal('showHud' in localStore.settings, false);
  assert.equal('hudPosition' in localStore.settings, false);
  assert.equal('syncProgress' in localStore.settings, false);

  // 3. User customizations preserved intact
  assert.equal(localStore.settings.acceptedThemeId, 'blood-moon');
  assert.equal(localStore.settings.volume, 0.65);
  assert.equal(localStore.settings.muted, true);
  assert.equal(localStore.settings.customThemes.length, 1);
  assert.equal(localStore.settings.customPersonas.length, 1);
  assert.deepEqual(localStore.lastWin, { problem: 'Two Sum', difficulty: 'Easy' });

  // 4. Compact sync removed from cloud sync
  assert.equal('compactSync' in syncStore, false);

  // 5. Idempotent: running again causes no changes or errors
  await cleanupLegacyData();
  assert.equal(localStore.settings.acceptedThemeId, 'blood-moon');
  assert.equal(localStore.settings.customThemes.length, 1);

  delete globalThis.chrome;
});
