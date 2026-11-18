import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { validateTheme } from '../src/themes/validate.js';
import { BUILTIN_SOUND_IDS } from '../src/content/audio.js';
import { FONT_STACKS } from '../src/themes/style.js';

const ROOT = process.cwd();
const THEMES_DIR = join(ROOT, 'themes');
const PRESETS_DIR = join(THEMES_DIR, 'presets');
const INDEX_FILE = join(THEMES_DIR, 'index.json');

console.log('Running theme checks...');

if (!existsSync(INDEX_FILE)) {
  console.error('Error: themes/index.json does not exist.');
  process.exit(1);
}

const indexData = JSON.parse(readFileSync(INDEX_FILE, 'utf8'));
const presetFiles = readdirSync(PRESETS_DIR).filter((f) => f.endsWith('.json'));
const presetIds = presetFiles.map((f) => f.replace(/\.json$/, ''));

let errors = [];

// Check index vs files
const indexSet = new Set(indexData.themes);
const fileSet = new Set(presetIds);

for (const id of indexData.themes) {
  if (!fileSet.has(id)) {
    errors.push(`themes/index.json lists '${id}', but presets/${id}.json does not exist.`);
  }
}

for (const id of presetIds) {
  if (!indexSet.has(id)) {
    errors.push(`presets/${id}.json exists, but is not listed in themes/index.json.`);
  }
}

// Validate each theme
for (const file of presetFiles) {
  const filePath = join(PRESETS_DIR, file);
  let theme;
  try {
    theme = JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`Failed to parse JSON in ${file}: ${err.message}`);
    continue;
  }

  const v = validateTheme(theme);
  if (!v.ok) {
    errors.push(`${file} validation failed: ${v.errors.join('; ')}`);
  }

  // Check description and tags
  if (!theme.description || typeof theme.description !== 'string') {
    errors.push(`${file}: 'description' is required.`);
  }

  if (!Array.isArray(theme.tags) || theme.tags.length === 0) {
    errors.push(`${file}: 'tags' must be a non-empty array.`);
  }

  // Check sides
  for (const side of ['accepted', 'rejected']) {
    const config = theme[side];
    if (!config) continue;

    // Check font
    const font = config.strip?.text?.font;
    if (font && !FONT_STACKS[font]) {
      errors.push(`${file} (${side}): unknown font stack '${font}'.`);
    }

    // Check image src existence
    const imgSrc = config.strip?.image?.src;
    if (imgSrc) {
      const assetPath = resolve(ROOT, imgSrc);
      if (!existsSync(assetPath)) {
        errors.push(`${file} (${side}): referenced image does not exist at '${imgSrc}'.`);
      }
    }

    // Check sound sources
    const sounds = config.sound?.sources || [];
    for (const item of sounds) {
      const src = typeof item === 'object' ? item?.src : item;
      if (typeof src !== 'string') {
        errors.push(`${file} (${side}): sound source is not a valid string or object with src.`);
      } else if (src.startsWith('builtin:')) {
        const soundId = src.slice('builtin:'.length);
        if (!BUILTIN_SOUND_IDS.includes(soundId)) {
          errors.push(`${file} (${side}): unknown builtin sound '${soundId}'.`);
        }
      } else if (src.startsWith('tts:')) {
        // Valid tts line format
      } else {
        // Relative file path check
        const soundPath = resolve(ROOT, src);
        if (!existsSync(soundPath)) {
          errors.push(`${file} (${side}): referenced audio file does not exist at '${src}'.`);
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`\nFAIL: Theme check failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`\n✔ All ${presetFiles.length} themes validated and asset references verified successfully!`);
process.exit(0);
