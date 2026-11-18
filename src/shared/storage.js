export const DELETED_PERSONA_IDS = [
  'cute-jp-girl',
  'korean-idol',
  'hindi-hype',
  'kannada-hype',
  'tamil-hype',
  'hindi-calm-female',
  'tsundere-jp-girl',
  'energetic-jp-boy',
  'grandma',
  'sultry-male-deep',
  'sultry-female-us',
];

export const DEFAULT_SETTINGS = {
  enabled: true,
  muted: false,
  volume: 0.8,
  reducedMotion: false,
  durationScale: 1,
  themeMode: 'random',           // 'random' | 'fixed' (Surprise me by default)
  acceptedThemeId: 'anime-studio',
  rejectedThemeId: 'anime-studio',
  separateWinLossThemes: false,  // whether user chooses different themes for win vs loss
  verdictThemes: {},             // per-verdict theme overrides: { [verdict]: themeId }
  soundChoice: 'theme',          // 'theme' | soundId
  verdictSounds: {},             // per-verdict sound overrides: { [verdict]: soundSource }
  voiceEnabled: true,
  voiceMode: 'random',           // 'random' among ticked personas
  voiceIds: ['british-female-natural'],  // ticked persona ids (strictly British Woman by default)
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
  calmAnimations: false,         // merged toggle: true when safeMode || reducedMotion || !screenShake
  hasSeenAccessibilityNotice: false, // first-run notice shown state
  hasSeenHowItWorks: false,      // onboarding row dismissed state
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

export function migrateSettings(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }

  const s = { ...DEFAULT_SETTINGS, ...raw };

  // 1. Calmer animations merge: safeMode, reducedMotion, and screenShake
  if (raw.calmAnimations !== undefined) {
    const isCalm = Boolean(raw.calmAnimations);
    s.calmAnimations = isCalm;
    s.safeMode = isCalm;
    s.reducedMotion = isCalm;
    s.screenShake = !isCalm;
  } else if (raw.safeMode !== undefined || raw.reducedMotion !== undefined || raw.screenShake !== undefined) {
    const isCalm = Boolean(raw.safeMode || raw.reducedMotion || raw.screenShake === false);
    s.calmAnimations = isCalm;
    s.safeMode = isCalm;
    s.reducedMotion = isCalm;
    s.screenShake = !isCalm;
  } else {
    s.calmAnimations = false;
    s.safeMode = false;
    s.reducedMotion = false;
    s.screenShake = true;
  }

  // 2. Separate win/loss themes toggle
  if (raw.separateWinLossThemes !== undefined) {
    s.separateWinLossThemes = Boolean(raw.separateWinLossThemes);
  } else {
    s.separateWinLossThemes = Boolean(
      raw.acceptedThemeId &&
      raw.rejectedThemeId &&
      raw.acceptedThemeId !== raw.rejectedThemeId
    );
  }

  // 3. Sound choice
  if (!s.soundChoice) {
    s.soundChoice = 'theme';
  }

  // 4. Voice mode and pruning of deleted voices
  const deletedSet = new Set(DELETED_PERSONA_IDS);

  if (Array.isArray(s.voiceIds)) {
    s.voiceIds = s.voiceIds.filter((id) => !deletedSet.has(id));
  } else {
    s.voiceIds = [];
  }

  if (raw.voiceMode === 'fixed' && s.voiceIds.length > 1) {
    s.voiceIds = [s.voiceIds[0]];
    s.voiceMode = 'random';
  } else if (s.voiceIds.length === 0) {
    s.voiceIds = [...DEFAULT_SETTINGS.voiceIds];
    s.voiceMode = 'random';
  }

  // 5. Clean deleted voices from overrides, tuning, and tester
  if (s.voiceOverrides && typeof s.voiceOverrides === 'object') {
    const nextOverrides = { ...s.voiceOverrides };
    let changed = false;
    for (const [k, v] of Object.entries(nextOverrides)) {
      if (deletedSet.has(v)) {
        nextOverrides[k] = null;
        changed = true;
      }
    }
    if (changed) s.voiceOverrides = nextOverrides;
  }

  if (s.personaTuning && typeof s.personaTuning === 'object') {
    const nextTuning = { ...s.personaTuning };
    let changed = false;
    for (const id of DELETED_PERSONA_IDS) {
      if (id in nextTuning) {
        delete nextTuning[id];
        changed = true;
      }
    }
    if (changed) s.personaTuning = nextTuning;
  }

  if (s.testerPersona && deletedSet.has(s.testerPersona)) {
    s.testerPersona = '__active__';
  }

  // 6. Theme mode: if missing or invalid, default to 'random' (Surprise me)
  if (!s.themeMode || (s.themeMode !== 'random' && s.themeMode !== 'fixed')) {
    s.themeMode = 'random';
  }

  return s;
}

export function setCalmAnimations(settings, isCalm) {
  const calm = Boolean(isCalm);
  return {
    ...settings,
    calmAnimations: calm,
    safeMode: calm,
    reducedMotion: calm,
    screenShake: !calm,
  };
}

export function setUnifiedTheme(settings, themeId) {
  if (settings.separateWinLossThemes) {
    return { ...settings, acceptedThemeId: themeId };
  }
  return {
    ...settings,
    acceptedThemeId: themeId,
    rejectedThemeId: themeId,
  };
}

export async function getSettings() {
  const raw = await get('settings');
  return migrateSettings(raw);
}

export async function saveSettings(patch) {
  const current = await getSettings();
  const rawNext = { ...current, ...patch };
  if ('calmAnimations' in patch) {
    rawNext.safeMode = Boolean(patch.calmAnimations);
    rawNext.reducedMotion = Boolean(patch.calmAnimations);
    rawNext.screenShake = !patch.calmAnimations;
  }
  const next = migrateSettings(rawNext);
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
