import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const personaId = 'british-female-natural';
const personaPath = path.join(root, 'voices', 'personas', `${personaId}.json`);
const clipsDir = path.join(root, 'assets', 'voices', personaId);

if (!fs.existsSync(personaPath)) {
  console.error(`Persona file not found: ${personaPath}`);
  process.exit(1);
}

if (!fs.existsSync(clipsDir)) {
  fs.mkdirSync(clipsDir, { recursive: true });
}

const persona = JSON.parse(fs.readFileSync(personaPath, 'utf8'));
const files = fs.readdirSync(clipsDir);

let matchedCount = 0;
let totalLines = 0;

for (const [, lines] of Object.entries(persona.lines || {})) {
  if (!Array.isArray(lines)) continue;
  for (const line of lines) {
    totalLines++;
    // Look for <line.id>.mp3 or <line.id>.ogg
    const mp3File = `${line.id}.mp3`;
    const oggFile = `${line.id}.ogg`;

    if (files.includes(mp3File)) {
      line.src = `assets/voices/${personaId}/${mp3File}`;
      matchedCount++;
    } else if (files.includes(oggFile)) {
      line.src = `assets/voices/${personaId}/${oggFile}`;
      matchedCount++;
    } else {
      delete line.src;
    }
  }
}

fs.writeFileSync(personaPath, JSON.stringify(persona, null, 2) + '\n', 'utf8');

console.log(`[link-voice-clips] Scanned ${clipsDir}`);
console.log(`[link-voice-clips] Matched and linked ${matchedCount} / ${totalLines} audio clips for '${personaId}'.`);
