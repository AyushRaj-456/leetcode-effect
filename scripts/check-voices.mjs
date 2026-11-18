// Validates every voice persona, confirms referenced src files exist,
// warns on clips > 80 KB, and checks assets/LICENSING.md entries.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePersona } from '../src/voice/validate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

console.log('--- Checking Voice Personas & Clips ---');

const indexPath = path.join(root, 'voices', 'index.json');
const personasDir = path.join(root, 'voices', 'personas');
const licensingPath = path.join(root, 'assets', 'LICENSING.md');

let errorsCount = 0;
let warningsCount = 0;

if (!fs.existsSync(indexPath)) {
  console.error('FAIL: voices/index.json does not exist.');
  process.exit(1);
}

const indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const indexPersonas = indexData.personas || [];
const dirFiles = fs.readdirSync(personasDir).filter((f) => f.endsWith('.json'));
const dirIds = dirFiles.map((f) => f.replace(/\.json$/, ''));

// 1. Check index sync
for (const id of indexPersonas) {
  if (!dirIds.includes(id)) {
    console.error(`FAIL: voices/index.json lists '${id}', but voices/personas/${id}.json is missing.`);
    errorsCount++;
  }
}
for (const id of dirIds) {
  if (!indexPersonas.includes(id)) {
    console.error(`FAIL: voices/personas/${id}.json exists, but is not listed in voices/index.json.`);
    errorsCount++;
  }
}

// 2. Read licensing file
const licensingText = fs.existsSync(licensingPath) ? fs.readFileSync(licensingPath, 'utf8') : '';

// 3. Validate each persona
for (const file of dirFiles) {
  const filePath = path.join(personasDir, file);
  let persona;
  try {
    persona = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`FAIL: ${file}: Invalid JSON syntax - ${err.message}`);
    errorsCount++;
    continue;
  }

  const res = validatePersona(persona);
  if (!res.ok) {
    console.error(`FAIL: ${persona.id || file}: Validation failed:`);
    for (const e of res.errors) console.error(`    - ${e}`);
    errorsCount++;
  }

  // Check referenced audio clips
  for (const [cat, lines] of Object.entries(persona.lines || {})) {
    if (!Array.isArray(lines)) continue;
    for (const line of lines) {
      if (line && typeof line.src === 'string') {
        const src = line.src;
        if (src.startsWith('assets/')) {
          const clipOnDisk = path.join(root, src);
          if (!fs.existsSync(clipOnDisk)) {
            console.error(`FAIL: ${persona.id} (${cat}): Referenced clip missing on disk: ${src}`);
            errorsCount++;
          } else {
            const stat = fs.statSync(clipOnDisk);
            if (stat.size > 80 * 1024) {
              console.warn(`WARN:  ${persona.id} (${cat}): Clip ${src} is ${(stat.size / 1024).toFixed(1)} KB (target under 80 KB).`);
              warningsCount++;
            }
            if (!licensingText.includes(src)) {
              console.warn(`WARN:  ${persona.id} (${cat}): Clip ${src} not mentioned in assets/LICENSING.md.`);
              warningsCount++;
            }
          }
        }
      }
    }
  }
}

console.log(`\nVerified ${dirFiles.length} voice personas.`);
if (warningsCount > 0) {
  console.log(`WARN:  ${warningsCount} warnings found.`);
}

if (errorsCount > 0) {
  console.error(`\nFAIL: Failed with ${errorsCount} errors.\n`);
  process.exit(1);
} else {
  console.log('PASS: All voice personas and clips valid!\n');
  process.exit(0);
}
