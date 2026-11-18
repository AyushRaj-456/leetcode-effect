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

export async function loadAllThemes(settings = {}) {
  const presets = await loadPresets();
  const custom = (settings.customThemes || []).filter((t) => validateTheme(t).ok);
  return [...presets, ...custom];
}

export function pickTheme(themes, settings = {}, side = 'accepted', verdict = null) {
  if (!themes.length) return null;
  if (settings.themeMode === 'random') {
    return themes[Math.floor(Math.random() * themes.length)];
  }
  let id;
  if (side === 'accepted') {
    id = settings.acceptedThemeId;
  } else {
    id = (verdict && settings.verdictThemes?.[verdict]) || settings.rejectedThemeId;
  }
  const found = themes.find((t) => t.id === id);
  if (found) return found;
  if (side !== 'accepted' && id !== settings.rejectedThemeId) {
    const fallback = themes.find((t) => t.id === settings.rejectedThemeId);
    if (fallback) return fallback;
  }
  return themes[0];
}
