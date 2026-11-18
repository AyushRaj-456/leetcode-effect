/**
 * Audio cleanup and quality analysis for voice recordings.
 * All functions are pure or self-contained Web Audio utilities running strictly on-device.
 */

/**
 * Removes DC offset from audio channels by subtracting the mean amplitude.
 * @param {AudioBuffer|{ numberOfChannels: number, getChannelData: Function, length: number }} buffer
 * @returns {AudioBuffer|object}
 */
export function removeDcOffset(buffer) {
  if (!buffer) return buffer;
  const numChannels = buffer.numberOfChannels || 1;
  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i];
    }
    const mean = sum / (data.length || 1);
    for (let i = 0; i < data.length; i++) {
      data[i] -= mean;
    }
  }
  return buffer;
}

/**
 * Trims leading and trailing silence, keeping a specified padding duration.
 * @param {AudioBuffer} buffer
 * @param {number} threshold Amplitude threshold to consider silence (default 0.015)
 * @param {number} padSeconds Seconds of silence to preserve around audio (default 0.1)
 * @param {AudioContext|null} [ctx] Optional AudioContext to create returned buffer
 * @returns {AudioBuffer|object} Trimmed audio buffer
 */
export function trimSilence(buffer, threshold = 0.015, padSeconds = 0.1, ctx = null) {
  if (!buffer || buffer.length === 0) return buffer;
  const numChannels = buffer.numberOfChannels || 1;
  const sampleRate = buffer.sampleRate || 24000;
  const padSamples = Math.floor(padSeconds * sampleRate);

  let start = buffer.length;
  let end = 0;

  // Find start and end where any channel exceeds threshold
  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      if (Math.abs(data[i]) > threshold) {
        if (i < start) start = i;
        break;
      }
    }
    for (let i = data.length - 1; i >= 0; i--) {
      if (Math.abs(data[i]) > threshold) {
        if (i > end) end = i;
        break;
      }
    }
  }

  // If entirely silent, return a small silent buffer
  if (start > end) {
    const minLen = Math.max(1, padSamples);
    if (ctx && typeof ctx.createBuffer === 'function') {
      return ctx.createBuffer(numChannels, minLen, sampleRate);
    }
    return {
      numberOfChannels: numChannels,
      sampleRate,
      length: minLen,
      duration: minLen / sampleRate,
      getChannelData: () => new Float32Array(minLen),
    };
  }

  const trimmedStart = Math.max(0, start - padSamples);
  const trimmedEnd = Math.min(buffer.length, end + padSamples + 1);
  const newLength = Math.max(1, trimmedEnd - trimmedStart);

  let outBuffer;
  if (ctx && typeof ctx.createBuffer === 'function') {
    outBuffer = ctx.createBuffer(numChannels, newLength, sampleRate);
  } else {
    const channelArrays = [];
    for (let ch = 0; ch < numChannels; ch++) {
      const srcData = buffer.getChannelData(ch);
      channelArrays.push(srcData.subarray(trimmedStart, trimmedEnd));
    }
    outBuffer = {
      numberOfChannels: numChannels,
      sampleRate,
      length: newLength,
      duration: newLength / sampleRate,
      getChannelData: (ch) => channelArrays[ch] || channelArrays[0],
    };
    return outBuffer;
  }

  for (let ch = 0; ch < numChannels; ch++) {
    const src = buffer.getChannelData(ch);
    const dest = outBuffer.getChannelData(ch);
    dest.set(src.subarray(trimmedStart, trimmedEnd));
  }

  return outBuffer;
}

/**
 * Normalizes loudness to target RMS (~ -16 LUFS / RMS ~ 0.158), preventing clipping.
 * @param {AudioBuffer|object} buffer
 * @param {number} targetRms Target RMS level (default 0.158)
 * @param {number} maxPeak Maximum peak amplitude allowed (default 0.95)
 * @returns {AudioBuffer|object}
 */
export function normalizeLoudness(buffer, targetRms = 0.158, maxPeak = 0.95) {
  if (!buffer || buffer.length === 0) return buffer;
  const numChannels = buffer.numberOfChannels || 1;

  let sumSquares = 0;
  let peak = 0;
  let totalSamples = 0;

  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
      sumSquares += data[i] * data[i];
    }
    totalSamples += data.length;
  }

  const currentRms = Math.sqrt(sumSquares / (totalSamples || 1));
  if (currentRms < 0.0001) return buffer; // practically silent

  let gain = targetRms / currentRms;
  // If gain would push peak above maxPeak, cap gain to prevent clipping
  if (peak * gain > maxPeak) {
    gain = maxPeak / (peak || 1);
  }

  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.max(-1, Math.min(1, data[i] * gain));
    }
  }

  return buffer;
}

/**
 * Applies short linear fades at the start and end of the buffer to eliminate clicks.
 * @param {AudioBuffer|object} buffer
 * @param {number} fadeSeconds Duration of edge fade in seconds (default 0.008)
 * @returns {AudioBuffer|object}
 */
export function applyEdgeFades(buffer, fadeSeconds = 0.008) {
  if (!buffer || buffer.length === 0) return buffer;
  const numChannels = buffer.numberOfChannels || 1;
  const sampleRate = buffer.sampleRate || 24000;
  const fadeSamples = Math.min(Math.floor(fadeSeconds * sampleRate), Math.floor(buffer.length / 2));
  if (fadeSamples <= 0) return buffer;

  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    // Fade in
    for (let i = 0; i < fadeSamples; i++) {
      data[i] *= (i / fadeSamples);
    }
    // Fade out
    for (let i = 0; i < fadeSamples; i++) {
      const idx = data.length - 1 - i;
      data[idx] *= (i / fadeSamples);
    }
  }

  return buffer;
}

/**
 * Converts a multi-channel buffer to single-channel mono by averaging channels.
 * @param {AudioBuffer|object} buffer
 * @param {AudioContext|null} [ctx]
 * @returns {AudioBuffer|object}
 */
export function convertToMono(buffer, ctx = null) {
  if (!buffer) return buffer;
  const numChannels = buffer.numberOfChannels || 1;
  if (numChannels === 1) return buffer;

  const length = buffer.length;
  const sampleRate = buffer.sampleRate || 24000;
  const monoData = new Float32Array(length);

  for (let ch = 0; ch < numChannels; ch++) {
    const chData = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      monoData[i] += chData[i];
    }
  }
  const inv = 1 / numChannels;
  for (let i = 0; i < length; i++) {
    monoData[i] *= inv;
  }

  if (ctx && typeof ctx.createBuffer === 'function') {
    const out = ctx.createBuffer(1, length, sampleRate);
    out.getChannelData(0).set(monoData);
    return out;
  }

  return {
    numberOfChannels: 1,
    sampleRate,
    length,
    duration: length / sampleRate,
    getChannelData: () => monoData,
  };
}

/**
 * Analyzes audio recording quality and returns plain-language advisory feedback.
 * @param {AudioBuffer|object} buffer
 * @returns {{ ok: boolean, status: string, message: string }}
 */
export function analyzeRecordingQuality(buffer) {
  if (!buffer || buffer.length === 0) {
    return {
      ok: false,
      status: 'silent',
      message: 'Recording is empty or silent. Check your microphone.',
    };
  }

  const numChannels = buffer.numberOfChannels || 1;
  let sumSquares = 0;
  let peak = 0;
  let clipCount = 0;
  let totalSamples = 0;

  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
      if (abs >= 0.99) clipCount++;
      sumSquares += data[i] * data[i];
    }
    totalSamples += data.length;
  }

  const rms = Math.sqrt(sumSquares / (totalSamples || 1));

  if (rms < 0.005 && peak < 0.015) {
    return {
      ok: false,
      status: 'silent',
      message: 'Recording is silent. Check that your microphone is unmuted and working.',
    };
  }

  if (clipCount > 30 || peak >= 0.995) {
    return {
      ok: false,
      status: 'clipping',
      message: 'Recording is too loud and clipping. Try moving a little further from the microphone.',
    };
  }

  if (rms < 0.035) {
    return {
      ok: true,
      status: 'quiet',
      message: 'Recording is slightly quiet, but normalized automatically. You may want to speak closer to the mic next time.',
    };
  }

  return {
    ok: true,
    status: 'good',
    message: 'Sound levels are clear and well-balanced.',
  };
}

/**
 * Encodes an AudioBuffer to a 24 kHz 16-bit mono WAV Blob.
 * Performs linear resampling if the buffer sample rate is not 24 kHz.
 * @param {AudioBuffer|object} buffer
 * @param {number} targetSampleRate (default 24000)
 * @returns {Blob}
 */
export function audioBufferToWav(buffer, targetSampleRate = 24000) {
  if (!buffer) return new Blob([], { type: 'audio/wav' });

  // Convert to mono first
  const mono = convertToMono(buffer);
  const srcRate = mono.sampleRate || 24000;
  const srcData = mono.getChannelData(0);

  // Resample to targetSampleRate if necessary
  let samples;
  if (srcRate === targetSampleRate) {
    samples = srcData;
  } else {
    const ratio = srcRate / targetSampleRate;
    const newLen = Math.round(srcData.length / ratio);
    samples = new Float32Array(newLen);
    for (let i = 0; i < newLen; i++) {
      const srcIdx = i * ratio;
      const idxFloor = Math.floor(srcIdx);
      const idxCeil = Math.min(srcData.length - 1, idxFloor + 1);
      const frac = srcIdx - idxFloor;
      samples[i] = srcData[idxFloor] * (1 - frac) + srcData[idxCeil] * frac;
    }
  }

  // Cap duration at ~6.5 seconds (max ~156,000 samples @ 24kHz)
  const maxSamples = Math.floor(targetSampleRate * 6.5);
  if (samples.length > maxSamples) {
    samples = samples.subarray(0, maxSamples);
  }

  const numChannels = 1;
  const bytesPerSample = 2; // 16-bit
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = targetSampleRate * blockAlign;
  const dataByteLength = samples.length * bytesPerSample;
  const totalLength = 44 + dataByteLength;

  const arrayBuffer = new ArrayBuffer(totalLength);
  const view = new DataView(arrayBuffer);

  function writeString(offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  // RIFF header
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, 'WAVE');

  // fmt chunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);          // chunk size (16 for PCM)
  view.setUint16(20, 1, true);           // PCM format = 1
  view.setUint16(22, numChannels, true);
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);          // bits per sample

  // data chunk
  writeString(36, 'data');
  view.setUint32(40, dataByteLength, true);

  // Write 16-bit PCM samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const val = s < 0 ? s * 0x8000 : s * 0x7FFF;
    view.setInt16(offset, Math.round(val), true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}
