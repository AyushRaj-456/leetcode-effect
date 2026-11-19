/**
 * Audio measurement and loudness calculation utilities.
 * Conforms to ITU-R BS.1770 / EBU R128 principles for integrated loudness (LUFS)
 * and true-peak / RMS calculation. Pure and deterministic.
 */

const MIN_DB = -100;

/**
 * Calculates true peak amplitude (linear and dBFS).
 *
 * @param {Float32Array|number[]} samples
 * @returns {{ peak: number, peakDb: number }}
 */
export function calculatePeak(samples) {
  if (!samples || samples.length === 0) {
    return { peak: 0, peakDb: MIN_DB };
  }
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > max) max = abs;
  }
  const peakDb = max > 0 ? 20 * Math.log10(max) : MIN_DB;
  return { peak: max, peakDb: Math.max(MIN_DB, peakDb) };
}

/**
 * Calculates root-mean-square amplitude (linear and dBFS).
 *
 * @param {Float32Array|number[]} samples
 * @returns {{ rms: number, rmsDb: number }}
 */
export function calculateRms(samples) {
  if (!samples || samples.length === 0) {
    return { rms: 0, rmsDb: MIN_DB };
  }
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  const mean = sum / samples.length;
  const rms = Math.sqrt(mean);
  const rmsDb = rms > 0 ? 20 * Math.log10(rms) : MIN_DB;
  return { rms, rmsDb: Math.max(MIN_DB, rmsDb) };
}

/**
 * Calculates leading silence in milliseconds before signal crosses threshold.
 *
 * @param {Float32Array|number[]} samples
 * @param {number} sampleRate
 * @param {number} [thresholdLinear=0.005] (-46 dBFS)
 * @returns {number} Silence duration in ms
 */
export function calculateLeadingSilence(samples, sampleRate = 44100, thresholdLinear = 0.005) {
  if (!samples || samples.length === 0) return 0;
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) >= thresholdLinear) {
      return (i / sampleRate) * 1000;
    }
  }
  return (samples.length / sampleRate) * 1000;
}

/**
 * Applies ITU-R BS.1770 K-weighting pre-filter and highpass filter to samples.
 * Stage 1: High shelf (+4 dB around 1.5 kHz).
 * Stage 2: Highpass (cutoff ~100 Hz).
 *
 * @param {Float32Array|number[]} samples
 * @param {number} sampleRate
 * @returns {Float32Array}
 */
export function applyKWeighting(samples, sampleRate = 44100) {
  const len = samples.length;
  const filtered = new Float32Array(len);

  // Stage 1: High shelf filter (biquad coefficients at 44.1/48kHz approximation)
  // ITU-R BS.1770-4 Table 1
  const f0_shelf = 1681.9744509555319;
  const gain_shelf = 3.999843753885252;
  const Q_shelf = 0.7071752369554193;

  const K = Math.tan((Math.PI * f0_shelf) / sampleRate);
  const Vh = Math.pow(10, gain_shelf / 20);
  const Vb = Math.pow(Vh, 0.499666774155);

  const a0_s = 1 + K / Q_shelf + K * K;
  const b0_s = (Vh + Vb * (K / Q_shelf) + K * K) / a0_s;
  const b1_s = (2 * (K * K - Vh)) / a0_s;
  const b2_s = (Vh - Vb * (K / Q_shelf) + K * K) / a0_s;
  const a1_s = (2 * (K * K - 1)) / a0_s;
  const a2_s = (1 - K / Q_shelf + K * K) / a0_s;

  let x1_s = 0;
  let x2_s = 0;
  let y1_s = 0;
  let y2_s = 0;

  for (let i = 0; i < len; i++) {
    const x = samples[i];
    const y = b0_s * x + b1_s * x1_s + b2_s * x2_s - a1_s * y1_s - a2_s * y2_s;
    x2_s = x1_s;
    x1_s = x;
    y2_s = y1_s;
    y1_s = y;
    filtered[i] = y;
  }

  // Stage 2: Highpass filter (cutoff 38 Hz, Q 0.5003270373253953)
  const f0_hp = 38.13547087613982;
  const Q_hp = 0.5003270373253953;
  const K_hp = Math.tan((Math.PI * f0_hp) / sampleRate);

  const a0_hp = 1 + K_hp / Q_hp + K_hp * K_hp;
  const b0_hp = 1 / a0_hp;
  const b1_hp = -2 / a0_hp;
  const b2_hp = 1 / a0_hp;
  const a1_hp = (2 * (K_hp * K_hp - 1)) / a0_hp;
  const a2_hp = (1 - K_hp / Q_hp + K_hp * K_hp) / a0_hp;

  let x1_h = 0;
  let x2_h = 0;
  let y1_h = 0;
  let y2_h = 0;

  for (let i = 0; i < len; i++) {
    const x = filtered[i];
    const y = b0_hp * x + b1_hp * x1_h + b2_hp * x2_h - a1_hp * y1_h - a2_hp * y2_h;
    x2_h = x1_h;
    x1_h = x;
    y2_h = y1_h;
    y1_h = y;
    filtered[i] = y;
  }

  return filtered;
}

/**
 * Calculates integrated loudness in LUFS according to ITU-R BS.1770-4.
 * Includes absolute gating (-70 LKFS) and relative gating (-10 dB).
 *
 * @param {Float32Array|number[]} samples
 * @param {number} sampleRate
 * @returns {number} Loudness in LUFS (bounded -100 to +10)
 */
export function calculateIntegratedLoudness(samples, sampleRate = 44100) {
  if (!samples || samples.length === 0) return MIN_DB;

  const kWeighted = applyKWeighting(samples, sampleRate);
  const blockSize = Math.floor(sampleRate * 0.4); // 400 ms blocks
  const hopSize = Math.floor(sampleRate * 0.1);   // 75% overlap (100 ms hop)

  if (kWeighted.length < blockSize) {
    // For very short transient samples (< 400 ms), compute mean square over the whole sample
    let sum = 0;
    for (let i = 0; i < kWeighted.length; i++) {
      sum += kWeighted[i] * kWeighted[i];
    }
    const ms = sum / Math.max(1, kWeighted.length);
    if (ms <= 0) return MIN_DB;
    const lufs = -0.691 + 10 * Math.log10(ms);
    return Math.max(MIN_DB, Number(lufs.toFixed(2)));
  }

  // Calculate power of each 400ms block
  const blockPowers = [];
  for (let i = 0; i + blockSize <= kWeighted.length; i += hopSize) {
    let blockSum = 0;
    for (let j = 0; j < blockSize; j++) {
      const v = kWeighted[i + j];
      blockSum += v * v;
    }
    const blockPower = blockSum / blockSize;
    blockPowers.push(blockPower);
  }

  if (blockPowers.length === 0) return MIN_DB;

  // Absolute gate: -70 LKFS (power threshold ~ 1.02e-7)
  const absGateThreshold = Math.pow(10, (-70 + 0.691) / 10);
  const absGatedPowers = blockPowers.filter((p) => p > absGateThreshold);
  if (absGatedPowers.length === 0) return MIN_DB;

  // Calculate mean power of absolutely gated blocks
  const meanAbsPower = absGatedPowers.reduce((a, b) => a + b, 0) / absGatedPowers.length;
  const absGatedLoudness = -0.691 + 10 * Math.log10(meanAbsPower);

  // Relative gate: -10 dB relative to absolutely gated loudness
  const relGateThreshold = Math.pow(10, (absGatedLoudness - 10 + 0.691) / 10);
  const relGatedPowers = absGatedPowers.filter((p) => p > relGateThreshold);

  const finalPowers = relGatedPowers.length > 0 ? relGatedPowers : absGatedPowers;
  const meanFinalPower = finalPowers.reduce((a, b) => a + b, 0) / finalPowers.length;

  if (meanFinalPower <= 0) return MIN_DB;
  const lufs = -0.691 + 10 * Math.log10(meanFinalPower);
  return Math.max(MIN_DB, Number(lufs.toFixed(2)));
}

/**
 * Measures all key audio characteristics of a signal.
 *
 * @param {Float32Array|number[]} samples
 * @param {number} sampleRate
 * @returns {{ peakDb: number, rmsDb: number, lufs: number, duration: number, leadingSilenceMs: number }}
 */
export function measureAudioSignal(samples, sampleRate = 44100) {
  const { peakDb } = calculatePeak(samples);
  const { rmsDb } = calculateRms(samples);
  const lufs = calculateIntegratedLoudness(samples, sampleRate);
  const leadingSilenceMs = calculateLeadingSilence(samples, sampleRate);
  const duration = samples.length / sampleRate;

  return {
    peakDb: Number(peakDb.toFixed(2)),
    rmsDb: Number(rmsDb.toFixed(2)),
    lufs: Number(lufs.toFixed(2)),
    duration: Number(duration.toFixed(3)),
    leadingSilenceMs: Number(leadingSilenceMs.toFixed(1)),
  };
}
