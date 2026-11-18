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

  let voiceDisplay;
  if (!settings.voiceEnabled) {
    voiceDisplay = 'Off';
  } else if (activeVoices.length === 0) {
    voiceDisplay = 'None';
  } else if (activeVoices.length === 1) {
    voiceDisplay = activeVoices[0].name;
  } else {
    voiceDisplay = `${activeVoices[0].name} and ${activeVoices.length - 1} more (one is picked each time)`;
  }

  // 5. Resolve sound selection
  const soundChoice = settings.soundChoice || 'theme';
  let soundDisplay = "Theme's own sound";
  if (settings.muted) {
    soundDisplay = 'Muted';
  } else if (soundChoice !== 'theme') {
    soundDisplay = getSoundLabel(soundChoice, settings.customSounds || []);
  }

  const winSound = resolveSoundConfig(soundChoice, winTheme?.accepted?.sound);
  const lossSound = resolveSoundConfig(soundChoice, lossTheme?.rejected?.sound);

  return {
    themeMode: isRandomTheme ? 'random' : 'fixed',
    winTheme,
    lossTheme,
    themeDisplay,
    voices: activeVoices,
    voiceDisplay,
    soundChoice,
    soundDisplay,
    winSound,
    lossSound,
    getSoundForVerdict(verdict, side = 'accepted') {
      if (soundChoice && soundChoice !== 'theme') {
        return resolveSoundConfig(soundChoice, null);
      }
      if (side !== 'accepted' && verdict && settings.verdictSounds?.[verdict]) {
        return { sources: [settings.verdictSounds[verdict]], volume: 1 };
      }
      const activeSideTheme = side === 'accepted' ? winTheme : lossTheme;
      return activeSideTheme?.[side]?.sound || resolveSoundConfig('theme', null);
    },
  };
}
