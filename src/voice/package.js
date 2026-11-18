import {
  validatePersona,
  safeSanitizePersona,
  getBase64ByteLength,
  MAX_PERSONA_BUNDLE_BYTES,
} from './validate.js';
import { getAssetBlob, blobToDataUrl, dataUrlToBlob, putAsset } from '../shared/assets.js';
import { getSettings, saveSettings } from '../shared/storage.js';

export function generatePersonaId(name, existingIds = []) {
  let base = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (base.length < 2) base = 'custom-voice';
  if (base.length > 32) base = base.slice(0, 32).replace(/-+$/, '');

  const existingSet = new Set(existingIds.map((id) => String(id).toLowerCase()));
  if (!existingSet.has(base)) return base;

  let counter = 2;
  while (existingSet.has(`${base}-${counter}`)) {
    counter++;
  }
  return `${base}-${counter}`;
}

export function createBlankPersona(id = 'my-custom-voice', name = 'My Custom Voice') {
  return {
    schema: 1,
    id,
    name,
    description: 'Custom user-created voice persona.',
    author: 'You',
    gender: 'neutral',
    language: 'en',
    style: 'custom',
    tags: ['custom'],
    tts: {
      lang: 'en-US',
      gender: 'neutral',
      pitch: 1.0,
      rate: 1.0,
      hints: [],
    },
    lines: {
      accepted: [
        { text: 'Accepted! Great job!' },
      ],
      rejected: [
        { text: 'Not quite. Try again!' },
      ],
    },
  };
}

/**
 * Prepares a voice persona for download as .lcfx-voice.json.
 */
export async function exportPersona(persona, options = {}) {
  const { includeMedia = true } = options;
  if (!persona || typeof persona !== 'object') {
    throw new Error('Invalid persona object.');
  }

  const clean = safeSanitizePersona(persona);
  if (!clean) throw new Error('Persona could not be sanitized.');

  let totalMediaBytes = 0;

  for (const cat of Object.keys(clean.lines || {})) {
    const list = clean.lines[cat];
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (item.src && item.src.startsWith('idb:')) {
        if (includeMedia) {
          try {
            const blob = await getAssetBlob(item.src);
            if (blob) {
              const dataUrl = await blobToDataUrl(blob);
              totalMediaBytes += getBase64ByteLength(dataUrl);
              item.src = dataUrl;
            } else {
              delete item.src;
            }
          } catch {
            delete item.src;
          }
        } else {
          delete item.src; // exclude custom audio if media excluded
        }
      }
    }
  }

  if (totalMediaBytes > MAX_PERSONA_BUNDLE_BYTES) {
    throw new Error(`Exported media exceeds 8 MB maximum bundle size (${(totalMediaBytes / 1024 / 1024).toFixed(1)} MB).`);
  }

  const filename = `${clean.id}.lcfx-voice.json`;
  return {
    ok: true,
    filename,
    data: clean,
    json: JSON.stringify(clean, null, 2),
    mediaBytes: totalMediaBytes,
  };
}

/**
 * Safely parses and validates a .lcfx-voice.json string.
 */
export function importPersonaFile(jsonString) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    return { ok: false, errors: ['File is empty or not a valid JSON string.'] };
  }
  if (jsonString.length > 15 * 1024 * 1024) {
    return { ok: false, errors: ['File exceeds maximum allowed size (15 MB).'] };
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonString, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    });
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON format: ${err.message}`] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['Parsed content is not an object.'] };
  }

  // Validate raw parsed structure first to detect forbidden remote URLs, HTML tags, or malformed lines
  const rawValidated = validatePersona(parsed);
  if (!rawValidated.ok) {
    return { ok: false, errors: rawValidated.errors };
  }

  const sanitized = safeSanitizePersona(parsed);
  if (!sanitized) {
    return { ok: false, errors: ['Persona could not be sanitized.'] };
  }

  return { ok: true, persona: sanitized };
}

/**
 * Installs an imported persona into user settings, moving base64 data URLs to IndexedDB
 * and resolving ID collisions.
 */
export async function installImportedPersona(persona, options = {}) {
  const { collisionStrategy = 'replace' } = options; // 'replace' | 'keep-both'
  const settings = await getSettings();
  const existingPersonas = Array.isArray(settings.customPersonas) ? [...settings.customPersonas] : [];

  const clean = safeSanitizePersona(persona);
  if (!clean) throw new Error('Persona could not be processed.');

  // Convert embedded base64 data URLs into IndexedDB blobs
  for (const cat of Object.keys(clean.lines || {})) {
    const list = clean.lines[cat];
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (item.src && item.src.startsWith('data:audio/')) {
        try {
          const blob = dataUrlToBlob(item.src);
          const assetId = await putAsset(blob);
          item.src = assetId.startsWith('idb:') ? assetId : `idb:${assetId}`;
        } catch {
          delete item.src;
        }
      }
    }
  }

  // Handle ID collision
  const collisionIdx = existingPersonas.findIndex((p) => p.id === clean.id);

  if (collisionIdx !== -1) {
    if (collisionStrategy === 'replace') {
      existingPersonas[collisionIdx] = clean;
    } else {
      const existingIds = existingPersonas.map((p) => (typeof p === 'string' ? p : p?.id)).filter(Boolean);
      const newId = generatePersonaId(`${clean.id}-copy`, existingIds);
      clean.id = newId;
      clean.name = `${clean.name} (Imported)`;
      existingPersonas.push(clean);
    }
  } else {
    existingPersonas.push(clean);
  }

  // Add to ticked voiceIds if not already present
  const voiceIds = Array.isArray(settings.voiceIds) ? [...settings.voiceIds] : [];
  if (!voiceIds.includes(clean.id)) {
    voiceIds.push(clean.id);
  }

  await saveSettings({ customPersonas: existingPersonas, voiceIds });
  return { ok: true, persona: clean };
}
