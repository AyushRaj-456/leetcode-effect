export const DEFAULT_SETTINGS = {
  enabled: true,
  muted: false,
  volume: 0.8,
  reducedMotion: false,
  durationScale: 1,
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
  hideProblemName: false,        // privacy mode: hide problem title on share cards
  screenShake: true,             // screen/strip energetic shake on impact
  safeMode: false,               // photosensitivity & safe mode (no shake, no flash, no speed lines, shorter duration)
  hasSeenAccessibilityNotice: false, // first-run notice shown state
};

const get = (key) =>
  new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage?.local) {
      resolve(undefined);
      return;
    }
    chrome.storage.local.get(key, (r) => resolve(r ? r[key] : undefined));
  });

const set = (key, value) =>
  new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage?.local) {
      resolve();
      return;
    }
    chrome.storage.local.set({ [key]: value }, resolve);
  });

export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...((await get('settings')) || {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await set('settings', next);
  return next;
}

/**
 * Idempotent cleanup of legacy gamification and progress tracking data.
 * Deletes saved game state and dead settings keys, preserving user customizations.
 */
export async function cleanupLegacyData() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await new Promise((resolve) => {
        chrome.storage.local.remove(['state', 'stateBackup', 'compactSync'], resolve);
      });

      const rawSettings = await get('settings');
      if (rawSettings && typeof rawSettings === 'object') {
        const deadKeys = ['showBanners', 'showHud', 'hudPosition', 'syncProgress'];
        let changed = false;
        for (const k of deadKeys) {
          if (k in rawSettings) {
            delete rawSettings[k];
            changed = true;
          }
        }
        if (changed) {
          await set('settings', rawSettings);
        }
      }
    }

    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      await new Promise((resolve) => {
        chrome.storage.sync.remove('compactSync', () => {
          if (chrome.runtime?.lastError) {
            // Ignore runtime errors if sync is disabled or unavailable
          }
          resolve();
        });
      });
    }
  } catch (err) {
    console.debug('[LeetCode Effects] Legacy cleanup error:', err);
  }
}

export function onStorageChanged(cb) {
  if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => area === 'local' && cb(changes));
  }
}

export async function getLastWin() {
  return (await get('lastWin')) || null;
}

export async function saveLastWin(lastWin) {
  await set('lastWin', lastWin);
}
