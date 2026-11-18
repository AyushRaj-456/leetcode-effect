import fs from 'node:fs';

const themeIndex = JSON.parse(fs.readFileSync('themes/index.json', 'utf8'));
const audioCode = fs.readFileSync('src/content/audio.js', 'utf8');

// Match BUILTIN sound IDs
const builtinMatches = [...audioCode.matchAll(/\b([a-z0-9_-]+):\s*\(ctx,\s*dest/g)].map(m => m[1]);
// Or BUILTIN_SOUND_METADATA
const metaMatches = [...audioCode.matchAll(/id:\s*'([a-z0-9_-]+)'/g)].map(m => m[1]);
const soundIds = [...new Set([...builtinMatches, ...metaMatches])].sort();

const voiceIndex = JSON.parse(fs.readFileSync('voices/index.json', 'utf8'));

const personaDetails = {};
for (const pid of voiceIndex.personas) {
  const pData = JSON.parse(fs.readFileSync('voices/personas/' + pid + '.json', 'utf8'));
  const catCounts = {};
  let total = 0;
  for (const [cat, lines] of Object.entries(pData.lines || {})) {
    catCounts[cat] = lines.length;
    total += lines.length;
  }
  personaDetails[pid] = { name: pData.name, total, categories: catCounts };
}

const storageCode = fs.readFileSync('src/shared/storage.js', 'utf8');
const match = storageCode.match(/export const DEFAULT_SETTINGS = \{([\s\S]*?)\};/);
const settingsKeys = match ? [...match[1].matchAll(/([a-zA-Z0-9_]+):/g)].map(m => m[1]) : [];

const optionsHtml = fs.readFileSync('src/options/options.html', 'utf8');
const sections = [...optionsHtml.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);

// Studio features
const studioFeatures = [
  'Custom Strip Editor (dimensions 200px)',
  'Gradient / Solid background (angle slider, color stops)',
  'Typography & Text (main text, sub text, quick tokens)',
  'Font selection (impact, brush, serif, mono, clean)',
  'Visual accents (accent color, screen tint, speed lines toggle)',
  'Cut-out artwork upload (drag-drop, resize <= 1024px)',
  'Sound pool management (mix built-in, TTS, custom library)',
  'Audio trimmer & loudness auto-normalization',
  'Microphone recording (max 6s)',
  'Custom sound library (IndexedDB)',
  'Theme single export (.lcfx.json) & pack export (.lcfx-pack.json)',
  'Theme import with conflict resolution (replace / keep-both)',
  'Voice Studio tab (Persona Builder)',
  'Voice metadata (name, desc, gender, language, style, tags)',
  'TTS tuning (pitch, rate, live sample hear)',
  'Voice category lines builder (14 categories, TTS, upload clip <= 3MB / 6s, mic record <= 6s)',
  'Voice persona export (.lcfx-voice.json) & import'
];

const inventory = {
  themesCount: themeIndex.themes.length,
  themes: themeIndex.themes,
  soundsCount: soundIds.length,
  soundIds,
  personasCount: voiceIndex.personas.length,
  personaDetails,
  studioFeatures,
  settingsKeys,
  sections
};

fs.writeFileSync('scripts/inventory.json', JSON.stringify(inventory, null, 2));
console.log('Inventory extracted successfully:');
console.log('- Themes:', inventory.themesCount);
console.log('- Sounds:', inventory.soundsCount);
console.log('- Personas:', inventory.personasCount);
console.log('- Settings keys:', inventory.settingsKeys.length);
console.log('- Options sections:', inventory.sections);
