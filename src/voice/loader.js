import { validatePersona } from './validate.js';

let shippedCache = null;

export function clearPersonaCache() {
  shippedCache = null;
}

export async function loadPersonas(settings = {}) {
  if (!shippedCache) {
    try {
      const url = (p) => (typeof chrome !== 'undefined' && chrome.runtime?.getURL ? chrome.runtime.getURL(p) : p);
      const index = await (await fetch(url('voices/index.json'))).json();
      const all = await Promise.all(
        index.personas.map(async (id) => (await fetch(url(`voices/personas/${id}.json`))).json()),
      );
      shippedCache = all.filter((p) => validatePersona(p).ok);
    } catch (err) {
      console.warn('[LeetCode Effects] Failed to load shipped personas:', err);
      shippedCache = [];
    }
  }

  const custom = Array.isArray(settings?.customPersonas)
    ? settings.customPersonas.filter((p) => validatePersona(p).ok)
    : [];

  // Custom personas take precedence over shipped on ID match
  const shippedFiltered = shippedCache.filter((sp) => !custom.some((cp) => cp.id === sp.id));
  return [...shippedFiltered, ...custom];
}
