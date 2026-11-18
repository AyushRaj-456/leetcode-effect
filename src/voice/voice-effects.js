/**
 * Voice effects engine for custom recorded voices.
 * All effects are rendered offline via Web Audio OfflineAudioContext (or pure DSP fallback)
 * into compact audio clips.
 */
import { convertToMono, audioBufferToWav } from './audio-cleanup.js';

export const VOICE_EFFECT_PRESETS = {
  Natural: {
    pitch: 0,
    speed: 1.0,
    depth: 0,
    brightness: 0,
    room: 0,
    noiseReduction: false,
    filter: 'none',
    volume: 1.0,
  },
  Deeper: {
    pitch: -3,
    speed: 1.0,
    depth: 5,
    brightness: -1,
    room: 0,
    noiseReduction: false,
    filter: 'none',
    volume: 1.05,
  },
  Higher: {
    pitch: 3,
    speed: 1.0,
    depth: -2,
    brightness: 4,
    room: 0,
    noiseReduction: false,
    filter: 'none',
    volume: 1.0,
  },
  Warm: {
    pitch: -1,
    speed: 1.0,
    depth: 6,
    brightness: -2,
    room: 0.1,
    noiseReduction: false,
    filter: 'warm',
    volume: 1.0,
  },
  Bright: {
    pitch: 1,
    speed: 1.0,
    depth: -2,
    brightness: 6,
    room: 0.05,
    noiseReduction: false,
    filter: 'bright',
    volume: 1.0,
  },
  Radio: {
    pitch: 0,
    speed: 1.0,
    depth: -5,
    brightness: 2,
    room: 0,
    noiseReduction: true,
    filter: 'radio',
    volume: 1.1,
  },
  Telephone: {
    pitch: 0,
    speed: 1.0,
    depth: -6,
    brightness: -2,
    room: 0,
    noiseReduction: true,
    filter: 'telephone',
    volume: 1.15,
  },
  Megaphone: {
    pitch: 1,
    speed: 1.0,
    depth: -6,
    brightness: 5,
    room: 0.15,
    noiseReduction: false,
    filter: 'megaphone',
    volume: 1.2,
  },
  'Big hall': {
    pitch: 0,
    speed: 1.0,
    depth: 1,
    brightness: 1,
    room: 0.65,
    noiseReduction: false,
    filter: 'none',
    volume: 0.95,
  },
  'Small room': {
    pitch: 0,
    speed: 1.0,
    depth: 0,
    brightness: 0,
    room: 0.25,
    noiseReduction: false,
    filter: 'none',
    volume: 1.0,
  },
  Robot: {
    pitch: -2,
    speed: 1.0,
    depth: 0,
    brightness: 3,
    room: 0.05,
    noiseReduction: false,
    filter: 'robot',
    volume: 1.05,
  },
  Announcer: {
    pitch: -2,
    speed: 0.98,
    depth: 4,
    brightness: 3,
    room: 0.1,
    noiseReduction: false,
    filter: 'none',
    volume: 1.1,
  },
};

/**
 * Validates and clamps voice effect parameters.
 */
export function sanitizeEffectParams(raw = {}) {
  const p = { ...raw };
  const pitch = typeof p.pitch === 'number' ? Math.max(-8, Math.min(8, p.pitch)) : 0;
  const speed = typeof p.speed === 'number' ? Math.max(0.8, Math.min(1.25, p.speed)) : 1.0;
  const depth = typeof p.depth === 'number' ? Math.max(-10, Math.min(10, p.depth)) : 0;
  const brightness = typeof p.brightness === 'number' ? Math.max(-10, Math.min(10, p.brightness)) : 0;
  const room = typeof p.room === 'number' ? Math.max(0, Math.min(1.0, p.room)) : 0;
  const volume = typeof p.volume === 'number' ? Math.max(0.2, Math.min(2.0, p.volume)) : 1.0;
  const noiseReduction = Boolean(p.noiseReduction);
  const filter = typeof p.filter === 'string' ? p.filter : 'none';

  return {
    pitch,
    speed,
    depth,
    brightness,
    room,
    volume,
    noiseReduction,
    filter,
  };
}

/**
 * Granular time-domain overlap-add pitch shift without changing duration.
 * @param {Float32Array} inputSamples
 * @param {number} semitones (-8 to +8)
 * @param {number} sampleRate
 * @returns {Float32Array}
 */
export function pitchShiftSamples(inputSamples, semitones = 0, sampleRate = 24000) {
  if (Math.abs(semitones) < 0.05) {
    return new Float32Array(inputSamples);
  }

  const pitchRatio = Math.pow(2, semitones / 12);
  const grainSize = Math.max(256, Math.min(2048, Math.floor(sampleRate * 0.04))); // ~40ms
  const hopSize = Math.floor(grainSize / 4);
  const outputLength = inputSamples.length;
  const output = new Float32Array(outputLength);
  const windowTable = new Float32Array(grainSize);

  // Hann window
  for (let i = 0; i < grainSize; i++) {
    windowTable[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (grainSize - 1)));
  }

  let inPos = 0;
  let outPos = 0;

  while (outPos + grainSize < outputLength && inPos + grainSize < inputSamples.length) {
    for (let i = 0; i < grainSize; i++) {
      const srcIdx = inPos + Math.floor(i * pitchRatio);
      if (srcIdx < inputSamples.length) {
        output[outPos + i] += inputSamples[srcIdx] * windowTable[i];
      }
    }
    outPos += hopSize;
    inPos += Math.floor(hopSize / pitchRatio);
  }

  // Normalize gain for 4x overlap Hann window
  const normFactor = 0.67;
  for (let i = 0; i < outputLength; i++) {
    output[i] *= normFactor;
  }

  return output;
}

/**
 * Changes speed (duration) of audio samples with linear interpolation.
 * @param {Float32Array} samples
 * @param {number} speed (0.8 to 1.25)
 * @returns {Float32Array}
 */
export function changeSpeedSamples(samples, speed = 1.0) {
  if (Math.abs(speed - 1.0) < 0.01) return new Float32Array(samples);
  const newLength = Math.max(1, Math.round(samples.length / speed));
  const out = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const srcIdx = i * speed;
    const idxFloor = Math.floor(srcIdx);
    const idxCeil = Math.min(samples.length - 1, idxFloor + 1);
    const frac = srcIdx - idxFloor;
    out[i] = samples[idxFloor] * (1 - frac) + samples[idxCeil] * frac;
  }
  return out;
}

/**
 * Procedurally generates an impulse response AudioBuffer for room/hall reverb.
 * @param {BaseAudioContext} ctx
 * @param {number} durationSeconds (e.g. 0.3 for room, 2.0 for hall)
 * @param {number} decayRate Exponential decay constant
 * @returns {AudioBuffer}
 */
export function generateReverbImpulse(ctx, durationSeconds = 1.0, decayRate = 3.0) {
  const sampleRate = ctx.sampleRate || 24000;
  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-decayRate * t);
    left[i] = (Math.random() * 2 - 1) * env;
    right[i] = (Math.random() * 2 - 1) * env;
  }

  return buffer;
}

/**
 * Pure DSP filtering fallback for environments without Web Audio OfflineAudioContext.
 * @param {Float32Array} samples
 * @param {object} params
 * @param {number} sampleRate
 * @returns {Float32Array}
 */
export function applyDspFilters(samples, params, sampleRate = 24000) {
  let out = new Float32Array(samples);

  // Depth (low shelf / boost low frequencies ~200 Hz)
  if (params.depth !== 0) {
    const alpha = Math.max(-0.5, Math.min(0.5, params.depth * 0.05));
    let prev = 0;
    for (let i = 0; i < out.length; i++) {
      const low = prev + 0.1 * (out[i] - prev);
      prev = low;
      out[i] = out[i] + alpha * low;
    }
  }

  // Brightness (high shelf / boost high frequencies ~3500 Hz)
  if (params.brightness !== 0) {
    const alpha = Math.max(-0.5, Math.min(0.5, params.brightness * 0.05));
    let prev = 0;
    for (let i = 0; i < out.length; i++) {
      const high = out[i] - prev;
      prev = out[i];
      out[i] = out[i] + alpha * high;
    }
  }

  // Bandpass filters for special effects
  if (params.filter === 'radio' || params.filter === 'telephone') {
    // Simple bandpass simulation (highpass + lowpass)
    let y = 0;
    for (let i = 0; i < out.length; i++) {
      y = y + 0.3 * (out[i] - y);
      out[i] = y;
    }
  } else if (params.filter === 'robot') {
    // Ring modulation with 60Hz tone
    for (let i = 0; i < out.length; i++) {
      const mod = Math.sin((2 * Math.PI * 60 * i) / sampleRate);
      out[i] = out[i] * 0.6 + out[i] * mod * 0.4;
    }
  }

  // Simple procedural echo / room
  if (params.room > 0.05) {
    const delaySamples = Math.floor(sampleRate * (params.room > 0.5 ? 0.12 : 0.05));
    const feedback = Math.min(0.6, params.room * 0.7);
    const roomOut = new Float32Array(out.length);
    for (let i = 0; i < out.length; i++) {
      roomOut[i] = out[i];
      if (i >= delaySamples) {
        roomOut[i] += roomOut[i - delaySamples] * feedback;
      }
    }
    out = roomOut;
  }

  // Master volume and peak limiting
  const vol = params.volume || 1.0;
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.max(-1, Math.min(1, out[i] * vol));
  }

  return out;
}

/**
 * Renders voice effects onto an input AudioBuffer (or object with channel data)
 * using OfflineAudioContext if available, otherwise pure DSP fallback.
 * @param {AudioBuffer|object} inputBuffer
 * @param {object} effectParams
 * @param {number} targetSampleRate (default 24000)
 * @returns {Promise<{ buffer: object, blob: Blob }>}
 */
export async function renderVoiceEffects(inputBuffer, effectParams = {}, targetSampleRate = 24000) {
  if (!inputBuffer) {
    const emptyBlob = new Blob([], { type: 'audio/wav' });
    return { buffer: null, blob: emptyBlob };
  }

  const params = sanitizeEffectParams(effectParams);
  const mono = convertToMono(inputBuffer);
  const rawSamples = mono.getChannelData(0);
  const sampleRate = mono.sampleRate || targetSampleRate;

  // 1. Pitch shift without changing duration
  let processed = pitchShiftSamples(rawSamples, params.pitch, sampleRate);

  // 2. Speed / duration change
  processed = changeSpeedSamples(processed, params.speed);

  // 3. Web Audio OfflineAudioContext processing if available
  const OfflineCtxClass = typeof OfflineAudioContext !== 'undefined'
    ? OfflineAudioContext
    : (typeof window !== 'undefined' ? window.webkitOfflineAudioContext : null);
  if (OfflineCtxClass) {
    try {
      const roomTail = params.room > 0.5 ? 1.0 : params.room > 0.1 ? 0.4 : 0;
      const renderLength = Math.max(1, processed.length + Math.floor(sampleRate * roomTail));
      const offCtx = new OfflineCtxClass(1, renderLength, sampleRate);

      const srcBuffer = offCtx.createBuffer(1, processed.length, sampleRate);
      srcBuffer.getChannelData(0).set(processed);

      const srcNode = offCtx.createBufferSource();
      srcNode.buffer = srcBuffer;

      // Equalizer nodes
      const bassNode = offCtx.createBiquadFilter();
      bassNode.type = 'lowshelf';
      bassNode.frequency.value = 250;
      bassNode.gain.value = params.depth * 2; // -20dB to +20dB

      const trebleNode = offCtx.createBiquadFilter();
      trebleNode.type = 'highshelf';
      trebleNode.frequency.value = 3200;
      trebleNode.gain.value = params.brightness * 2;

      let lastNode = srcNode;
      lastNode.connect(bassNode);
      lastNode = bassNode;
      lastNode.connect(trebleNode);
      lastNode = trebleNode;

      // Filter presets
      if (params.filter === 'radio') {
        const hp = offCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 450;
        const lp = offCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3200;
        lastNode.connect(hp);
        hp.connect(lp);
        lastNode = lp;
      } else if (params.filter === 'telephone') {
        const hp = offCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 550;
        const lp = offCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2800;
        lastNode.connect(hp);
        hp.connect(lp);
        lastNode = lp;
      } else if (params.filter === 'megaphone') {
        const bp = offCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1600;
        bp.Q.value = 1.8;
        lastNode.connect(bp);
        lastNode = bp;
      }

      // Reverb / Room
      if (params.room > 0.05) {
        const conv = offCtx.createConvolver();
        const duration = params.room > 0.5 ? 1.8 : 0.5;
        const decay = params.room > 0.5 ? 2.5 : 5.0;
        conv.buffer = generateReverbImpulse(offCtx, duration, decay);

        const dryGain = offCtx.createGain();
        dryGain.gain.value = 1.0 - params.room * 0.4;
        const wetGain = offCtx.createGain();
        wetGain.gain.value = params.room * 0.6;

        lastNode.connect(dryGain);
        lastNode.connect(conv);
        conv.connect(wetGain);

        const merger = offCtx.createGain();
        dryGain.connect(merger);
        wetGain.connect(merger);
        lastNode = merger;
      }

      // Master volume node
      const masterVol = offCtx.createGain();
      masterVol.gain.value = params.volume;
      lastNode.connect(masterVol);
      masterVol.connect(offCtx.destination);

      srcNode.start(0);
      const rendered = await offCtx.startRendering();
      const wavBlob = audioBufferToWav(rendered, targetSampleRate);
      return { buffer: rendered, blob: wavBlob };
    } catch {
      // Fall through to DSP fallback on any Web Audio error
    }
  }

  // Pure DSP fallback
  const dspOutput = applyDspFilters(processed, params, sampleRate);
  const outBuffer = {
    numberOfChannels: 1,
    sampleRate,
    length: dspOutput.length,
    duration: dspOutput.length / sampleRate,
    getChannelData: () => dspOutput,
  };
  const wavBlob = audioBufferToWav(outBuffer, targetSampleRate);
  return { buffer: outBuffer, blob: wavBlob };
}
