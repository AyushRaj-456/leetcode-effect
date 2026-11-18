import test from 'node:test';
import assert from 'node:assert/strict';
import {
  startAmbienceDucking,
  endAmbienceDucking,
  duckAmbience,
  startAmbience,
  stopAmbience,
  stopAudio,
  BUILTIN_SOUND_METADATA,
} from '../src/content/audio.js';

test('audio ducking and ambience functions export cleanly and are safe to invoke', () => {
  assert.equal(typeof startAmbienceDucking, 'function');
  assert.equal(typeof endAmbienceDucking, 'function');
  assert.equal(typeof duckAmbience, 'function');
  assert.equal(typeof startAmbience, 'function');
  assert.equal(typeof stopAmbience, 'function');
  assert.equal(typeof stopAudio, 'function');

  // Must not throw when called without DOM/WebAudio initialized
  assert.doesNotThrow(() => {
    startAmbienceDucking(12);
    endAmbienceDucking();
    stopAmbience();
    stopAudio();
  });
});

test('startAmbience returns handle with stop method and does not throw', () => {
  const handle = startAmbience('rain', { volume: 0.8 });
  assert.ok(handle);
  assert.equal(typeof handle.stop, 'function');
  assert.doesNotThrow(() => handle.stop());
});

test('BUILTIN_SOUND_METADATA contains Weather, Space, City, Ambience, and Impacts categories', () => {
  const categories = new Set(BUILTIN_SOUND_METADATA.map((s) => s.category));
  assert.ok(categories.has('Weather'), 'Missing Weather category');
  assert.ok(categories.has('Space'), 'Missing Space category');
  assert.ok(categories.has('City'), 'Missing City category');
  assert.ok(categories.has('Ambience'), 'Missing Ambience category');
  assert.ok(categories.has('Impacts'), 'Missing Impacts category');
});
