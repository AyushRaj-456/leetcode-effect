import {
  safeParseThemeFile,
  safeSanitizeTheme,
  getBase64ByteLength,
  MAX_BUNDLE_MEDIA_BYTES,
} from './validate.js';
import { getAssetBlob, blobToDataUrl, dataUrlToBlob, putAsset } from '../shared/assets.js';
import { getSettings, saveSettings } from '../shared/storage.js';
import { generateThemeId } from './studio.js';

/**
 * Prepares a theme for export, optionally embedding IndexedDB media as base64 data URLs.
 */
export async function exportTheme(theme, options = {}) {
  const { includeMedia = true } = options;
  if (!theme || typeof theme !== 'object') {
    throw new Error('Invalid theme object.');
  }

  const clean = safeSanitizeTheme(theme);
  let totalMediaBytes = 0;

  for (const side of ['accepted', 'rejected']) {
    const s = clean[side];
    if (!s) continue;

    // Handle image
    if (s.strip?.image?.src) {
      if (s.strip.image.src.startsWith('idb:')) {
        if (includeMedia) {
          const blob = await getAssetBlob(s.strip.image.src);
          if (blob) {
            const dataUrl = await blobToDataUrl(blob);
            totalMediaBytes += getBase64ByteLength(dataUrl);
            s.strip.image.src = dataUrl;
          } else {
            s.strip.image = null;
          }
        } else {
          s.strip.image = null; // strip custom image if media excluded
        }
      }
    }

    // Handle sounds
    if (Array.isArray(s.sound?.sources)) {
      const nextSources = [];
      for (const item of s.sound.sources) {
        const src = typeof item === 'string' ? item : item?.src;
        if (src?.startsWith('idb:')) {
          if (includeMedia) {
            const blob = await getAssetBlob(src);
            if (blob) {
              const dataUrl = await blobToDataUrl(blob);
              totalMediaBytes += getBase64ByteLength(dataUrl);
              if (typeof item === 'string') {
                nextSources.push(dataUrl);
              } else {
                nextSources.push({ ...item, src: dataUrl });
              }
            }
          }
          // if not includeMedia, idb sounds are dropped
        } else {
          nextSources.push(item);
        }
      }
      s.sound.sources = nextSources;
    }
  }

  if (includeMedia && totalMediaBytes > MAX_BUNDLE_MEDIA_BYTES) {
    throw new Error(`Total embedded media (${Math.round(totalMediaBytes / (1024 * 1024))} MB) exceeds 8 MB limit.`);
  }

  const filename = `${clean.id || 'theme'}.lcfx.json`;
  return {
    ok: true,
    filename,
    data: clean,
    json: JSON.stringify(clean, null, 2),
    mediaBytes: totalMediaBytes,
  };
}

/**
 * Exports multiple custom themes as a single theme pack (.lcfx-pack.json).
 */
export async function exportThemePack(themes, options = {}) {
  const { includeMedia = true, packName = 'Custom Theme Pack' } = options;
  if (!Array.isArray(themes) || themes.length === 0) {
    throw new Error('Theme list is empty.');
  }

  let totalMediaBytes = 0;
  const exportedThemes = [];

  for (const t of themes) {
    const res = await exportTheme(t, { includeMedia });
    totalMediaBytes += res.mediaBytes || 0;
    exportedThemes.push(res.data);
  }

  if (includeMedia && totalMediaBytes > MAX_BUNDLE_MEDIA_BYTES) {
    throw new Error(`Theme pack embedded media (${Math.round(totalMediaBytes / (1024 * 1024))} MB) exceeds 8 MB limit.`);
  }

  const pack = {
    schema: 1,
    type: 'theme-pack',
    name: packName,
    version: '1.0.0',
    themes: exportedThemes,
  };

  const filename = 'leetcode-effects-pack.lcfx-pack.json';
  return {
    ok: true,
    filename,
    data: pack,
    json: JSON.stringify(pack, null, 2),
    mediaBytes: totalMediaBytes,
  };
}

/**
 * Parses and validates an incoming theme or pack file.
 */
export function importThemeFile(jsonString) {
  return safeParseThemeFile(jsonString);
}

/**
 * Installs an imported theme into user settings, moving base64 data URLs to IndexedDB
 * and resolving ID collisions.
 */
export async function installImportedTheme(theme, options = {}) {
  const { collisionStrategy = 'replace' } = options; // 'replace' | 'keep-both'
  const settings = await getSettings();
  const existingThemes = Array.isArray(settings.customThemes) ? [...settings.customThemes] : [];

  const clean = safeSanitizeTheme(theme);
  if (!clean) throw new Error('Theme could not be processed.');

  // Convert base64 data URLs into IndexedDB blobs
  for (const side of ['accepted', 'rejected']) {
    const s = clean[side];
    if (!s) continue;

    // Image
    if (s.strip?.image?.src?.startsWith('data:image/')) {
      const blob = dataUrlToBlob(s.strip.image.src);
      if (blob) {
        const idbRef = await putAsset(blob);
        s.strip.image.src = idbRef;
      }
    }

    // Audio
    if (Array.isArray(s.sound?.sources)) {
      for (const item of s.sound.sources) {
        const src = typeof item === 'string' ? item : item?.src;
        if (src?.startsWith('data:audio/')) {
          const blob = dataUrlToBlob(src);
          if (blob) {
            const idbRef = await putAsset(blob);
            if (typeof item === 'string') {
              const idx = s.sound.sources.indexOf(item);
              if (idx !== -1) s.sound.sources[idx] = idbRef;
            } else {
              item.src = idbRef;
            }
          }
        }
      }
    }
  }

  // Handle ID collision
  const collisionIdx = existingThemes.findIndex((t) => t.id === clean.id);

  if (collisionIdx !== -1) {
    if (collisionStrategy === 'replace') {
      existingThemes[collisionIdx] = clean;
    } else {
      // Keep both: generate new unique ID
      const existingIds = existingThemes.map((t) => (typeof t === 'string' ? t : t?.id)).filter(Boolean);
      const newId = generateThemeId(`${clean.id}-copy`, existingIds);
      clean.id = newId;
      clean.name = `${clean.name} (Imported)`;
      existingThemes.push(clean);
    }
  } else {
    existingThemes.push(clean);
  }

  await saveSettings({ customThemes: existingThemes });
  return { ok: true, theme: clean };
}
