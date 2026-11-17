import { createInitialState, migrateState } from '../engine/engine.js';
import {
  mergeStates,
  createCompactSyncState,
  mergeCompactSyncState,
} from './progress-backup.js';

export const DEFAULT_SETTINGS = {
  enabled: true,
  muted: false,
  volume: 0.8,
  reducedMotion: false,
  durationScale: 1,
  showBanners: true,
  themeMode: 'fixed',            // 'fixed' | 'random'
  acceptedThemeId: 'anime-studio',
  rejectedThemeId: 'anime-studio',
  verdictThemes: {},             // per-verdict theme overrides: { [verdict]: themeId }
  verdictSounds: {},             // per-verdict sound overrides: { [verdict]: soundSource }
  voiceEnabled: true,
  voiceMode: 'random',           // 'random' among ticked personas | 'fixed' (first ticked)
  voiceIds: ['deep-commander'],  // ticked persona ids
  voiceLayering: 'both',         // 'both' | 'voice-only' | 'sfx-only'
  voiceVolume: 1,
  voiceLocalOnly: false,         // only use voices that run on this device
  personaTuning: {},             // per-persona TTS tuning: { [personaId]: { pitch, rate } }
  voiceOverrides: {},            // per-verdict persona overrides: { accepted: null, rejected: null, [verdict]: null }
  customThemes: [],              // user-made themes (JSON, same format as presets)
  customPersonas: [],            // user-made voice personas (JSON)
  customSounds: [],              // user-uploaded / recorded sounds metadata: [{ id, name, ref, duration, peak }]
  showHud: false,                // optional tiny draggable in-page HUD on problem pages
  hudPosition: null,             // user-dragged { x, y } coordinates for HUD
  hideProblemName: false,        // privacy mode: hide problem title on share cards
  syncProgress: false,           // optional compact cloud mirror via chrome.storage.sync
  safeMode: false,               // photosensitivity & safe mode (no shake, no flash, no speed lines, shorter duration)
  hasSeenAccessibilityNotice: false, // first-run notice shown state
};

const get = (key) => new Promise((resolve) => chrome.storage.local.get(key, (r) => resolve(r ? r[key] : undefined)));
const set = (key, value) => new Promise((resolve) => chrome.storage.local.set({ [key]: value }, resolve));

const getSync = (key) =>
  new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage?.sync) {
      resolve(undefined);
      return;
    }
    chrome.storage.sync.get(key, (r) => resolve(r ? r[key] : undefined));
  });

const setSync = (key, value) =>
  new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage?.sync) {
      resolve();
      return;
    }
    chrome.storage.sync.set({ [key]: value }, resolve);
  });

export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...((await get('settings')) || {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await set('settings', next);
  return next;
}

export async function getState() {
  const s = await get('state');
  if (!s) {
    const init = createInitialState();
    init._writeSeq = 0;
    init._baseXp = 0;
    return init;
  }
  const migrated = migrateState(s);
  migrated._writeSeq = typeof s._writeSeq === 'number' ? s._writeSeq : 0;
  migrated._baseXp = migrated.xp;
  return migrated;
}

/**
 * Compare-and-Set state save with retry to prevent cross-tab write races.
 */
export async function saveState(nextState, maxRetries = 5) {
  const cleanState = migrateState(nextState);
  let stateToSave = cleanState;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const current = await get('state');
    if (!current) {
      stateToSave._writeSeq = 1;
      await set('state', stateToSave);
      await maybeSyncState(stateToSave);
      return stateToSave;
    }

    const currentSeq = typeof current._writeSeq === 'number' ? current._writeSeq : 0;
    const expectedSeq = typeof stateToSave._writeSeq === 'number' ? stateToSave._writeSeq : 0;

    if (currentSeq !== expectedSeq) {
      // Cross-tab conflict! Reconcile incoming with storage
      const currentMigrated = migrateState(current);
      stateToSave = mergeStates(currentMigrated, stateToSave);
      stateToSave._writeSeq = currentSeq;
      // Retry write with merged state
      continue;
    }

    // Version matched, increment sequence number and write
    stateToSave._writeSeq = currentSeq + 1;
    await set('state', stateToSave);
    await maybeSyncState(stateToSave);
    return stateToSave;
  }

  // Fallback: force merge if max retries reached
  const finalCurrent = await get('state');
  const merged = mergeStates(finalCurrent ? migrateState(finalCurrent) : createInitialState(), stateToSave);
  merged._writeSeq = ((finalCurrent?._writeSeq) || 0) + 1;
  await set('state', merged);
  await maybeSyncState(merged);
  return merged;
}

async function maybeSyncState(state) {
  try {
    const settings = await getSettings();
    if (!settings.syncProgress) return;
    const compact = createCompactSyncState(state);
    await setSync('compactSync', compact);
  } catch (err) {
    console.debug('[LeetCode Effects] Sync error:', err);
  }
}

export async function pullSyncState() {
  try {
    const settings = await getSettings();
    if (!settings.syncProgress) return null;
    const syncCompact = await getSync('compactSync');
    if (!syncCompact) return null;

    const localState = await getState();
    if ((syncCompact.xp || 0) > (localState.xp || 0)) {
      const merged = mergeCompactSyncState(localState, syncCompact);
      await saveState(merged);
      return merged;
    }
  } catch (err) {
    console.debug('[LeetCode Effects] Pull sync error:', err);
  }
  return null;
}

// Automatic local backup before import/reset (valid for 10 minutes)
export async function saveStateBackup(state, reason = 'import') {
  const clean = migrateState(state);
  await set('stateBackup', {
    state: clean,
    timestamp: Date.now(),
    reason,
  });
}

export async function getStateBackup() {
  const b = await get('stateBackup');
  if (!b || !b.state || !b.timestamp) return null;
  const ageMs = Date.now() - b.timestamp;
  if (ageMs > 10 * 60 * 1000) {
    // expired after 10 minutes
    await set('stateBackup', null);
    return null;
  }
  return b;
}

export async function clearStateBackup() {
  await set('stateBackup', null);
}

export async function restoreStateBackup() {
  const b = await getStateBackup();
  if (!b) return null;
  await saveState(b.state);
  await clearStateBackup();
  return b.state;
}

export function onStorageChanged(cb) {
  chrome.storage.onChanged.addListener((changes, area) => area === 'local' && cb(changes));
}

export async function getLastWin() {
  return (await get('lastWin')) || null;
}

export async function saveLastWin(lastWin) {
  await set('lastWin', lastWin);
}

