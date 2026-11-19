/**
 * Measures sound levels (Peak dBFS, RMS dBFS, Integrated Loudness LUFS, Duration, Leading Silence)
 * for all library sounds and theme win/loss sounds through the signal chain.
 * Can generate per-sound trims targeting -16 LUFS with -1 dBFS true peak ceiling.
 */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUILTIN, BUILTIN_SOUND_METADATA } from '../src/content/audio.js';
import { MockOfflineAudioContext } from '../src/content/audio-simulator.js';
import { measureAudioSignal } from '../src/content/audio-measurement.js';

const SAMPLE_RATE = 44100;
const DURATION_SEC = 2.5;
const DEFAULT_VOLUME = 0.8;
const TARGET_LUFS = -16.0;

// Setup signal chain
export async function renderSound(soundFn, volume = DEFAULT_VOLUME, trim = 1.0, useOldChain = false) {
  const length = Math.floor(SAMPLE_RATE * DURATION_SEC);
  const ctx = new MockOfflineAudioContext(1, length, SAMPLE_RATE);

  const master = ctx.createGain();
  const effectiveVolume = volume * trim;
  master.gain.setValueAtTime(effectiveVolume, 0);

  let limiter;
  if (useOldChain) {
    // Old chain: -12 dB threshold, 12 ratio, 10 knee, no makeup gain
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-12, 0);
    limiter.knee.setValueAtTime(10, 0);
    limiter.ratio.setValueAtTime(12, 0);
    limiter.attack.setValueAtTime(0.003, 0);
    limiter.release.setValueAtTime(0.25, 0);
  } else {
    // New chain: Peak limiter with -1.0 dBFS ceiling
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-1.0, 0);
    limiter.knee.setValueAtTime(0, 0);
    limiter.ratio.setValueAtTime(20, 0);
    limiter.attack.setValueAtTime(0.001, 0);
    limiter.release.setValueAtTime(0.05, 0);
  }

  master.connect(limiter);
  limiter.connect(ctx.destination);

  // Execute sound synthesizer
  soundFn(ctx, master);

  const rendered = await ctx.startRendering();
  const samples = rendered.getChannelData(0);
  return measureAudioSignal(samples, SAMPLE_RATE);
}

export async function runMeasurements(applyFix = false, trims = {}) {
  const results = [];

  for (const meta of BUILTIN_SOUND_METADATA) {
    const fn = BUILTIN[meta.id];
    if (!fn) continue;
    const trim = applyFix ? (trims[meta.id] ?? 1.0) : 1.0;
    const measure = await renderSound(fn, DEFAULT_VOLUME, trim, !applyFix);
    results.push({
      id: meta.id,
      label: meta.label,
      category: meta.category,
      ...measure,
      trim,
    });
  }

  // Sort quietest to loudest by LUFS
  results.sort((a, b) => a.lufs - b.lufs);
  return results;
}

// Generate trims targeting TARGET_LUFS with peak capped below -1.0 dBFS
export async function calibrateTrims() {
  const trims = {};
  for (const meta of BUILTIN_SOUND_METADATA) {
    const fn = BUILTIN[meta.id];
    if (!fn) continue;

    let trim = 1.0;
    // Iterative refinement (up to 3 passes)
    for (let pass = 0; pass < 3; pass++) {
      const m = await renderSound(fn, DEFAULT_VOLUME, trim, false);
      const diffDb = TARGET_LUFS - m.lufs;
      if (Math.abs(diffDb) <= 0.5) break;

      let stepFactor = Math.pow(10, diffDb / 20);
      trim = Math.max(0.2, Math.min(10.0, trim * stepFactor));
    }
    trims[meta.id] = Number(trim.toFixed(3));
  }
  return trims;
}

export async function measureThemes(applyFix = false, trims = {}) {
  const PRESETS_DIR = join(process.cwd(), 'themes/presets');
  const files = readdirSync(PRESETS_DIR).filter((f) => f.endsWith('.json'));
  const themeResults = [];

  for (const f of files) {
    const theme = JSON.parse(readFileSync(join(PRESETS_DIR, f), 'utf8'));
    for (const side of ['accepted', 'rejected']) {
      const soundSources = theme[side]?.sound?.sources || [];
      for (const s of soundSources) {
        const src = typeof s === 'object' ? s.src : s;
        if (src.startsWith('builtin:')) {
          const soundId = src.slice(8);
          const fn = BUILTIN[soundId];
          if (fn) {
            const trim = applyFix ? (trims[soundId] ?? 1.0) : 1.0;
            const measure = await renderSound(fn, DEFAULT_VOLUME, trim, !applyFix);
            themeResults.push({
              theme: theme.name,
              side,
              soundId,
              ...measure,
            });
          }
        }
      }
    }
  }

  themeResults.sort((a, b) => a.lufs - b.lufs);
  return themeResults;
}

async function main() {
  console.log('=== Step 1: Measuring Unfixed Sounds (Old Signal Chain) ===\n');
  const unfixed = await runMeasurements(false);

  console.log('| ID | Label | Category | Peak (dBFS) | RMS (dBFS) | LUFS | Duration (s) | Leading Silence (ms) |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of unfixed) {
    console.log(`| \`${r.id}\` | ${r.label} | ${r.category} | ${r.peakDb.toFixed(1)} | ${r.rmsDb.toFixed(1)} | ${r.lufs.toFixed(1)} | ${r.duration.toFixed(2)} | ${r.leadingSilenceMs.toFixed(0)} |`);
  }

  const computedTrims = await calibrateTrims();

  console.log('\n=== Step 2: Measuring Fixed Sounds (With Calibrated Trims & Peak Limiter) ===\n');
  const fixed = await runMeasurements(true, computedTrims);

  console.log('| ID | Label | Category | Peak (dBFS) | RMS (dBFS) | LUFS | Trim Factor | Distance from Target |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of fixed) {
    const dist = Math.abs(r.lufs - TARGET_LUFS);
    console.log(`| \`${r.id}\` | ${r.label} | ${r.category} | ${r.peakDb.toFixed(1)} | ${r.rmsDb.toFixed(1)} | ${r.lufs.toFixed(1)} | ${r.trim.toFixed(2)}x | ±${dist.toFixed(1)} dB |`);
  }

  // Write trims to src/content/sound-trims.js
  const trimsCode = `// Generated automatically by scripts/measure-sounds.mjs
// Per-sound trims calibrated to target -16 LUFS with true-peak <= -1.0 dBFS
export const SOUND_TRIMS = ${JSON.stringify(computedTrims, null, 2)};
`;
  writeFileSync(join(process.cwd(), 'src/content/sound-trims.js'), trimsCode, 'utf8');
  console.log('\nSaved sound trims to src/content/sound-trims.js');
}

if (process.argv[1]?.endsWith('measure-sounds.mjs')) {
  main().catch(console.error);
}
