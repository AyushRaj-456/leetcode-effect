import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN, BUILTIN_SOUND_IDS, BUILTIN_SOUND_METADATA } from '../src/content/audio.js';
import { SOUND_PACKS, getSoundPack, pickSoundSource } from '../src/content/sound-packs.js';

test('BUILTIN has 20+ synthesized sounds and all metadata entries map to functions', () => {
  assert.ok(BUILTIN_SOUND_IDS.length >= 20, `expected >= 20 sounds, got ${BUILTIN_SOUND_IDS.length}`);
  assert.equal(BUILTIN_SOUND_IDS.length, BUILTIN_SOUND_METADATA.length);

  for (const meta of BUILTIN_SOUND_METADATA) {
    assert.ok(meta.id, 'meta.id is required');
    assert.ok(meta.label, 'meta.label is required');
    assert.ok(meta.category, 'meta.category is required');
    assert.equal(typeof BUILTIN[meta.id], 'function', `BUILTIN[${meta.id}] must be a function`);
  }
});

test('pickSoundSource never returns the same sound back to back when multiple choices exist', () => {
  const sources = ['builtin:victory-rise', 'builtin:coin-cascade', 'builtin:fanfare'];
  let last = null;

  for (let i = 0; i < 50; i++) {
    const picked = pickSoundSource(sources, last);
    assert.ok(sources.includes(picked));
    assert.notEqual(picked, last);
    last = picked;
  }
});

test('pickSoundSource handles edge cases gracefully', () => {
  assert.equal(pickSoundSource(['builtin:only-one']), 'builtin:only-one');
  assert.equal(pickSoundSource(['builtin:only-one'], 'builtin:only-one'), 'builtin:only-one');
  assert.equal(pickSoundSource([]), null);
  assert.equal(pickSoundSource(null), null);
  assert.equal(pickSoundSource(undefined), null);
});

test('pickSoundSource works with object source items with start/end trim and volume', () => {
  const sources = [
    { src: 'idb:audio-1', start: 0.1, end: 1.5, volume: 0.8 },
    { src: 'idb:audio-2', start: 0.5, end: 2.0, volume: 1.0 },
    'builtin:victory-rise',
  ];
  let last = null;
  for (let i = 0; i < 40; i++) {
    const picked = pickSoundSource(sources, last);
    const key = typeof picked === 'object' ? picked.src : picked;
    const lastKey = typeof last === 'object' ? last?.src : last;
    assert.notEqual(key, lastKey);
    last = picked;
  }
});

test('pickSoundSource works deterministically with custom rng', () => {
  const sources = ['a', 'b', 'c'];
  // When last is 'a', choices are ['b', 'c']. rng returning 0 picks 'b'.
  assert.equal(pickSoundSource(sources, 'a', () => 0), 'b');
  // rng returning 0.99 picks 'c'.
  assert.equal(pickSoundSource(sources, 'a', () => 0.99), 'c');
});

test('SOUND_PACKS contains cohesive packs and getSoundPack retrieves them', () => {
  assert.ok(SOUND_PACKS.length >= 5);
  for (const pack of SOUND_PACKS) {
    assert.ok(pack.id);
    assert.ok(pack.name);
    assert.ok(Array.isArray(pack.accepted) && pack.accepted.length > 0);
    assert.ok(Array.isArray(pack.rejected) && pack.rejected.length > 0);

    for (const src of [...pack.accepted, ...pack.rejected]) {
      if (src.startsWith('builtin:')) {
        const soundId = src.slice(8);
        assert.ok(BUILTIN[soundId], `Pack ${pack.id} references unknown sound ${soundId}`);
      }
    }
  }

  assert.equal(getSoundPack('arcade').id, 'arcade');
  assert.equal(getSoundPack('scifi').id, 'scifi');
  assert.equal(getSoundPack('unknown-id').id, SOUND_PACKS[0].id);
});

test('all synthesized sound functions execute cleanly in a WebAudio environment', () => {
  function createMockAudioContext() {
    return {
      sampleRate: 44100,
      currentTime: 0,
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() { return this; },
          start() {},
          stop() {},
        };
      },
      createGain() {
        return {
          gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() { return this; },
        };
      },
      createBuffer(channels, length) {
        return {
          getChannelData() { return new Float32Array(length); },
        };
      },
      createBufferSource() {
        return {
          buffer: null,
          connect() { return this; },
          start() {},
        };
      },
      createBiquadFilter() {
        return {
          type: 'lowpass',
          frequency: { setValueAtTime() {} },
          connect() { return this; },
        };
      },
      destination: {},
    };
  }

  const mockCtx = createMockAudioContext();
  const mockMaster = mockCtx.createGain();

  for (const [id, fn] of Object.entries(BUILTIN)) {
    assert.doesNotThrow(() => {
      fn(mockCtx, mockMaster);
    }, `Sound '${id}' threw an error during synthesis`);
  }
});
