/**
 * Pure audio helpers for custom sounds: peak detection, loudness analysis,
 * waveform data extraction, source validation, and theme reference cleanup.
 */

export function isLoudAudio(peak) {
  return typeof peak === 'number' && peak >= 0.92;
}

export function calcPeakLoudness(channelData) {
  if (!channelData || !channelData.length) return 0;
  let max = 0;
  for (let i = 0; i < channelData.length; i++) {
    const abs = Math.abs(channelData[i]);
    if (abs > max) max = abs;
  }
  return max;
}

export function calcNormalizedGain(peak, targetPeak = 0.85) {
  if (!peak || peak <= 0) return 1;
  const gain = targetPeak / peak;
  return Math.min(2, Math.max(0.1, Math.round(gain * 100) / 100));
}

export function calcAudioPeaks(channelData, numBins = 120) {
  if (!channelData || !channelData.length) return new Array(numBins).fill(0);
  const step = Math.floor(channelData.length / numBins);
  const peaks = [];

  for (let b = 0; b < numBins; b++) {
    const start = b * step;
    const end = Math.min(start + step, channelData.length);
    let max = 0;
    for (let i = start; i < end; i++) {
      const abs = Math.abs(channelData[i]);
      if (abs > max) max = abs;
    }
    peaks.push(Math.round(max * 1000) / 1000);
  }
  return peaks;
}

export function validateSoundSource(item) {
  if (typeof item === 'string') {
    if (!item.trim()) return { ok: false, error: 'Sound source string cannot be empty' };
    return { ok: true, source: item.trim() };
  }
  if (!item || typeof item !== 'object') {
    return { ok: false, error: 'Sound source must be a string or object' };
  }
  if (typeof item.src !== 'string' || !item.src.trim()) {
    return { ok: false, error: 'Sound source object requires a non-empty src' };
  }
  if (item.start !== undefined) {
    if (typeof item.start !== 'number' || !Number.isFinite(item.start) || item.start < 0) {
      return { ok: false, error: 'Sound start must be a non-negative number' };
    }
  }
  if (item.end !== undefined) {
    if (typeof item.end !== 'number' || !Number.isFinite(item.end)) {
      return { ok: false, error: 'Sound end must be a finite number' };
    }
    if (item.start !== undefined && item.end <= item.start) {
      return { ok: false, error: 'Sound end must be strictly greater than start' };
    }
  }
  if (item.volume !== undefined) {
    if (typeof item.volume !== 'number' || item.volume < 0 || item.volume > 1) {
      return { ok: false, error: 'Sound volume must be between 0 and 1' };
    }
  }
  return { ok: true, source: item };
}

export function cleanThemeSoundReferences(customThemes, deletedRef) {
  if (!Array.isArray(customThemes) || !deletedRef) return customThemes || [];

  return customThemes.map((theme) => {
    const next = JSON.parse(JSON.stringify(theme));
    for (const side of ['accepted', 'rejected']) {
      const sources = next[side]?.sound?.sources;
      if (Array.isArray(sources)) {
        next[side].sound.sources = sources.filter((s) => {
          const ref = typeof s === 'object' ? s.src : s;
          return ref !== deletedRef;
        });
        // If all sources were removed, fall back to safe default
        if (next[side].sound.sources.length === 0) {
          next[side].sound.sources = [side === 'accepted' ? 'builtin:victory-rise' : 'builtin:defeat-down'];
        }
      }
    }
    return next;
  });
}
