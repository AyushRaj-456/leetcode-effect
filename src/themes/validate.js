export const ALLOWED_FONTS = new Set(['impact', 'brush', 'serif', 'mono', 'clean']);
export const ALLOWED_IMAGE_PREFIXES = ['builtin:', 'assets/', 'idb:', 'data:image/'];
export const ALLOWED_SOUND_PREFIXES = ['builtin:', 'assets/', 'idb:', 'data:audio/'];

export const ALLOWED_SCENE_ENGINES = new Set([
  'rocket',
  'thunderstorm',
  'tornado',
  'volcanic-eruption',
  'earthquake',
  'tsunami',
  'blizzard',
  'meteor-shower',
  'sandstorm',
  'aurora-night',
  'lunar-landing',
  'orbital-sunrise',
  'ocean-sunset',
  'mountain-sunrise',
  'hyperspace-jump',
  'deep-sea',
  'neon-coast-sunset',
  'palm-street-night',
  'getaway-drive',
  'beachfront-cruise',
  'skyline-searchlights',
  'none',
]);

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_BUNDLE_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB

export function hasMarkup(str) {
  if (typeof str !== 'string') return false;
  return /<[a-z/!]|<!/i.test(str) || str.includes('<') || str.includes('>');
}

export function isSafeColor(val) {
  if (typeof val !== 'string' || !val.trim() || val.length > 60) return false;
  const s = val.trim().toLowerCase();
  if (s.includes('<') || s.includes('>') || s.includes('url') || s.includes('javascript') || s.includes('expression')) {
    return false;
  }
  if (s.includes('(') && !/^(rgb|rgba|hsl|hsla)\(/.test(s)) {
    return false;
  }
  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('color', val);
  }
  // Hex color
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s)) return true;
  // rgb / rgba
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(s)) return true;
  // hsl / hsla
  if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(s)) return true;

  const NAMED = new Set([
    'transparent', 'currentcolor', 'black', 'white', 'red', 'green', 'blue', 'yellow', 'orange',
    'purple', 'gray', 'grey', 'cyan', 'magenta', 'silver', 'maroon', 'navy', 'teal', 'olive',
    'lime', 'aqua', 'fuchsia', 'gold', 'indigo', 'pink', 'violet', 'crimson', 'coral', 'khaki',
    'plum', 'salmon', 'tan', 'turquoise', 'lavender', 'beige', 'azure', 'ivory', 'wheat',
  ]);
  return NAMED.has(s);
}

export function getBase64ByteLength(dataUrl) {
  if (typeof dataUrl !== 'string') return 0;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1).replace(/\s/g, '');
  const padding = b64.endsWith('==') ? 2 : (b64.endsWith('=') ? 1 : 0);
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

function hasDisallowedUrl(src) {
  if (typeof src !== 'string') return true;
  const s = src.trim().toLowerCase();
  return (
    s.startsWith('http:') ||
    s.startsWith('https:') ||
    s.startsWith('//') ||
    s.startsWith('file:') ||
    s.startsWith('javascript:') ||
    s.startsWith('blob:')
  );
}

function validateScene(scene, path, errors) {
  if (scene === null || scene === undefined) return;
  if (typeof scene === 'string') {
    if (!ALLOWED_SCENE_ENGINES.has(scene) && !/^[a-z0-9-]{2,40}$/.test(scene)) {
      errors.push(`${path} must be a known scene engine or valid identifier`);
    }
    return;
  }
  if (typeof scene !== 'object' || Array.isArray(scene)) {
    errors.push(`${path} must be a string or object`);
    return;
  }
  const engine = scene.engine || scene.id;
  if (engine !== undefined) {
    if (typeof engine !== 'string' || (!ALLOWED_SCENE_ENGINES.has(engine) && !/^[a-z0-9-]{2,40}$/.test(engine))) {
      errors.push(`${path}.engine must be one of: ${[...ALLOWED_SCENE_ENGINES].join(', ')}`);
    }
  }
  if (scene.intensity !== undefined) {
    if (typeof scene.intensity !== 'number' || scene.intensity < 0 || scene.intensity > 1) {
      errors.push(`${path}.intensity must be a number between 0 and 1`);
    }
  }
  const checkValues = (obj, p) => {
    if (!obj || typeof obj !== 'object') return;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string') {
        if (hasMarkup(v)) errors.push(`${p}.${k} must not contain HTML markup or tags`);
        if (hasDisallowedUrl(v)) errors.push(`${p}.${k} contains disallowed URL scheme`);
      } else if (typeof v === 'object' && v !== null) {
        checkValues(v, `${p}.${k}`);
      }
    }
  };
  checkValues(scene, path);
}

function validateMotion(motion, path, errors) {
  if (motion === null || motion === undefined) return;
  if (typeof motion !== 'object' || Array.isArray(motion)) {
    errors.push(`${path} must be an object`);
    return;
  }
  if (motion.particles !== undefined && (typeof motion.particles !== 'string' || hasMarkup(motion.particles))) {
    errors.push(`${path}.particles must be a string without HTML markup`);
  }
  if (motion.density !== undefined && (typeof motion.density !== 'number' || motion.density < 0 || motion.density > 5)) {
    errors.push(`${path}.density must be a number between 0 and 5`);
  }
}

/**
 * Validates a theme object against all schema, security, size, and type rules.
 */
export function validateTheme(t) {
  const errors = [];
  if (!t || typeof t !== 'object' || Array.isArray(t)) {
    return { ok: false, errors: ['Theme is not an object'] };
  }
  if (t.schema !== 1 && t.schema !== 1.1 && t.schema !== '1.1') errors.push('schema must be 1 or 1.1');
  if (typeof t.id !== 'string' || !/^[a-z0-9-]{2,40}$/.test(t.id)) {
    errors.push('id must be 2-40 chars: a-z, 0-9, -');
  }
  if (typeof t.name !== 'string' || !t.name.trim()) {
    errors.push('name is required');
  } else if (t.name.length > 40) {
    errors.push('name must not exceed 40 characters');
  } else if (hasMarkup(t.name)) {
    errors.push('name must not contain HTML markup or tags');
  }

  if (t.description !== undefined) {
    if (typeof t.description !== 'string' || !t.description.trim()) {
      errors.push('description must be a non-empty string');
    } else if (t.description.length > 200) {
      errors.push('description must not exceed 200 characters');
    } else if (hasMarkup(t.description)) {
      errors.push('description must not contain HTML markup or tags');
    }
  }

  if (t.author !== undefined) {
    if (typeof t.author !== 'string' || !t.author.trim()) {
      errors.push('author must be a non-empty string');
    } else if (t.author.length > 40) {
      errors.push('author must not exceed 40 characters');
    } else if (hasMarkup(t.author)) {
      errors.push('author must not contain HTML markup or tags');
    }
  }

  if (t.version !== undefined && (typeof t.version !== 'string' || t.version.length > 20)) {
    errors.push('version must be a string up to 20 characters');
  }

  if (t.tags !== undefined) {
    if (!Array.isArray(t.tags) || t.tags.some((tag) => typeof tag !== 'string')) {
      errors.push('tags must be an array of strings');
    } else if (t.tags.length > 20) {
      errors.push('tags must not contain more than 20 items');
    } else {
      for (const tag of t.tags) {
        if (!tag.trim() || tag.length > 30) {
          errors.push('each tag must be 1 to 30 characters');
        } else if (hasMarkup(tag)) {
          errors.push('tags must not contain HTML markup or tags');
        }
      }
    }
  }

  // Scene validation at root
  if (t.scene !== undefined) {
    validateScene(t.scene, 'scene', errors);
  }

  let totalEmbeddedMediaBytes = 0;

  for (const side of ['accepted', 'rejected']) {
    const c = t[side];
    if (!c || typeof c !== 'object' || Array.isArray(c)) {
      errors.push(`${side} section is missing or invalid`);
      continue;
    }

    if (c.scene !== undefined) {
      validateScene(c.scene, `${side}.scene`, errors);
    }
    if (c.motion !== undefined) {
      validateMotion(c.motion, `${side}.motion`, errors);
    }
    if (!c.strip || typeof c.strip !== 'object' || Array.isArray(c.strip)) {
      errors.push(`${side}.strip is required`);
      continue;
    }

    // Text validation
    if (!c.strip.text || typeof c.strip.text !== 'object' || Array.isArray(c.strip.text)) {
      errors.push(`${side}.strip.text is required`);
    } else {
      const txt = c.strip.text;
      if (typeof txt.main !== 'string' || !txt.main.trim()) {
        errors.push(`${side}.strip.text.main is required`);
      } else if (txt.main.length > 60) {
        errors.push(`${side}.strip.text.main must not exceed 60 characters`);
      } else if (hasMarkup(txt.main)) {
        errors.push(`${side}.strip.text.main must not contain HTML markup or tags`);
      }

      if (txt.sub !== undefined) {
        if (typeof txt.sub !== 'string') {
          errors.push(`${side}.strip.text.sub must be a string`);
        } else if (txt.sub.length > 100) {
          errors.push(`${side}.strip.text.sub must not exceed 100 characters`);
        } else if (hasMarkup(txt.sub)) {
          errors.push(`${side}.strip.text.sub must not contain HTML markup or tags`);
        }
      }

      if (txt.subFallback !== undefined) {
        if (typeof txt.subFallback !== 'string') {
          errors.push(`${side}.strip.text.subFallback must be a string`);
        } else if (txt.subFallback.length > 60) {
          errors.push(`${side}.strip.text.subFallback must not exceed 60 characters`);
        } else if (hasMarkup(txt.subFallback)) {
          errors.push(`${side}.strip.text.subFallback must not contain HTML markup or tags`);
        }
      }

      if (txt.font !== undefined && !ALLOWED_FONTS.has(txt.font)) {
        errors.push(`${side}.strip.text.font must be one of: ${[...ALLOWED_FONTS].join(', ')}`);
      }

      if (txt.color !== undefined && !isSafeColor(txt.color)) {
        errors.push(`${side}.strip.text.color must be a valid, safe CSS color`);
      }
    }

    // Background validation
    if (c.strip.background !== undefined) {
      const bg = c.strip.background;
      if (!bg || typeof bg !== 'object' || Array.isArray(bg)) {
        errors.push(`${side}.strip.background must be an object`);
      } else if (bg.type === 'gradient') {
        if (bg.angle !== undefined && (typeof bg.angle !== 'number' || bg.angle < 0 || bg.angle > 360)) {
          errors.push(`${side}.strip.background.angle must be between 0 and 360`);
        }
        if (!Array.isArray(bg.stops) || bg.stops.length < 2 || bg.stops.length > 6) {
          errors.push(`${side}.strip.background.stops must be an array of 2 to 6 colors`);
        } else {
          for (const stop of bg.stops) {
            if (!isSafeColor(stop)) {
              errors.push(`${side}.strip.background stop '${stop}' is not a valid CSS color`);
            }
          }
        }
      } else if (bg.type === 'solid' || bg.value) {
        if (!bg.value || !isSafeColor(bg.value)) {
          errors.push(`${side}.strip.background.value must be a valid CSS color`);
        }
      } else {
        errors.push(`${side}.strip.background.type must be 'solid' or 'gradient'`);
      }
    }

    if (c.strip.accentColor !== undefined && !isSafeColor(c.strip.accentColor)) {
      errors.push(`${side}.strip.accentColor must be a valid, safe CSS color`);
    }

    // Image validation
    if (c.strip.image !== undefined && c.strip.image !== null) {
      const img = c.strip.image;
      if (!img || typeof img !== 'object' || Array.isArray(img)) {
        errors.push(`${side}.strip.image must be an object or null`);
      } else {
        if (img.position !== undefined && img.position !== 'left' && img.position !== 'right') {
          errors.push(`${side}.strip.image.position must be 'left' or 'right'`);
        }
        if (typeof img.src !== 'string' || !img.src.trim()) {
          errors.push(`${side}.strip.image.src is required`);
        } else {
          if (hasDisallowedUrl(img.src)) {
            errors.push(`${side}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);
          } else if (!ALLOWED_IMAGE_PREFIXES.some((p) => img.src.startsWith(p))) {
            errors.push(`${side}.strip.image.src prefix must be one of: ${ALLOWED_IMAGE_PREFIXES.join(', ')}`);
          } else if (img.src.startsWith('data:image/')) {
            const bytes = getBase64ByteLength(img.src);
            totalEmbeddedMediaBytes += bytes;
            if (bytes > MAX_IMAGE_BYTES) {
              errors.push(`${side}.strip.image exceeds 2 MB limit (${Math.round(bytes / 1024)} KB)`);
            }
            if (img.src.startsWith('data:image/svg+xml')) {
              try {
                const comma = img.src.indexOf(',');
                const decoded = atob(img.src.slice(comma + 1));
                if (/<script|onload|onerror|onclick|javascript:/i.test(decoded)) {
                  errors.push(`${side}.strip.image SVG contains executable scripts or event handlers`);
                }
              } catch {
                errors.push(`${side}.strip.image invalid base64 SVG data`);
              }
            }
          }
        }
      }
    }

    // Overlay validation
    if (c.overlay !== undefined) {
      if (!c.overlay || typeof c.overlay !== 'object' || Array.isArray(c.overlay)) {
        errors.push(`${side}.overlay must be an object`);
      } else if (c.overlay.tint !== undefined && !isSafeColor(c.overlay.tint)) {
        errors.push(`${side}.overlay.tint must be a valid CSS color`);
      }
    }

    // Sound validation
    if (c.sound !== undefined) {
      if (!c.sound || typeof c.sound !== 'object' || Array.isArray(c.sound)) {
        errors.push(`${side}.sound must be an object`);
      } else {
        if (c.sound.volume !== undefined && (typeof c.sound.volume !== 'number' || c.sound.volume < 0 || c.sound.volume > 1)) {
          errors.push(`${side}.sound.volume must be between 0 and 1`);
        }
        if (c.sound.sources !== undefined) {
          if (!Array.isArray(c.sound.sources)) {
            errors.push(`${side}.sound.sources must be an array`);
          } else if (c.sound.sources.length > 10) {
            errors.push(`${side}.sound.sources cannot exceed 10 items`);
          } else {
            for (const s of c.sound.sources) {
              const srcStr = typeof s === 'string' ? s : s?.src;
              if (typeof srcStr !== 'string' || !srcStr.trim()) {
                errors.push(`${side}.sound.sources item requires a non-empty 'src'`);
                continue;
              }
              if (srcStr.startsWith('tts:')) {
                errors.push(`${side}.sound.sources cannot use 'tts:' source; theme sounds must not contain speech`);
              } else if (hasDisallowedUrl(srcStr)) {
                errors.push(`${side}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);
              } else if (!ALLOWED_SOUND_PREFIXES.some((p) => srcStr.startsWith(p))) {
                errors.push(`${side}.sound.sources item prefix must be one of: ${ALLOWED_SOUND_PREFIXES.join(', ')}`);
              } else if (srcStr.startsWith('data:audio/')) {
                const bytes = getBase64ByteLength(srcStr);
                totalEmbeddedMediaBytes += bytes;
                if (bytes > MAX_AUDIO_BYTES) {
                  errors.push(`${side}.sound.sources audio exceeds 5 MB limit (${Math.round(bytes / 1024)} KB)`);
                }
              }

              if (s && typeof s === 'object') {
                if (s.start !== undefined && (typeof s.start !== 'number' || s.start < 0)) {
                  errors.push(`${side}.sound.sources start must be a non-negative number`);
                }
                if (s.end !== undefined && (typeof s.end !== 'number' || (s.start !== undefined && s.end <= s.start))) {
                  errors.push(`${side}.sound.sources end must be greater than start`);
                }
                if (s.volume !== undefined && (typeof s.volume !== 'number' || s.volume < 0 || s.volume > 1)) {
                  errors.push(`${side}.sound.sources volume must be between 0 and 1`);
                }
              } else if (typeof s !== 'string') {
                errors.push(`${side}.sound.sources items must be strings or source objects`);
              }
            }
          }
        }
      }
    }
  }

  if (totalEmbeddedMediaBytes > MAX_BUNDLE_MEDIA_BYTES) {
    errors.push(`Total embedded media (${Math.round(totalEmbeddedMediaBytes / (1024 * 1024))} MB) exceeds 8 MB cap`);
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Validates a bundle/pack of themes (.lcfx-pack.json).
 */
export function validateThemePack(pack) {
  const errors = [];
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
    return { ok: false, errors: ['Theme pack is not an object'] };
  }
  if (pack.schema !== 1 && pack.schema !== 1.1 && pack.schema !== '1.1') errors.push('schema must be 1 or 1.1');
  if (pack.type !== 'theme-pack') errors.push("type must be 'theme-pack'");
  if (typeof pack.name !== 'string' || !pack.name.trim() || hasMarkup(pack.name)) {
    errors.push('pack name is required and must not contain markup');
  }
  if (!Array.isArray(pack.themes) || pack.themes.length === 0) {
    errors.push('theme pack must contain at least one theme');
  } else if (pack.themes.length > 50) {
    errors.push('theme pack cannot contain more than 50 themes');
  } else {
    const ids = new Set();
    let totalPackMediaBytes = 0;
    for (let i = 0; i < pack.themes.length; i++) {
      const theme = pack.themes[i];
      const res = validateTheme(theme);
      if (!res.ok) {
        errors.push(`Theme #${i + 1} ('${theme?.id || 'unknown'}'): ${res.errors.join('; ')}`);
      }
      if (theme?.id) {
        if (ids.has(theme.id)) {
          errors.push(`Duplicate theme id '${theme.id}' found in pack`);
        }
        ids.add(theme.id);
      }
      // Sum media
      for (const side of ['accepted', 'rejected']) {
        const imgSrc = theme?.[side]?.strip?.image?.src;
        if (imgSrc?.startsWith('data:image/')) totalPackMediaBytes += getBase64ByteLength(imgSrc);
        const sndSources = theme?.[side]?.sound?.sources || [];
        for (const s of sndSources) {
          const src = typeof s === 'string' ? s : s?.src;
          if (src?.startsWith('data:audio/')) totalPackMediaBytes += getBase64ByteLength(src);
        }
      }
    }
    if (totalPackMediaBytes > MAX_BUNDLE_MEDIA_BYTES) {
      errors.push(`Theme pack media size (${Math.round(totalPackMediaBytes / (1024 * 1024))} MB) exceeds 8 MB cap`);
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Creates a clean object containing ONLY known safe keys from the raw input.
 * Defends completely against prototype pollution.
 */
export function safeSanitizeTheme(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const clean = Object.create(null);
  clean.schema = raw.schema;
  clean.id = typeof raw.id === 'string' ? raw.id.trim() : raw.id;
  clean.name = typeof raw.name === 'string' ? raw.name.trim() : raw.name;

  if (raw.description !== undefined) {
    clean.description = typeof raw.description === 'string' ? raw.description.trim() : raw.description;
  }
  if (raw.author !== undefined) {
    clean.author = typeof raw.author === 'string' ? raw.author.trim() : raw.author;
  }
  if (raw.version !== undefined) {
    clean.version = typeof raw.version === 'string' ? raw.version.trim() : raw.version;
  }
  if (Array.isArray(raw.tags)) {
    clean.tags = raw.tags.map((t) => (typeof t === 'string' ? t.trim() : t));
  }

  if (raw.scene !== undefined) {
    if (typeof raw.scene === 'string') {
      clean.scene = raw.scene.trim();
    } else if (raw.scene && typeof raw.scene === 'object' && !Array.isArray(raw.scene)) {
      clean.scene = Object.create(null);
      if (raw.scene.engine !== undefined) clean.scene.engine = String(raw.scene.engine);
      if (raw.scene.id !== undefined) clean.scene.id = String(raw.scene.id);
      if (raw.scene.intensity !== undefined) clean.scene.intensity = Number(raw.scene.intensity);
      if (raw.scene.preset !== undefined) clean.scene.preset = String(raw.scene.preset);
    }
  }

  for (const side of ['accepted', 'rejected']) {
    const rawSide = raw[side];
    if (rawSide && typeof rawSide === 'object' && !Array.isArray(rawSide)) {
      clean[side] = Object.create(null);

      if (rawSide.scene !== undefined) {
        if (typeof rawSide.scene === 'string') {
          clean[side].scene = rawSide.scene.trim();
        } else if (rawSide.scene && typeof rawSide.scene === 'object' && !Array.isArray(rawSide.scene)) {
          clean[side].scene = Object.create(null);
          if (rawSide.scene.engine !== undefined) clean[side].scene.engine = String(rawSide.scene.engine);
          if (rawSide.scene.intensity !== undefined) clean[side].scene.intensity = Number(rawSide.scene.intensity);
        }
      }
      if (rawSide.motion && typeof rawSide.motion === 'object' && !Array.isArray(rawSide.motion)) {
        clean[side].motion = Object.create(null);
        if (rawSide.motion.particles !== undefined) clean[side].motion.particles = String(rawSide.motion.particles);
        if (rawSide.motion.density !== undefined) clean[side].motion.density = Number(rawSide.motion.density);
      }

      // strip
      if (rawSide.strip && typeof rawSide.strip === 'object' && !Array.isArray(rawSide.strip)) {
        clean[side].strip = Object.create(null);
        const s = rawSide.strip;

        // background
        if (s.background && typeof s.background === 'object' && !Array.isArray(s.background)) {
          clean[side].strip.background = Object.create(null);
          clean[side].strip.background.type = s.background.type || (s.background.value ? 'solid' : undefined);
          if (clean[side].strip.background.type === 'gradient') {
            clean[side].strip.background.angle = s.background.angle;
            if (Array.isArray(s.background.stops)) {
              clean[side].strip.background.stops = [...s.background.stops];
            }
          } else {
            clean[side].strip.background.value = s.background.value;
          }
        }

        // text
        if (s.text && typeof s.text === 'object' && !Array.isArray(s.text)) {
          clean[side].strip.text = Object.create(null);
          clean[side].strip.text.main = s.text.main;
          if (s.text.sub !== undefined) clean[side].strip.text.sub = s.text.sub;
          if (s.text.subFallback !== undefined) clean[side].strip.text.subFallback = s.text.subFallback;
          if (s.text.color !== undefined) clean[side].strip.text.color = s.text.color;
          if (s.text.font !== undefined) clean[side].strip.text.font = s.text.font;
        }

        if (s.accentColor !== undefined) clean[side].strip.accentColor = s.accentColor;
        if (s.speedLines !== undefined) clean[side].strip.speedLines = Boolean(s.speedLines);

        if (s.image && typeof s.image === 'object' && !Array.isArray(s.image)) {
          clean[side].strip.image = Object.create(null);
          clean[side].strip.image.src = s.image.src;
          clean[side].strip.image.position = s.image.position;
        } else if (s.image === null) {
          clean[side].strip.image = null;
        }
      }

      // overlay
      if (rawSide.overlay && typeof rawSide.overlay === 'object' && !Array.isArray(rawSide.overlay)) {
        clean[side].overlay = Object.create(null);
        if (rawSide.overlay.tint !== undefined) clean[side].overlay.tint = rawSide.overlay.tint;
      }

      // sound
      if (rawSide.sound && typeof rawSide.sound === 'object' && !Array.isArray(rawSide.sound)) {
        clean[side].sound = Object.create(null);
        if (rawSide.sound.volume !== undefined) clean[side].sound.volume = rawSide.sound.volume;
        if (Array.isArray(rawSide.sound.sources)) {
          clean[side].sound.sources = rawSide.sound.sources
            .filter((srcItem) => {
              const s = typeof srcItem === 'string' ? srcItem : srcItem?.src;
              return typeof s === 'string' && !s.startsWith('tts:');
            })
            .map((srcItem) => {
            if (typeof srcItem === 'string') return srcItem;
            if (srcItem && typeof srcItem === 'object' && !Array.isArray(srcItem)) {
              const cleanedItem = Object.create(null);
              cleanedItem.src = srcItem.src;
              if (srcItem.start !== undefined) cleanedItem.start = srcItem.start;
              if (srcItem.end !== undefined) cleanedItem.end = srcItem.end;
              if (srcItem.volume !== undefined) cleanedItem.volume = srcItem.volume;
              return cleanedItem;
            }
            return srcItem;
          });
        }
      }
    }
  }

  return JSON.parse(JSON.stringify(clean));
}

/**
 * Safely parses and validates a .lcfx.json or .lcfx-pack.json string.
 */
export function safeParseThemeFile(jsonString) {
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

  if (parsed.type === 'theme-pack') {
    const packRes = validateThemePack(parsed);
    if (!packRes.ok) return packRes;
    const cleanThemes = parsed.themes.map((t) => safeSanitizeTheme(t));
    return {
      ok: true,
      type: 'pack',
      name: parsed.name,
      themes: cleanThemes,
    };
  }

  const sanitized = safeSanitizeTheme(parsed);
  const validated = validateTheme(sanitized);
  if (!validated.ok) {
    return { ok: false, errors: validated.errors };
  }
  return { ok: true, type: 'single', theme: sanitized };
}
