import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import {
  measureAudioSignal,
} from '../src/content/audio-measurement.js';
import { renderSound } from '../scripts/measure-sounds.mjs';
import { BUILTIN, BUILTIN_SOUND_METADATA, ensureAudioRunning } from '../src/content/audio.js';
import { SOUND_TRIMS } from '../src/content/sound-trims.js';

test('Audio measurement functions against known signals (sine, silence, clipped)', () => {
  const sampleRate = 48000;
  const duration = 1.0;
  const numSamples = sampleRate * duration;

  // 1. Digital silence
  const silence = new Float32Array(numSamples);
  const silenceStats = measureAudioSignal(silence, sampleRate);
  assert.equal(silenceStats.peakDb, -100);
  assert.equal(silenceStats.rmsDb, -100);
  assert.equal(silenceStats.lufs, -100);
  assert.equal(silenceStats.leadingSilenceMs, 1000);

  // 2. Pure sine wave with peak amplitude 0.5 (-6.02 dBFS)
  const sine = new Float32Array(numSamples);
  const freq = 1000;
  for (let i = 0; i < numSamples; i++) {
    sine[i] = 0.5 * Math.sin((2 * Math.PI * freq * i) / sampleRate);
  }
  const sineStats = measureAudioSignal(sine, sampleRate);
  // Peak should be ~ -6.02 dBFS
  assert.ok(Math.abs(sineStats.peakDb - (-6.02)) < 0.1, `Sine peak ${sineStats.peakDb} should be ~ -6.02`);
  // RMS of sine wave with peak 0.5 is 0.5 / sqrt(2) = 0.35355 (-9.03 dBFS)
  assert.ok(Math.abs(sineStats.rmsDb - (-9.03)) < 0.1, `Sine RMS ${sineStats.rmsDb} should be ~ -9.03`);
  // Leading silence for 1kHz sine is < 1ms
  assert.ok(sineStats.leadingSilenceMs < 2, `Leading silence should be < 2ms, was ${sineStats.leadingSilenceMs}`);

  // 3. Clipped signal (square wave at amplitude 1.0 = 0 dBFS)
  const square = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    square[i] = Math.sin((2 * Math.PI * freq * i) / sampleRate) >= 0 ? 1.0 : -1.0;
  }
  const squareStats = measureAudioSignal(square, sampleRate);
  assert.ok(Math.abs(squareStats.peakDb - 0.0) < 0.01, `Square peak should be 0 dBFS`);
  assert.ok(Math.abs(squareStats.rmsDb - 0.0) < 0.01, `Square RMS should be 0 dBFS`);
});

test('All 64 library sounds measure within 3 dB of -16.0 LUFS with peak <= -1.0 dBFS', async () => {
  const metadata = BUILTIN_SOUND_METADATA;
  assert.ok(metadata.length >= 60, 'Must have at least 60 library sounds');

  for (const entry of metadata) {
    const fn = BUILTIN[entry.id];
    assert.ok(fn, `Sound generator for ${entry.id} must exist in BUILTIN`);

    const trim = SOUND_TRIMS[entry.id] || 1.0;
    const stats = await renderSound(fn, 0.8, trim);

    // Peak ceiling: true peak must not exceed -1.0 dBFS (within 0.05 dB measurement tolerance)
    assert.ok(
      stats.peakDb <= -0.95,
      `Sound ${entry.id} peak (${stats.peakDb.toFixed(2)} dBFS) exceeds -1.0 dBFS ceiling`
    );

    // Loudness: within 3 dB of -16.0 LUFS (-13.0 to -19.0 LUFS)
    assert.ok(
      stats.lufs >= -19.0 && stats.lufs <= -13.0,
      `Sound ${entry.id} loudness (${stats.lufs.toFixed(2)} LUFS) outside target -16 ± 3 dB`
    );

    // Minimum audible loudness: must be above -20.0 LUFS
    assert.ok(
      stats.lufs > -20.0,
      `Sound ${entry.id} is too quiet (${stats.lufs.toFixed(2)} LUFS < -20.0)`
    );

    // Leading silence: must start promptly within 150 ms
    assert.ok(
      stats.leadingSilenceMs <= 150,
      `Sound ${entry.id} leading silence (${stats.leadingSilenceMs} ms) exceeds 150 ms`
    );
  }
});

test('All theme presets (win and loss) reference valid sound sources and measure within 3 dB of -16.0 LUFS', async () => {
  const presetsDir = resolve('themes/presets');
  const files = readdirSync(presetsDir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 60, 'Must have at least 60 theme presets');

  for (const file of files) {
    const theme = JSON.parse(readFileSync(join(presetsDir, file), 'utf8'));

    for (const side of ['accepted', 'rejected']) {
      const soundCfg = theme[side]?.sound;
      assert.ok(soundCfg, `Theme ${theme.id} ${side} must have sound config`);

      const sources = Array.isArray(soundCfg.sources) ? soundCfg.sources : [soundCfg.source].filter(Boolean);
      assert.ok(sources.length > 0, `Theme ${theme.id} ${side} must have at least one sound source`);

      for (const src of sources) {
        if (typeof src === 'string' && src.startsWith('builtin:')) {
          const id = src.replace(/^builtin:/, '');
          const fn = BUILTIN[id];
          assert.ok(fn, `Theme ${theme.id} references non-existent builtin sound ${id}`);

          const trim = SOUND_TRIMS[id] || 1.0;
          const stats = await renderSound(fn, 0.8, trim);

          assert.ok(
            stats.lufs >= -19.0 && stats.lufs <= -13.0,
            `Theme ${theme.id} sound ${id} loudness (${stats.lufs.toFixed(2)} LUFS) outside target -16 ± 3 dB`
          );
          assert.ok(
            stats.peakDb <= -0.95,
            `Theme ${theme.id} sound ${id} peak (${stats.peakDb.toFixed(2)} dBFS) exceeds -1.0 dBFS ceiling`
          );
        }
      }
    }
  }
});

test('ensureAudioRunning resumes AudioContext before scheduling sounds', async () => {
  let resumeCallCount = 0;
  const mockCtx = {
    state: 'suspended',
    resume: async () => {
      resumeCallCount++;
      mockCtx.state = 'running';
    },
  };

  const res = await ensureAudioRunning(mockCtx);
  assert.equal(res, mockCtx);
  assert.equal(resumeCallCount, 1);
  assert.equal(mockCtx.state, 'running');

  // Calling again on running context does not call resume again
  const res2 = await ensureAudioRunning(mockCtx);
  assert.equal(res2, mockCtx);
  assert.equal(resumeCallCount, 1);
});
