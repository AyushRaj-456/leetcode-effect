import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isLoudAudio,
  calcPeakLoudness,
  calcNormalizedGain,
  calcAudioPeaks,
  validateSoundSource,
  cleanThemeSoundReferences,
} from '../src/themes/sound-manager.js';

test('isLoudAudio detects high volume peaks above threshold', () => {
  assert.equal(isLoudAudio(0.95), true);
  assert.equal(isLoudAudio(0.92), true);
  assert.equal(isLoudAudio(0.85), false);
  assert.equal(isLoudAudio(0.4), false);
  assert.equal(isLoudAudio(null), false);
});

test('calcPeakLoudness calculates maximum absolute amplitude correctly', () => {
  const samples = new Float32Array([-0.1, 0.45, -0.88, 0.22, -0.96, 0.1]);
  assert.equal(Math.round(calcPeakLoudness(samples) * 100) / 100, 0.96);
  assert.equal(calcPeakLoudness([]), 0);
  assert.equal(calcPeakLoudness(null), 0);
});

test('calcNormalizedGain computes appropriate gain factor', () => {
  // Peak of 0.95 normalized to 0.85 -> 0.85 / 0.95 = ~0.89
  const gainLoud = calcNormalizedGain(0.95, 0.85);
  assert.equal(gainLoud, 0.89);

  // Peak of 0.5 normalized to 0.85 -> 0.85 / 0.5 = 1.7
  const gainQuiet = calcNormalizedGain(0.5, 0.85);
  assert.equal(gainQuiet, 1.7);

  assert.equal(calcNormalizedGain(0), 1);
});

test('calcAudioPeaks produces expected number of bins', () => {
  const data = new Float32Array(1000).fill(0.5);
  data[50] = 0.9;
  const peaks = calcAudioPeaks(data, 10);
  assert.equal(peaks.length, 10);
  assert.equal(peaks[0], 0.9);
  assert.equal(peaks[1], 0.5);
});

test('validateSoundSource validates string and object source formats', () => {
  // Strings
  assert.ok(validateSoundSource('builtin:victory-rise').ok);
  assert.ok(validateSoundSource('tts:Good job!').ok);
  assert.ok(validateSoundSource('idb:some-uuid-1234').ok);
  assert.equal(validateSoundSource('   ').ok, false);

  // Valid objects
  const validObj = { src: 'idb:1234', start: 0.5, end: 2.5, volume: 0.8 };
  assert.ok(validateSoundSource(validObj).ok);

  // Invalid objects
  assert.equal(validateSoundSource({}).ok, false);
  assert.equal(validateSoundSource({ src: '' }).ok, false);
  assert.equal(validateSoundSource({ src: 'idb:1', start: -1 }).ok, false);
  assert.equal(validateSoundSource({ src: 'idb:1', start: 3, end: 2 }).ok, false);
  assert.equal(validateSoundSource({ src: 'idb:1', volume: 1.5 }).ok, false);
});

test('cleanThemeSoundReferences removes references to deleted sound assets', () => {
  const customThemes = [
    {
      id: 'theme-1',
      accepted: {
        sound: {
          sources: [
            'builtin:victory-rise',
            'idb:sound-to-delete',
            { src: 'idb:sound-to-delete', start: 1, end: 3 },
            { src: 'idb:sound-to-keep', start: 0, end: 2 },
          ],
        },
      },
      rejected: {
        sound: {
          sources: ['idb:sound-to-delete'],
        },
      },
    },
  ];

  const cleaned = cleanThemeSoundReferences(customThemes, 'idb:sound-to-delete');
  const acceptedSources = cleaned[0].accepted.sound.sources;
  assert.equal(acceptedSources.length, 2);
  assert.equal(acceptedSources[0], 'builtin:victory-rise');
  assert.equal(acceptedSources[1].src, 'idb:sound-to-keep');

  // Rejected had only the deleted sound, so it fell back to safe default
  const rejectedSources = cleaned[0].rejected.sound.sources;
  assert.equal(rejectedSources.length, 1);
  assert.equal(rejectedSources[0], 'builtin:defeat-down');
});
