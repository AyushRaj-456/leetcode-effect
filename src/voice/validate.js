export const CATEGORIES = [
  'accepted', 'accepted_first_try', 'accepted_hard',
  'combo_5', 'combo_10', 'combo_20', 'level_up', 'rank_up',
  'rejected', 'rejected_time_limit', 'rejected_memory_limit', 'rejected_runtime_error',
  'rejected_compile_error', 'rejected_wrong_answer', 'rejected_output_limit', 'mercy',
];

export const ALLOWED_AUDIO_PREFIXES = ['builtin:', 'assets/', 'idb:', 'data:audio/'];
export const MAX_LINE_AUDIO_BYTES = 3 * 1024 * 1024; // 3 MB per clip
export const MAX_PERSONA_BUNDLE_BYTES = 8 * 1024 * 1024; // 8 MB total embedded media

export function hasMarkup(str) {
  if (typeof str !== 'string') return false;
  return /<[a-z/!]|<!/i.test(str) || str.includes('<') || str.includes('>');
}

export function getBase64ByteLength(dataUrl) {
  if (typeof dataUrl !== 'string') return 0;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1).replace(/\s/g, '');
  const padding = b64.endsWith('==') ? 2 : (b64.endsWith('=') ? 1 : 0);
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

export function isSafeAudioSrc(src) {
  if (typeof src !== 'string' || !src.trim()) return false;
  const s = src.trim().toLowerCase();
  if (
    s.startsWith('http:') ||
    s.startsWith('https:') ||
    s.startsWith('//') ||
    s.startsWith('javascript:') ||
    s.startsWith('file:') ||
    s.startsWith('blob:')
  ) {
    return false;
  }
  return ALLOWED_AUDIO_PREFIXES.some((prefix) => s.startsWith(prefix));
}

export function safeSanitizePersona(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const clean = {
    schema: 1,
    id: String(raw.id || '').trim().toLowerCase().slice(0, 40),
    name: String(raw.name || '').slice(0, 60),
    description: String(raw.description || '').slice(0, 200),
    author: String(raw.author || 'Custom').slice(0, 60),
    gender: String(raw.gender || 'neutral').slice(0, 20),
    language: String(raw.language || 'en').slice(0, 10),
    style: String(raw.style || 'default').slice(0, 40),
    featured: Boolean(raw.featured),
    direction: typeof raw.direction === 'string' ? String(raw.direction).slice(0, 300) : undefined,
    tags: Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t || '').trim().slice(0, 30)).filter(Boolean).slice(0, 10)
      : [],
    ...(raw.kind === 'recorded' ? { kind: 'recorded' } : {}),
    ...(raw.consent ? { consent: true } : {}),
    tts: {
      lang: String(raw.tts?.lang || 'en-US').slice(0, 20),
      gender: String(raw.tts?.gender || raw.gender || 'neutral').slice(0, 20),
      pitch: typeof raw.tts?.pitch === 'number' && Number.isFinite(raw.tts.pitch)
        ? Math.min(3.0, Math.max(0.1, raw.tts.pitch))
        : 1.0,
      rate: typeof raw.tts?.rate === 'number' && Number.isFinite(raw.tts.rate)
        ? Math.min(3.0, Math.max(0.1, raw.tts.rate))
        : 1.0,
      hints: Array.isArray(raw.tts?.hints)
        ? raw.tts.hints.map((h) => String(h || '').trim().slice(0, 30)).filter(Boolean).slice(0, 10)
        : [],
    },
    lines: {},
  };

  if (raw.lines && typeof raw.lines === 'object') {
    for (const [cat, arr] of Object.entries(raw.lines)) {
      if (!CATEGORIES.includes(cat) || !Array.isArray(arr)) continue;
      clean.lines[cat] = [];
      for (const item of arr.slice(0, 50)) {
        if (!item || typeof item !== 'object') continue;
        const lineObj = {};
        if (typeof item.id === 'string') lineObj.id = item.id.slice(0, 60);
        if (typeof item.text === 'string') lineObj.text = item.text.slice(0, 120);
        if (typeof item.src === 'string' && isSafeAudioSrc(item.src)) {
          lineObj.src = item.src;
        }
        if (typeof item.originalSrc === 'string' && isSafeAudioSrc(item.originalSrc)) {
          lineObj.originalSrc = item.originalSrc;
        }
        if (item.effect && typeof item.effect === 'object') {
          lineObj.effect = item.effect;
        }
        if (item.tts && typeof item.tts === 'object') {
          lineObj.tts = {
            pitch: typeof item.tts.pitch === 'number' ? Math.min(3.0, Math.max(0.1, item.tts.pitch)) : undefined,
            rate: typeof item.tts.rate === 'number' ? Math.min(3.0, Math.max(0.1, item.tts.rate)) : undefined,
          };
        }
        if (lineObj.text || lineObj.src) {
          clean.lines[cat].push(lineObj);
        }
      }
    }
  }

  return clean;
}

export function validatePersona(p) {
  const errors = [];
  if (!p || typeof p !== 'object') return { ok: false, errors: ['Persona is not an object'] };
  if (p.schema !== 1) errors.push('schema must be 1');
  if (typeof p.id !== 'string' || !/^[a-z0-9-]{2,40}$/.test(p.id)) {
    errors.push('id must be 2-40 chars: a-z, 0-9, -');
  }
  if (typeof p.name !== 'string' || !p.name.trim()) errors.push('name is required');
  else if (p.name.length > 60) errors.push('name cannot exceed 60 characters');
  else if (hasMarkup(p.name)) errors.push('name cannot contain HTML markup');

  if (p.description && hasMarkup(p.description)) {
    errors.push('description cannot contain HTML markup');
  }

  if (p.direction && hasMarkup(p.direction)) {
    errors.push('direction cannot contain HTML markup');
  }

  if (typeof p.featured !== 'undefined' && typeof p.featured !== 'boolean') {
    errors.push('featured must be a boolean');
  }

  if (!p.tts || typeof p.tts.lang !== 'string' || !p.tts.lang.trim()) {
    errors.push('tts.lang is required');
  }

  if (!p.lines || typeof p.lines !== 'object') {
    errors.push('lines is required');
  } else {
    for (const need of ['accepted', 'rejected']) {
      if (!Array.isArray(p.lines[need]) || !p.lines[need].length) {
        errors.push(`lines.${need} needs at least one line`);
      }
    }

    let totalAudioBytes = 0;
    for (const [cat, arr] of Object.entries(p.lines)) {
      if (!CATEGORIES.includes(cat)) {
        errors.push(`unknown category: ${cat}`);
        continue;
      }
      if (!Array.isArray(arr)) {
        errors.push(`lines.${cat} must be an array`);
        continue;
      }
      for (let i = 0; i < arr.length; i++) {
        const l = arr[i];
        if (!l || (typeof l.text !== 'string' && typeof l.src !== 'string')) {
          errors.push(`lines.${cat}[${i}]: each line needs text or src`);
          continue;
        }
        if (typeof l.text === 'string') {
          if (l.text.length > 120) {
            errors.push(`lines.${cat}[${i}]: text exceeds 120 characters`);
          }
          if (hasMarkup(l.text)) {
            errors.push(`lines.${cat}[${i}]: text contains HTML markup`);
          }
        }
        if (typeof l.src === 'string') {
          if (!isSafeAudioSrc(l.src)) {
            errors.push(`lines.${cat}[${i}]: src format not allowed (remote URLs prohibited)`);
          } else if (l.src.startsWith('data:audio/')) {
            const bytes = getBase64ByteLength(l.src);
            if (bytes > MAX_LINE_AUDIO_BYTES) {
              errors.push(`lines.${cat}[${i}]: embedded audio exceeds 3 MB limit`);
            }
            totalAudioBytes += bytes;
          }
        }
      }
    }

    if (totalAudioBytes > MAX_PERSONA_BUNDLE_BYTES) {
      errors.push(`Total embedded audio (${(totalAudioBytes / 1024 / 1024).toFixed(1)} MB) exceeds 8 MB cap`);
    }
  }

  return { ok: errors.length === 0, errors };
}
