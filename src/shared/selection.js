import { BUILTIN_SOUND_METADATA } from '../content/audio.js';

/**
 * Returns the human-readable label for a given sound source or sound choice id.
 */
export function getSoundLabel(soundChoice, customSounds = []) {
  if (!soundChoice || soundChoice === 'theme') {
    return "Theme's own sound";
  }
  const cleanId = String(soundChoice).replace(/^builtin:/, '');
  const builtin = BUILTIN_SOUND_METADATA.find((s) => s.id === cleanId);
  if (builtin) return builtin.label;

  const custom = customSounds.find((s) => s.id === cleanId);
  if (custom) return custom.name;

  return cleanId
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Formats sound configuration for playback.
 */
function resolveSoundConfig(soundChoice, fallbackSound) {
  if (soundChoice && soundChoice !== 'theme') {
    const src = soundChoice.startsWith('builtin:') ? soundChoice : `builtin:${soundChoice}`;
    return { sources: [src], volume: 1 };
  }
  return fallbackSound || { sources: ['builtin:victory-rise'], volume: 1 };
}

/**
 * One source of truth for resolved theme, voice, and sound selections.
 *
 * @param {object} settings
 * @param {Array} themes
 * @param {Array} personas
 * @returns {object} Resolved selection object
 */
export function getActiveSelection(settings = {}, themes = [], personas = []) {
  const isRandomTheme = settings.themeMode === 'random';

  // 1. Resolve win theme
  let winTheme = null;
  if (isRandomTheme && themes.length > 0) {
    winTheme = themes[Math.floor(Math.random() * themes.length)];
  } else {
    winTheme = themes.find((t) => t.id === settings.acceptedThemeId) || themes[0] || null;
  }

  // 2. Resolve loss theme
  let lossTheme = null;
  if (isRandomTheme && themes.length > 0) {
    lossTheme = themes[Math.floor(Math.random() * themes.length)];
  } else if (settings.separateWinLossThemes) {
    lossTheme = themes.find((t) => t.id === settings.rejectedThemeId) || winTheme;
  } else {
    lossTheme = winTheme;
  }

  // 3. Theme display label
  let themeDisplay = 'Standard';
  if (isRandomTheme) {
    themeDisplay = 'Surprise me (a different theme each time)';
  } else if (settings.separateWinLossThemes && winTheme && lossTheme && winTheme.id !== lossTheme.id) {
    themeDisplay = `Wins: ${winTheme.name}, Losses: ${lossTheme.name}`;
  } else if (winTheme) {
    themeDisplay = winTheme.name;
  }

  // 4. Resolve voice selection
  const rawVoiceIds = Array.isArray(settings.voiceIds) ? settings.voiceIds : [];
  let activeVoices = rawVoiceIds
    .map((id) => personas.find((p) => p.id === id))
    .filter(Boolean);

  if (activeVoices.length === 0 && settings.voiceEnabled !== false) {
    const defaultPersona = personas.find((p) => p.id === 'british-female-natural');
    if (defaultPersona) activeVoices = [defaultPersona];
  }

  const activeIds = new Set(activeVoices.map((p) => p.id));
  const rawWinOverride = settings.voiceOverrides?.accepted;
  const rawLossOverride = settings.voiceOverrides?.rejected;

  // An override that points to a missing, removed, or unselected voice must be ignored and treated as unset
  const winOverride = (rawWinOverride && activeIds.has(rawWinOverride) && activeVoices.find((p) => p.id === rawWinOverride)) || null;
  const lossOverride = (rawLossOverride && activeIds.has(rawLossOverride) && activeVoices.find((p) => p.id === rawLossOverride)) || null;

  const validOverrides = {};
  if (winOverride) validOverrides.accepted = winOverride.id;
  if (lossOverride) validOverrides.rejected = lossOverride.id;
  if (settings.voiceOverrides && typeof settings.voiceOverrides === 'object') {
    for (const [k, v] of Object.entries(settings.voiceOverrides)) {
      if (k !== 'accepted' && k !== 'rejected' && v && activeIds.has(v)) {
        validOverrides[k] = v;
      }
    }
  }

  let voiceMuted;
  if (settings.voiceEnabled === true) {
    voiceMuted = false;
  } else if (settings.voiceEnabled === false) {
    voiceMuted = true;
  } else if (settings.voiceMuted !== undefined) {
    voiceMuted = Boolean(settings.voiceMuted);
  } else {
    voiceMuted = false;
  }

  let voiceDisplay;
  if (settings.voiceEnabled === false) {
    voiceDisplay = 'Off';
  } else if (activeVoices.length === 0) {
    voiceDisplay = voiceMuted ? 'None (muted)' : 'None';
  } else if (winOverride && lossOverride && winOverride.id !== lossOverride.id) {
    const label = `${winOverride.name} (wins) and ${lossOverride.name} (losses)`;
    voiceDisplay = voiceMuted ? `${label} (muted)` : label;
  } else if (winOverride && !lossOverride && activeVoices.length > 1) {
    const fallbackLoss = activeVoices.find((p) => p.id !== winOverride.id) || activeVoices[0];
    const label = `${winOverride.name} (wins) and ${fallbackLoss.name} (losses)`;
    voiceDisplay = voiceMuted ? `${label} (muted)` : label;
  } else if (!winOverride && lossOverride && activeVoices.length > 1) {
    const fallbackWin = activeVoices.find((p) => p.id !== lossOverride.id) || activeVoices[0];
    const label = `${fallbackWin.name} (wins) and ${lossOverride.name} (losses)`;
    voiceDisplay = voiceMuted ? `${label} (muted)` : label;
  } else if (winOverride && lossOverride && winOverride.id === lossOverride.id) {
    voiceDisplay = voiceMuted ? `${winOverride.name} (muted)` : winOverride.name;
  } else if (activeVoices.length === 1) {
    voiceDisplay = voiceMuted ? `${activeVoices[0].name} (muted)` : activeVoices[0].name;
  } else {
    const label = `${activeVoices[0].name} and ${activeVoices.length - 1} more (one is picked each time)`;
    voiceDisplay = voiceMuted ? `${label} (muted)` : label;
  }

  // 5. Resolve sound selection (per-side aware)
  const winSoundChoice = (settings.soundChoiceWin && settings.soundChoiceWin !== 'theme')
    ? settings.soundChoiceWin
    : (settings.soundChoice || 'theme');

  const lossSoundChoice = (settings.soundChoiceLoss && settings.soundChoiceLoss !== 'theme')
    ? settings.soundChoiceLoss
    : (settings.soundChoice || 'theme');

  let baseSoundDisplay;
  if (winSoundChoice === 'theme' && lossSoundChoice === 'theme') {
    baseSoundDisplay = "Theme's own sound";
  } else if (winSoundChoice === lossSoundChoice) {
    baseSoundDisplay = getSoundLabel(winSoundChoice, settings.customSounds || []);
  } else {
    const winLabel = winSoundChoice === 'theme' ? "theme's own" : getSoundLabel(winSoundChoice, settings.customSounds || []);
    const lossLabel = lossSoundChoice === 'theme' ? "theme's own" : getSoundLabel(lossSoundChoice, settings.customSounds || []);
    baseSoundDisplay = `Sound on wins: ${winLabel}, on losses: ${lossLabel}`;
  }
  const soundMuted = Boolean(settings.soundMuted || settings.muted);
  const soundDisplay = soundMuted ? `${baseSoundDisplay} (muted)` : baseSoundDisplay;

  const effectsOn = settings.effectsOn !== false && settings.enabled !== false;
  const effectsDisplay = effectsOn ? 'On' : 'Off';

  const winSound = resolveSoundConfig(winSoundChoice, winTheme?.accepted?.sound);
  const lossSound = resolveSoundConfig(lossSoundChoice, lossTheme?.rejected?.sound);

  return {
    themeMode: isRandomTheme ? 'random' : 'fixed',
    winTheme,
    lossTheme,
    themeDisplay,
    voices: activeVoices,
    voiceDisplay,
    voiceMuted,
    soundMuted,
    effectsOn,
    effectsDisplay,
    winOverride,
    lossOverride,
    validOverrides,
    soundChoice: winSoundChoice,
    soundChoiceWin: winSoundChoice,
    soundChoiceLoss: lossSoundChoice,
    soundDisplay,
    winSound,
    lossSound,
    getSoundForVerdict(verdict, side = 'accepted') {
      if (side === 'accepted') {
        if (winSoundChoice && winSoundChoice !== 'theme') {
          return resolveSoundConfig(winSoundChoice, null);
        }
        return winTheme?.accepted?.sound || resolveSoundConfig('theme', null);
      } else {
        if (verdict && settings.verdictSounds?.[verdict]) {
          return { sources: [settings.verdictSounds[verdict]], volume: 1 };
        }
        if (lossSoundChoice && lossSoundChoice !== 'theme') {
          return resolveSoundConfig(lossSoundChoice, null);
        }
        return lossTheme?.rejected?.sound || resolveSoundConfig('theme', null);
      }
    },
  };
}
