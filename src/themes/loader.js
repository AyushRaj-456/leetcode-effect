import { validateTheme } from './validate.js';

let presetCache = null;

export async function loadPresets() {
  if (presetCache) return presetCache;
  const index = await (await fetch(chrome.runtime.getURL('themes/index.json'))).json();
  const themes = await Promise.all(
    index.themes.map(async (id) => (await fetch(chrome.runtime.getURL(`themes/presets/${id}.json`))).json()),
  );
  presetCache = themes.filter((t) => validateTheme(t).ok);
  return presetCache;
}

export function isThemeUnlocked(theme, state) {
  if (!theme || !theme.unlock) return true;
  if (!state) return false;
  const unlockedThemes = state.unlocked?.themes || [];
  if (unlockedThemes.includes(theme.id)) return true;
  const achievements = state.achievements || [];
  if (achievements.includes(theme.unlock)) return true;
  return false;
}

export async function loadAllThemes(settings = {}, state = null) {
  const presets = await loadPresets();
  const custom = (settings.customThemes || []).filter((t) => validateTheme(t).ok);
  const all = [...presets, ...custom];

  return all.map((t) => ({ ...t, locked: !isThemeUnlocked(t, state) }));
}

export function pickTheme(themes, settings = {}, side = 'accepted', verdict = null) {
  if (!themes.length) return null;
  if (settings.themeMode === 'random') {
    const unlocked = themes.filter((t) => !t.locked);
    const pool = unlocked.length ? unlocked : themes;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let id;
  if (side === 'accepted') {
    id = settings.acceptedThemeId;
  } else {
    id = (verdict && settings.verdictThemes?.[verdict]) || settings.rejectedThemeId;
  }
  const found = themes.find((t) => t.id === id);
  if (found && !found.locked) return found;
  if (side !== 'accepted' && id !== settings.rejectedThemeId) {
    const fallback = themes.find((t) => t.id === settings.rejectedThemeId);
    if (fallback && !fallback.locked) return fallback;
  }
  return themes.find((t) => !t.locked) || themes[0];
}
