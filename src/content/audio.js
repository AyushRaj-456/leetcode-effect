import { resolveAssetUrl } from '../shared/assets.js';
import { pickVoice } from '../voice/tts-match.js';
import { pickSoundSource } from './sound-packs.js';
import { SOUND_TRIMS } from './sound-trims.js';
import { SOUND_POLARITY, VOICE_CATEGORY_POLARITY } from './verdict.js';

let ctx = null;
let autoplayWarned = false;
let masterLimiter = null;
let ambientBus = null;
const activeGainNodes = new Set();
const activeAudioElements = new Set();
const activeAmbienceNodes = new Set();
let lastPlayedSource = null;

function handleAudioBlocked(err) {
  if (!autoplayWarned) {
    autoplayWarned = true;
    console.debug('[LeetCode Effects] sound blocked or failed:', err);
  }
}

function setupAudioGraph(c) {
  if (!masterLimiter && typeof c.createDynamicsCompressor === 'function') {
    try {
      masterLimiter = c.createDynamicsCompressor();
      // True peak limiter: threshold -1.0 dBFS, ratio 20:1, knee 0, attack 1ms, release 50ms
      masterLimiter.threshold.setValueAtTime(-1.0, c.currentTime);
      masterLimiter.knee.setValueAtTime(0, c.currentTime);
      masterLimiter.ratio.setValueAtTime(20, c.currentTime);
      masterLimiter.attack.setValueAtTime(0.001, c.currentTime);
      masterLimiter.release.setValueAtTime(0.05, c.currentTime);

      // Brickwall ceiling clamp at -1.0 dBFS (0.89125 linear)
      if (typeof c.createWaveShaper === 'function') {
        const shaper = c.createWaveShaper();
        const curve = new Float32Array(65536);
        const CEIL = 0.89125;
        for (let i = 0; i < 65536; i++) {
          const x = (i / 32768) - 1;
          curve[i] = Math.max(-CEIL, Math.min(CEIL, x));
        }
        shaper.curve = curve;
        masterLimiter.connect(shaper);
        shaper.connect(c.destination);
      } else {
        masterLimiter.connect(c.destination);
      }
    } catch {
      masterLimiter = null;
    }
  }
  if (!ambientBus && typeof c.createGain === 'function') {
    try {
      ambientBus = c.createGain();
      ambientBus.gain.setValueAtTime(1.0, c.currentTime);
      if (masterLimiter) {
        ambientBus.connect(masterLimiter);
      } else {
        ambientBus.connect(c.destination);
      }
    } catch {
      ambientBus = null;
    }
  }
}

function getCtx() {
  if (!ctx && (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext))) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch((err) => handleAudioBlocked(err));
  }
  if (ctx) setupAudioGraph(ctx);
  return ctx;
}

export async function ensureAudioRunning(customCtx = null) {
  const c = customCtx || getCtx();
  if (!c) return null;
  if (c.state === 'suspended') {
    try {
      await c.resume();
    } catch (err) {
      handleAudioBlocked(err);
    }
  }
  return c;
}

if (typeof window !== 'undefined') {
  const primeAudio = () => {
    try {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => { });
      } else if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        setupAudioGraph(ctx);
      }
    } catch { /* ignore */ }
    window.removeEventListener('pointerdown', primeAudio);
    window.removeEventListener('keydown', primeAudio);
    window.removeEventListener('click', primeAudio);
  };
  window.addEventListener('pointerdown', primeAudio, { passive: true });
  window.addEventListener('keydown', primeAudio, { passive: true });
  window.addEventListener('click', primeAudio, { passive: true });
}

// Low-level WebAudio synthesis primitives
function tone(c, out, { f, t = 0, d = 0.2, type = 'sine', g = 0.5, slideTo = null }) {
  const o = c.createOscillator();
  const gain = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, c.currentTime + t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), c.currentTime + t + d);
  gain.gain.setValueAtTime(0.0001, c.currentTime + t);
  gain.gain.exponentialRampToValueAtTime(g, c.currentTime + t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d);
  o.connect(gain).connect(out);
  o.start(c.currentTime + t);
  o.stop(c.currentTime + t + d + 0.05);
}

function noise(c, out, { t = 0, d = 0.2, g = 0.4, filterFreq = null, filterType = 'lowpass' }) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  const gain = c.createGain();
  src.buffer = buf;
  gain.gain.setValueAtTime(0.0001, c.currentTime + t);
  gain.gain.exponentialRampToValueAtTime(g, c.currentTime + t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d);

  if (filterFreq) {
    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, c.currentTime + t);
    src.connect(filter).connect(gain).connect(out);
  } else {
    src.connect(gain).connect(out);
  }
  src.start(c.currentTime + t);
}

// 28+ copyright-free, synthesized original WebAudio sound effects
export const BUILTIN = {
  // Existing themes
  'victory-rise': (c, o) => [523, 659, 784, 1047].forEach((f, i) => tone(c, o, { f, t: i * 0.09, d: 0.35, type: 'square', g: 0.22 })),
  'victory-chime': (c, o) => [880, 1320, 1760].forEach((f, i) => tone(c, o, { f, t: i * 0.12, d: 0.7, type: 'sine', g: 0.3 })),
  'ko-hit': (c, o) => {
    noise(c, o, { d: 0.25, g: 0.6 });
    tone(c, o, { f: 140, d: 0.5, type: 'sawtooth', g: 0.6, slideTo: 40 });
    tone(c, o, { f: 880, t: 0.18, d: 0.5, type: 'triangle', g: 0.3 });
  },
  'level-up': (c, o) => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, o, { f, t: i * 0.07, d: 0.25, type: 'triangle', g: 0.3 })),
  'defeat-down': (c, o) => [392, 349, 311, 262].forEach((f, i) => tone(c, o, { f, t: i * 0.18, d: 0.4, type: 'sawtooth', g: 0.22 })),
  'defeat-buzz': (c, o) => {
    tone(c, o, { f: 110, d: 0.5, type: 'square', g: 0.3 });
    tone(c, o, { f: 104, d: 0.5, type: 'square', g: 0.3 });
  },
  'glitch': (c, o) => {
    for (let i = 0; i < 6; i++) {
      noise(c, o, { t: i * 0.05, d: 0.04, g: 0.25 });
      tone(c, o, { f: 200 + Math.random() * 1200, t: i * 0.05, d: 0.04, type: 'square', g: 0.15 });
    }
  },

  // New synthesized sounds (Task 1)
  'fanfare': (c, o) => {
    const notes = [
      { f: 261.6, t: 0.00, d: 0.18, type: 'triangle', g: 0.3 },
      { f: 329.6, t: 0.09, d: 0.18, type: 'triangle', g: 0.3 },
      { f: 392.0, t: 0.18, d: 0.18, type: 'triangle', g: 0.3 },
      { f: 523.3, t: 0.28, d: 0.55, type: 'sawtooth', g: 0.35 },
      { f: 659.3, t: 0.32, d: 0.50, type: 'sawtooth', g: 0.25 },
      { f: 1046.5, t: 0.36, d: 0.70, type: 'sine', g: 0.3 },
    ];
    notes.forEach((n) => tone(c, o, n));
  },

  'power-up': (c, o) => {
    tone(c, o, { f: 220, slideTo: 1320, t: 0, d: 0.45, type: 'sawtooth', g: 0.3 });
    tone(c, o, { f: 440, slideTo: 1760, t: 0.05, d: 0.45, type: 'sine', g: 0.25 });
    for (let i = 0; i < 5; i++) {
      tone(c, o, { f: 880 + i * 220, t: 0.15 + i * 0.05, d: 0.1, type: 'triangle', g: 0.2 });
    }
  },

  'katana-slash': (c, o) => {
    noise(c, o, { t: 0, d: 0.18, g: 0.7, filterFreq: 1800, filterType: 'highpass' });
    tone(c, o, { f: 2800, slideTo: 600, t: 0.02, d: 0.16, type: 'sawtooth', g: 0.45 });
    tone(c, o, { f: 1400, t: 0.08, d: 0.3, type: 'sine', g: 0.25 });
  },

  'coin-cascade': (c, o) => {
    const coins = [
      { f1: 987, f2: 1318, t: 0.00 },
      { f1: 1108, f2: 1480, t: 0.10 },
      { f1: 1244, f2: 1661, t: 0.20 },
      { f1: 1318, f2: 2093, t: 0.30 },
    ];
    coins.forEach(({ f1, f2, t }) => {
      tone(c, o, { f: f1, t, d: 0.12, type: 'sine', g: 0.25 });
      tone(c, o, { f: f2, t: t + 0.04, d: 0.25, type: 'square', g: 0.2 });
    });
  },

  'boss-ko': (c, o) => {
    noise(c, o, { t: 0, d: 0.4, g: 0.75 });
    tone(c, o, { f: 110, slideTo: 28, t: 0, d: 0.7, type: 'sawtooth', g: 0.7 });
    tone(c, o, { f: 60, slideTo: 22, t: 0.05, d: 1.0, type: 'sine', g: 0.8 });
    tone(c, o, { f: 1760, slideTo: 220, t: 0.12, d: 0.6, type: 'triangle', g: 0.25 });
  },

  'airhorn-burst': (c, o) => {
    const blasts = [0.00, 0.14, 0.28];
    blasts.forEach((t) => {
      tone(c, o, { f: 466.16, t, d: 0.11, type: 'sawtooth', g: 0.35 }); // Bb4
      tone(c, o, { f: 587.33, t, d: 0.11, type: 'square', g: 0.25 });   // D5
      tone(c, o, { f: 698.46, t, d: 0.11, type: 'sawtooth', g: 0.25 }); // F5
      tone(c, o, { f: 932.33, t, d: 0.11, type: 'sine', g: 0.2 });       // Bb5
    });
  },

  'dramatic-sting': (c, o) => {
    tone(c, o, { f: 130.81, t: 0, d: 0.7, type: 'sawtooth', g: 0.4 }); // C3
    tone(c, o, { f: 155.56, t: 0, d: 0.7, type: 'sawtooth', g: 0.4 }); // Eb3
    tone(c, o, { f: 185.00, t: 0, d: 0.7, type: 'sawtooth', g: 0.4 }); // F#3
    tone(c, o, { f: 65.41, slideTo: 30, t: 0, d: 0.8, type: 'sine', g: 0.6 });
    noise(c, o, { t: 0, d: 0.2, g: 0.3 });
  },

  'sad-trombone': (c, o) => {
    const slides = [
      { f: 293.66, slideTo: 277.18, t: 0.00, d: 0.28 }, // D4 -> C#4
      { f: 277.18, slideTo: 261.63, t: 0.32, d: 0.28 }, // C#4 -> C4
      { f: 261.63, slideTo: 246.94, t: 0.64, d: 0.32 }, // C4 -> B3
      { f: 246.94, slideTo: 185.00, t: 1.00, d: 0.65 }, // B3 -> F#3 (wah wah drop)
    ];
    slides.forEach((s) => tone(c, o, { ...s, type: 'sawtooth', g: 0.28 }));
  },

  'record-scratch': (c, o) => {
    noise(c, o, { t: 0.00, d: 0.08, g: 0.6, filterFreq: 1200, filterType: 'bandpass' });
    tone(c, o, { f: 900, slideTo: 180, t: 0.02, d: 0.12, type: 'sawtooth', g: 0.4 });
    noise(c, o, { t: 0.12, d: 0.14, g: 0.7, filterFreq: 700, filterType: 'lowpass' });
    tone(c, o, { f: 550, slideTo: 90, t: 0.14, d: 0.15, type: 'square', g: 0.35 });
  },

  'heartbeat': (c, o) => {
    // Lub-dub ... lub-dub with natural chest resonance
    tone(c, o, { f: 120, slideTo: 48, t: 0.00, d: 0.18, type: 'sine', g: 0.55 });
    tone(c, o, { f: 68, slideTo: 38, t: 0.00, d: 0.22, type: 'triangle', g: 0.6 });
    tone(c, o, { f: 105, slideTo: 42, t: 0.22, d: 0.18, type: 'sine', g: 0.5 });
    tone(c, o, { f: 55, slideTo: 32, t: 0.22, d: 0.22, type: 'triangle', g: 0.55 });

    tone(c, o, { f: 120, slideTo: 48, t: 0.70, d: 0.18, type: 'sine', g: 0.55 });
    tone(c, o, { f: 68, slideTo: 38, t: 0.70, d: 0.22, type: 'triangle', g: 0.6 });
    tone(c, o, { f: 105, slideTo: 42, t: 0.92, d: 0.18, type: 'sine', g: 0.5 });
    tone(c, o, { f: 55, slideTo: 32, t: 0.92, d: 0.22, type: 'triangle', g: 0.55 });
  },

  'thunder': (c, o) => {
    noise(c, o, { t: 0.00, d: 0.18, g: 0.85 }); // Initial lightning crack
    noise(c, o, { t: 0.08, d: 1.10, g: 0.60, filterFreq: 320, filterType: 'lowpass' }); // Low rolling rumble
    tone(c, o, { f: 75, slideTo: 25, t: 0.04, d: 0.9, type: 'triangle', g: 0.5 });
  },

  'laser-blast': (c, o) => {
    tone(c, o, { f: 2400, slideTo: 120, t: 0.00, d: 0.22, type: 'sawtooth', g: 0.4 });
    tone(c, o, { f: 1800, slideTo: 90, t: 0.03, d: 0.20, type: 'sine', g: 0.3 });
  },

  'pixel-jump': (c, o) => {
    tone(c, o, { f: 160, slideTo: 640, t: 0.00, d: 0.15, type: 'square', g: 0.3 });
  },

  'retro-game-over': (c, o) => {
    const notes = [
      { f: 523.25, t: 0.00, d: 0.18 }, // C5
      { f: 392.00, t: 0.18, d: 0.18 }, // G4
      { f: 311.13, t: 0.36, d: 0.22 }, // Eb4
      { f: 261.63, t: 0.58, d: 0.45 }, // C4
    ];
    notes.forEach((n) => tone(c, o, { ...n, type: 'square', g: 0.25 }));
  },

  'magic-sparkle': (c, o) => {
    [1046.5, 1318.5, 1567.98, 2093.0, 2637.0].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.07, d: 0.35, type: 'sine', g: 0.25 });
    });
  },

  'sub-drop': (c, o) => {
    tone(c, o, { f: 130, slideTo: 32, t: 0.00, d: 0.85, type: 'sine', g: 0.8 });
  },

  'zen-gong': (c, o) => {
    [185, 370, 555, 925].forEach((f, i) => {
      tone(c, o, { f, t: 0.00, d: 1.4 - i * 0.2, type: 'sine', g: 0.35 / (i + 1) });
    });
    noise(c, o, { t: 0, d: 0.08, g: 0.3, filterFreq: 600, filterType: 'lowpass' });
  },

  'speed-whoosh': (c, o) => {
    noise(c, o, { t: 0.00, d: 0.28, g: 0.5, filterFreq: 1400, filterType: 'bandpass' });
    tone(c, o, { f: 280, slideTo: 720, t: 0.00, d: 0.15, type: 'sine', g: 0.2 });
    tone(c, o, { f: 720, slideTo: 180, t: 0.15, d: 0.15, type: 'sine', g: 0.15 });
  },

  'buzzer-deny': (c, o) => {
    tone(c, o, { f: 115, t: 0.00, d: 0.38, type: 'sawtooth', g: 0.35 });
    tone(c, o, { f: 122, t: 0.00, d: 0.38, type: 'sawtooth', g: 0.35 });
  },

  'applause-burst': (c, o) => {
    noise(c, o, { t: 0.00, d: 0.85, g: 0.45, filterFreq: 2200, filterType: 'bandpass' });
    for (let i = 0; i < 6; i++) {
      tone(c, o, { f: 600 + Math.random() * 400, t: 0.1 + i * 0.1, d: 0.08, type: 'triangle', g: 0.15 });
    }
  },

  'combo-ping': (c, o) => {
    tone(c, o, { f: 1760, slideTo: 1700, t: 0.00, d: 0.22, type: 'sine', g: 0.35 });
    tone(c, o, { f: 3520, t: 0.00, d: 0.08, type: 'triangle', g: 0.15 });
  },

  'cyber-glitch': (c, o) => {
    for (let i = 0; i < 7; i++) {
      const freq = 180 + (i * 230) % 1600;
      tone(c, o, { f: freq, t: i * 0.04, d: 0.035, type: i % 2 === 0 ? 'square' : 'sawtooth', g: 0.2 });
      noise(c, o, { t: i * 0.04, d: 0.03, g: 0.18 });
    }
  },

  // Weather
  'weather-thunder': (c, o) => {
    noise(c, o, { t: 0, d: 0.15, g: 0.8 });
    noise(c, o, { t: 0.05, d: 1.4, g: 0.65, filterFreq: 260, filterType: 'lowpass' });
    tone(c, o, { f: 80, slideTo: 22, t: 0.04, d: 1.2, type: 'triangle', g: 0.55 });
    tone(c, o, { f: 45, slideTo: 18, t: 0.2, d: 1.5, type: 'sine', g: 0.6 });
  },
  'weather-rain': (c, o) => {
    noise(c, o, { t: 0, d: 1.2, g: 0.35, filterFreq: 2400, filterType: 'bandpass' });
    for (let i = 0; i < 6; i++) {
      noise(c, o, { t: i * 0.15, d: 0.08, g: 0.2, filterFreq: 3200, filterType: 'highpass' });
    }
  },
  'weather-wind-howl': (c, o) => {
    noise(c, o, { t: 0, d: 1.5, g: 0.4, filterFreq: 600, filterType: 'bandpass' });
    tone(c, o, { f: 380, slideTo: 520, t: 0.1, d: 0.8, type: 'sine', g: 0.2 });
    tone(c, o, { f: 520, slideTo: 340, t: 0.8, d: 0.7, type: 'sine', g: 0.2 });
  },
  'weather-sandstorm': (c, o) => {
    noise(c, o, { t: 0, d: 1.4, g: 0.5, filterFreq: 1800, filterType: 'highpass' });
    noise(c, o, { t: 0.1, d: 1.2, g: 0.35, filterFreq: 450, filterType: 'lowpass' });
  },
  'weather-blizzard': (c, o) => {
    noise(c, o, { t: 0, d: 1.6, g: 0.45, filterFreq: 1200, filterType: 'bandpass' });
    tone(c, o, { f: 620, slideTo: 780, t: 0.15, d: 0.7, type: 'triangle', g: 0.18 });
    tone(c, o, { f: 780, slideTo: 550, t: 0.85, d: 0.65, type: 'sine', g: 0.15 });
  },
  'weather-tornado': (c, o) => {
    tone(c, o, { f: 55, slideTo: 35, t: 0, d: 1.8, type: 'sawtooth', g: 0.5 });
    noise(c, o, { t: 0, d: 1.8, g: 0.5, filterFreq: 500, filterType: 'lowpass' });
    tone(c, o, { f: 440, slideTo: 480, t: 0.4, d: 0.8, type: 'sine', g: 0.15 });
  },

  // Space
  'space-rocket-rumble': (c, o) => {
    noise(c, o, { t: 0, d: 0.3, g: 0.7, filterFreq: 800, filterType: 'bandpass' });
    noise(c, o, { t: 0.15, d: 1.6, g: 0.75, filterFreq: 220, filterType: 'lowpass' });
    tone(c, o, { f: 60, slideTo: 32, t: 0.1, d: 1.5, type: 'sawtooth', g: 0.6 });
    tone(c, o, { f: 38, slideTo: 24, t: 0.2, d: 1.6, type: 'sine', g: 0.7 });
  },
  'space-thruster': (c, o) => {
    noise(c, o, { t: 0, d: 0.4, g: 0.65, filterFreq: 1500, filterType: 'highpass' });
    tone(c, o, { f: 320, slideTo: 80, t: 0.02, d: 0.35, type: 'sine', g: 0.3 });
  },
  'space-orbital-sunrise': (c, o) => {
    [261.6, 329.6, 392.0, 523.3, 659.3].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.12, d: 1.2, type: 'sine', g: 0.22 / (i * 0.2 + 1) });
    });
  },
  'space-lunar-silence': (c, o) => {
    tone(c, o, { f: 55, t: 0, d: 1.5, type: 'sine', g: 0.4 });
    tone(c, o, { f: 1200, t: 0.3, d: 0.12, type: 'sine', g: 0.15 });
  },
  'space-hyperspace': (c, o) => {
    tone(c, o, { f: 110, slideTo: 1760, t: 0, d: 0.9, type: 'sawtooth', g: 0.35 });
    noise(c, o, { t: 0.3, d: 0.7, g: 0.5, filterFreq: 2200, filterType: 'bandpass' });
    tone(c, o, { f: 88, slideTo: 30, t: 0.85, d: 0.5, type: 'sine', g: 0.6 });
  },
  'space-warp-hum': (c, o) => {
    tone(c, o, { f: 90, slideTo: 120, t: 0, d: 0.7, type: 'triangle', g: 0.35 });
    tone(c, o, { f: 120, slideTo: 85, t: 0.7, d: 0.7, type: 'triangle', g: 0.35 });
  },

  // City (Neon / Sunset / Street mood)
  'city-neon-sunset': (c, o) => {
    [220, 277.2, 329.6, 415.3, 554.4].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.08, d: 1.1, type: 'sawtooth', g: 0.22 });
    });
    tone(c, o, { f: 110, t: 0.1, d: 1.2, type: 'sine', g: 0.4 });
  },
  'city-wet-asphalt': (c, o) => {
    noise(c, o, { t: 0, d: 1.2, g: 0.35, filterFreq: 1800, filterType: 'bandpass' });
    noise(c, o, { t: 0.2, d: 0.5, g: 0.35, filterFreq: 800, filterType: 'lowpass' });
  },
  'city-getaway-rev': (c, o) => {
    tone(c, o, { f: 65, slideTo: 190, t: 0, d: 0.6, type: 'sawtooth', g: 0.5 });
    noise(c, o, { t: 0.35, d: 0.4, g: 0.45, filterFreq: 2800, filterType: 'bandpass' });
    tone(c, o, { f: 190, slideTo: 280, t: 0.6, d: 0.5, type: 'sawtooth', g: 0.45 });
  },
  'city-beachfront-cruise': (c, o) => {
    noise(c, o, { t: 0, d: 1.4, g: 0.3, filterFreq: 900, filterType: 'lowpass' });
    [392, 493.9, 587.3, 784].forEach((f, i) => {
      tone(c, o, { f, t: 0.15 + i * 0.1, d: 0.8, type: 'sine', g: 0.2 });
    });
  },
  'city-skyline-searchlight': (c, o) => {
    for (let i = 0; i < 6; i++) {
      noise(c, o, { t: i * 0.18, d: 0.09, g: 0.35, filterFreq: 300, filterType: 'lowpass' });
    }
    tone(c, o, { f: 140, slideTo: 180, t: 0.1, d: 1.0, type: 'sine', g: 0.3 });
  },

  // Ambience
  'ambience-aurora': (c, o) => {
    [440, 554.4, 659.3, 880, 1108.7].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.1, d: 1.3, type: 'sine', g: 0.2 });
    });
  },
  'ambience-ocean-waves': (c, o) => {
    noise(c, o, { t: 0, d: 1.6, g: 0.4, filterFreq: 750, filterType: 'lowpass' });
    noise(c, o, { t: 0.5, d: 1.1, g: 0.25, filterFreq: 2200, filterType: 'bandpass' });
  },
  'ambience-mountain-breeze': (c, o) => {
    noise(c, o, { t: 0, d: 1.4, g: 0.3, filterFreq: 1100, filterType: 'bandpass' });
    tone(c, o, { f: 1760, t: 0.3, d: 0.08, type: 'sine', g: 0.12 });
    tone(c, o, { f: 2349, t: 0.42, d: 0.1, type: 'sine', g: 0.1 });
  },
  'ambience-deep-sea': (c, o) => {
    tone(c, o, { f: 42, t: 0, d: 1.6, type: 'sine', g: 0.6 });
    tone(c, o, { f: 880, t: 0.4, d: 0.3, type: 'sine', g: 0.25 });
  },

  // Impacts
  'impact-earthquake': (c, o) => {
    noise(c, o, { t: 0, d: 1.5, g: 0.7, filterFreq: 180, filterType: 'lowpass' });
    tone(c, o, { f: 55, slideTo: 22, t: 0, d: 1.6, type: 'sawtooth', g: 0.65 });
  },
  'impact-volcano': (c, o) => {
    noise(c, o, { t: 0, d: 0.4, g: 0.85, filterFreq: 600, filterType: 'lowpass' });
    noise(c, o, { t: 0.2, d: 1.3, g: 0.65, filterFreq: 250, filterType: 'lowpass' });
    tone(c, o, { f: 85, slideTo: 26, t: 0.05, d: 1.2, type: 'sawtooth', g: 0.6 });
  },
  'impact-meteor': (c, o) => {
    tone(c, o, { f: 1800, slideTo: 140, t: 0, d: 0.35, type: 'sawtooth', g: 0.4 });
    noise(c, o, { t: 0.25, d: 1.2, g: 0.8, filterFreq: 400, filterType: 'lowpass' });
    tone(c, o, { f: 70, slideTo: 24, t: 0.25, d: 1.3, type: 'sine', g: 0.7 });
  },
  'impact-tsunami': (c, o) => {
    noise(c, o, { t: 0, d: 1.7, g: 0.6, filterFreq: 500, filterType: 'lowpass' });
    tone(c, o, { f: 60, slideTo: 35, t: 0.2, d: 1.5, type: 'triangle', g: 0.55 });
  },

  // Signature theme sounds
  'zen-bell-wind': (c, o) => {
    [261.6, 523.3, 1046.5].forEach((f, i) => {
      tone(c, o, { f, t: 0, d: 1.5 - i * 0.3, type: 'sine', g: 0.3 / (i + 1) });
    });
    noise(c, o, { t: 0.2, d: 1.0, g: 0.2, filterFreq: 900, filterType: 'bandpass' });
  },
  'hacker-data-burst': (c, o) => {
    for (let i = 0; i < 8; i++) {
      tone(c, o, { f: 800 + (i * 240) % 1200, t: i * 0.04, d: 0.03, type: 'square', g: 0.15 });
      noise(c, o, { t: i * 0.04, d: 0.02, g: 0.2 });
    }
  },
  'chiptune-arpeggio': (c, o) => {
    [261.6, 329.6, 392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.05, d: 0.1, type: 'square', g: 0.2 });
    });
  },
  'stadium-crowd-cheer': (c, o) => {
    noise(c, o, { t: 0, d: 1.4, g: 0.5, filterFreq: 1800, filterType: 'bandpass' });
    tone(c, o, { f: 440, t: 0.1, d: 0.35, type: 'sawtooth', g: 0.25 });
    tone(c, o, { f: 554.4, t: 0.15, d: 0.35, type: 'sawtooth', g: 0.25 });
  },
  'haunted-creak-drone': (c, o) => {
    tone(c, o, { f: 180, slideTo: 340, t: 0, d: 0.7, type: 'sawtooth', g: 0.25 });
    tone(c, o, { f: 65, t: 0.2, d: 1.3, type: 'sine', g: 0.4 });
  },
  'fantasy-choir-chime': (c, o) => {
    [880, 1320, 1760].forEach((f, i) => {
      tone(c, o, { f, t: i * 0.08, d: 0.6, type: 'sine', g: 0.2 });
    });
    [330, 392, 493.9, 659.3].forEach((f) => {
      tone(c, o, { f, t: 0.25, d: 1.2, type: 'triangle', g: 0.2 });
    });
  },
  'cyber-synth-sweep': (c, o) => {
    tone(c, o, { f: 120, slideTo: 40, t: 0, d: 0.5, type: 'sawtooth', g: 0.45 });
    tone(c, o, { f: 480, slideTo: 140, t: 0.05, d: 0.4, type: 'square', g: 0.25 });
  },
  'vinyl-warm-spin': (c, o) => {
    for (let i = 0; i < 7; i++) {
      noise(c, o, { t: i * 0.12, d: 0.03, g: 0.25, filterFreq: 1500, filterType: 'highpass' });
    }
    [392, 493.9, 587.3].forEach((f) => {
      tone(c, o, { f, t: 0.1, d: 0.9, type: 'sine', g: 0.25 });
    });
  },
  'samurai-blade-ring': (c, o) => {
    noise(c, o, { t: 0, d: 0.12, g: 0.6, filterFreq: 2400, filterType: 'highpass' });
    tone(c, o, { f: 2637, t: 0.02, d: 1.2, type: 'sine', g: 0.35 });
    tone(c, o, { f: 5274, t: 0.02, d: 0.6, type: 'sine', g: 0.15 });
  },
  'monsoon-thunder-shower': (c, o) => {
    noise(c, o, { t: 0, d: 1.5, g: 0.45, filterFreq: 2000, filterType: 'bandpass' });
    noise(c, o, { t: 0.4, d: 1.1, g: 0.4, filterFreq: 240, filterType: 'lowpass' });
    tone(c, o, { f: 55, slideTo: 25, t: 0.4, d: 0.9, type: 'sine', g: 0.4 });
  },
};

export const BUILTIN_SOUND_IDS = Object.keys(BUILTIN);

export const BUILTIN_SOUND_METADATA = [
  { id: 'victory-rise', label: 'Victory Rise', category: 'Victory' },
  { id: 'victory-chime', label: 'Victory Chime', category: 'Victory' },
  { id: 'fanfare', label: 'Victory Fanfare', category: 'Victory' },
  { id: 'power-up', label: 'Power Up', category: 'Victory' },
  { id: 'magic-sparkle', label: 'Magic Sparkle', category: 'Victory' },
  { id: 'applause-burst', label: 'Crowd Cheer', category: 'Victory' },
  { id: 'stadium-crowd-cheer', label: 'Arena Swell', category: 'Victory' },
  { id: 'fantasy-choir-chime', label: 'Mystic Chime', category: 'Victory' },
  { id: 'coin-cascade', label: 'Coin Cascade', category: 'Arcade' },
  { id: 'pixel-jump', label: '8-Bit Jump', category: 'Arcade' },
  { id: 'retro-game-over', label: '8-Bit Game Over', category: 'Arcade' },
  { id: 'level-up', label: 'Level Up', category: 'Arcade' },
  { id: 'chiptune-arpeggio', label: 'Chiptune Run', category: 'Arcade' },
  { id: 'laser-blast', label: 'Laser Blast', category: 'Sci-Fi' },
  { id: 'sub-drop', label: 'Sub Bass Drop', category: 'Sci-Fi' },
  { id: 'glitch', label: 'Digital Glitch', category: 'Sci-Fi' },
  { id: 'cyber-glitch', label: 'Cyber Glitch Burst', category: 'Sci-Fi' },
  { id: 'cyber-synth-sweep', label: 'Synth Sweep', category: 'Sci-Fi' },
  { id: 'hacker-data-burst', label: 'Terminal Data', category: 'Sci-Fi' },
  { id: 'katana-slash', label: 'Katana Slash', category: 'Action' },
  { id: 'boss-ko', label: 'Boss K.O.', category: 'Action' },
  { id: 'ko-hit', label: 'Impact Strike', category: 'Action' },
  { id: 'speed-whoosh', label: 'Speed Whoosh', category: 'Action' },
  { id: 'samurai-blade-ring', label: 'Blade Ring', category: 'Action' },
  { id: 'thunder', label: 'Thunder Crash', category: 'Dramatic' },
  { id: 'dramatic-sting', label: 'Dramatic Sting', category: 'Dramatic' },
  { id: 'heartbeat', label: 'Heartbeat', category: 'Dramatic' },
  { id: 'haunted-creak-drone', label: 'Crypt Creak', category: 'Dramatic' },
  { id: 'vinyl-warm-spin', label: 'Vinyl Spin', category: 'Dramatic' },
  { id: 'zen-gong', label: 'Zen Temple Gong', category: 'Zen' },
  { id: 'combo-ping', label: 'Combo Ping', category: 'Zen' },
  { id: 'zen-bell-wind', label: 'Singing Bowl', category: 'Zen' },
  { id: 'defeat-down', label: 'Defeat Down', category: 'Defeat' },
  { id: 'defeat-buzz', label: 'Defeat Buzz', category: 'Defeat' },
  { id: 'sad-trombone', label: 'Sad Trombone', category: 'Comedy' },
  { id: 'record-scratch', label: 'Record Scratch', category: 'Comedy' },
  { id: 'airhorn-burst', label: 'Airhorn Staccato', category: 'Comedy' },
  { id: 'buzzer-deny', label: 'Access Denied Buzzer', category: 'Defeat' },

  // Weather category
  { id: 'weather-thunder', label: 'Thunder Strike', category: 'Weather' },
  { id: 'weather-rain', label: 'Rain Shower', category: 'Weather' },
  { id: 'weather-wind-howl', label: 'Wind Gust', category: 'Weather' },
  { id: 'weather-sandstorm', label: 'Desert Sandstorm', category: 'Weather' },
  { id: 'weather-blizzard', label: 'Blizzard Howl', category: 'Weather' },
  { id: 'weather-tornado', label: 'Tornado Vortex', category: 'Weather' },
  { id: 'monsoon-thunder-shower', label: 'Monsoon Rain', category: 'Weather' },

  // Space category
  { id: 'space-rocket-rumble', label: 'Rocket Launch', category: 'Space' },
  { id: 'space-thruster', label: 'Thruster Burst', category: 'Space' },
  { id: 'space-orbital-sunrise', label: 'Orbital Sunrise', category: 'Space' },
  { id: 'space-lunar-silence', label: 'Lunar Horizon', category: 'Space' },
  { id: 'space-hyperspace', label: 'Hyperspace Jump', category: 'Space' },
  { id: 'space-warp-hum', label: 'Warp Core', category: 'Space' },

  // City category
  { id: 'city-neon-sunset', label: 'Neon Coast Sunset', category: 'City' },
  { id: 'city-wet-asphalt', label: 'Palm Street Rain', category: 'City' },
  { id: 'city-getaway-rev', label: 'Getaway Engine', category: 'City' },
  { id: 'city-beachfront-cruise', label: 'Beachfront Breeze', category: 'City' },
  { id: 'city-skyline-searchlight', label: 'Skyline Searchlights', category: 'City' },

  // Ambience category
  { id: 'ambience-aurora', label: 'Aurora Shimmer', category: 'Ambience' },
  { id: 'ambience-ocean-waves', label: 'Ocean Surf', category: 'Ambience' },
  { id: 'ambience-mountain-breeze', label: 'Mountain Dawn', category: 'Ambience' },
  { id: 'ambience-deep-sea', label: 'Abyssal Depth', category: 'Ambience' },

  // Impacts category
  { id: 'impact-earthquake', label: 'Seismic Tremor', category: 'Impacts' },
  { id: 'impact-volcano', label: 'Volcanic Blast', category: 'Impacts' },
  { id: 'impact-meteor', label: 'Meteor Impact', category: 'Impacts' },
  { id: 'impact-tsunami', label: 'Tsunami Surge', category: 'Impacts' },
].map((item) => ({
  ...item,
  polarity: SOUND_POLARITY[item.id] || (item.category === 'Victory' ? 'success' : (item.category === 'Defeat' ? 'failure' : 'neutral')),
}));

let speechKeepAliveInterval = null;
let activeUtterance = null;

function clearSpeechKeepAlive() {
  if (speechKeepAliveInterval) {
    clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = null;
  }
}

export function startAmbienceDucking(depthDb = 10) {
  if (!ambientBus || !ctx || ctx.state === 'closed') return;
  const now = ctx.currentTime;
  const targetMultiplier = Math.max(0.05, Math.pow(10, -Math.abs(depthDb) / 20));
  try {
    ambientBus.gain.cancelScheduledValues(now);
    ambientBus.gain.setValueAtTime(Math.max(0.0001, ambientBus.gain.value), now);
    ambientBus.gain.linearRampToValueAtTime(targetMultiplier, now + 0.08);
  } catch { /* ignore */ }
}

export function endAmbienceDucking() {
  if (!ambientBus || !ctx || ctx.state === 'closed') return;
  const now = ctx.currentTime;
  try {
    ambientBus.gain.cancelScheduledValues(now);
    ambientBus.gain.setValueAtTime(ambientBus.gain.value, now);
    ambientBus.gain.linearRampToValueAtTime(1.0, now + 0.15);
  } catch { /* ignore */ }
}

export function duckAmbience(durationMs = 2000, depthDb = 10) {
  startAmbienceDucking(depthDb);
  setTimeout(() => {
    endAmbienceDucking();
  }, durationMs);
}

export function startAmbience(sceneType = 'rain', settings = {}) {
  if (settings.soundMuted || settings.muted) return { stop: () => { } };
  const c = getCtx();
  if (!c || !ambientBus) return { stop: () => { } };

  const vol = Math.min(1, Math.max(0, (settings.volume ?? 0.8) * 0.7));
  if (vol <= 0) return { stop: () => { } };

  const ambientGain = c.createGain();
  const now = c.currentTime;
  ambientGain.gain.setValueAtTime(0.0001, now);
  ambientGain.gain.linearRampToValueAtTime(vol, now + 0.35);
  ambientGain.connect(ambientBus);

  const localNodes = [];
  const type = String(sceneType || 'rain').toLowerCase();

  try {
    if (type.includes('rocket') || type.includes('space') || type.includes('launch')) {
      const osc = c.createOscillator();
      const oscGain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(45, now);
      oscGain.gain.setValueAtTime(0.35, now);
      osc.connect(oscGain).connect(ambientGain);
      osc.start(now);
      localNodes.push(osc, oscGain);
    } else if (type.includes('thunder') || type.includes('rain') || type.includes('blizzard') || type.includes('sandstorm')) {
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 2.0), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = type.includes('sandstorm') ? 'bandpass' : 'lowpass';
      filter.frequency.setValueAtTime(type.includes('blizzard') ? 950 : 650, now);
      src.connect(filter).connect(ambientGain);
      src.start(now);
      localNodes.push(src, filter);
    } else if (type.includes('city') || type.includes('neon') || type.includes('getaway') || type.includes('drive')) {
      const osc = c.createOscillator();
      const filter = c.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, now);
      osc.connect(filter).connect(ambientGain);
      osc.start(now);
      localNodes.push(osc, filter);
    } else {
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.connect(ambientGain);
      osc.start(now);
      localNodes.push(osc);
    }
  } catch { /* ignore */ }

  const handle = {
    gainNode: ambientGain,
    stop: () => {
      activeAmbienceNodes.delete(handle);
      try {
        const stopTime = c.currentTime;
        ambientGain.gain.cancelScheduledValues(stopTime);
        ambientGain.gain.setValueAtTime(Math.max(0.0001, ambientGain.gain.value), stopTime);
        ambientGain.gain.linearRampToValueAtTime(0.0001, stopTime + 0.15);
        setTimeout(() => {
          for (const node of localNodes) {
            try { node.stop?.(); } catch { /* ignore */ }
            try { node.disconnect(); } catch { /* ignore */ }
          }
          try { ambientGain.disconnect(); } catch { /* ignore */ }
        }, 180);
      } catch { /* ignore */ }
    },
  };

  activeAmbienceNodes.add(handle);
  return handle;
}

export function stopAmbience() {
  for (const handle of activeAmbienceNodes) {
    try { handle.stop(); } catch { /* ignore */ }
  }
  activeAmbienceNodes.clear();
}

/**
 * Stops all currently playing audio with a short, smooth fade-out (60ms).
 * Cancels any active SpeechSynthesis utterance and resets timers.
 */
export function stopAudio() {
  clearSpeechKeepAlive();
  activeUtterance = null;
  stopAmbience();

  if (ctx && ctx.state !== 'closed') {
    const now = ctx.currentTime;
    for (const gain of activeGainNodes) {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        setTimeout(() => {
          try { gain.disconnect(); } catch { /* ignore */ }
          activeGainNodes.delete(gain);
        }, 80);
      } catch {
        activeGainNodes.delete(gain);
      }
    }
  }

  for (const a of activeAudioElements) {
    try {
      a.pause();
      a.currentTime = 0;
    } catch { /* ignore */ }
  }
  activeAudioElements.clear();

  if (typeof speechSynthesis !== 'undefined') {
    try {
      speechSynthesis.cancel();
    } catch { /* ignore */ }
  }
}

/**
 * sound: { sources: string[], volume?: number }.
 * A random source is chosen without repeating the last played sound when multiple options exist.
 */
export async function playSound(sound, settings = {}, options = {}) {
  if (!sound || settings.soundMuted || settings.muted || !sound.sources?.length) return;

  const { side = null, explicit = false } = options;
  if (!explicit) {
    if (!side || (side !== 'accepted' && side !== 'rejected')) {
      console.debug('[LeetCode Effects Audio Guard] Refused sound: missing or unknown side', side);
      return;
    }
  }

  const baseVol = Math.min(1, Math.max(0, (settings.volume ?? 0.8) * (sound.volume ?? 1)));
  if (baseVol <= 0) return;

  const picked = pickSoundSource(sound.sources, lastPlayedSource);
  if (!picked) return;
  lastPlayedSource = picked;

  const src = typeof picked === 'object' ? picked.src : picked;
  if (!src) return;

  if (!explicit) {
    const soundId = src.startsWith('builtin:') ? src.slice(8) : null;
    const meta = soundId ? BUILTIN_SOUND_METADATA.find((m) => m.id === soundId) : null;
    const polarity = meta?.polarity || (soundId ? SOUND_POLARITY[soundId] : (sound.polarity || 'neutral'));

    if (side === 'accepted' && polarity === 'failure') {
      console.debug('[LeetCode Effects Audio Guard] Refused failure sound on Accepted result:', soundId);
      return;
    }
    if (side === 'rejected' && polarity === 'success') {
      console.debug('[LeetCode Effects Audio Guard] Refused success sound on Rejected result:', soundId);
      return;
    }
  }
  const itemVol = typeof picked === 'object' && Number.isFinite(picked.volume) ? picked.volume : 1;
  const startTime = typeof picked === 'object' && Number.isFinite(picked.start) ? Math.max(0, picked.start) : 0;
  const endTime = typeof picked === 'object' && Number.isFinite(picked.end) ? picked.end : null;

  try {
    if (src.startsWith('builtin:')) {
      const soundId = src.slice(8);
      const fn = BUILTIN[soundId];
      if (!fn) return;
      const c = await ensureAudioRunning();
      if (!c) return;

      const trim = SOUND_TRIMS[soundId] || 1.0;
      const vol = Math.min(1, Math.max(0, baseVol * itemVol * trim));

      const master = c.createGain();
      const now = c.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol), now + 0.005);
      master.connect(masterLimiter || c.destination);
      activeGainNodes.add(master);

      fn(c, master);

      setTimeout(() => {
        try { master.disconnect(); } catch { /* ignore */ }
        activeGainNodes.delete(master);
      }, 2500);
    } else if (src.startsWith('tts:')) {
      // Theme sounds must be non-speech only (effects, music, ambience). Legacy tts: sources are ignored.
      return;
    } else {
      const url = await resolveAssetUrl(src);
      if (!url) return;
      const a = new Audio(url);
      const vol = Math.min(1, Math.max(0, baseVol * itemVol));
      a.volume = vol;
      activeAudioElements.add(a);
      a.addEventListener('ended', () => activeAudioElements.delete(a), { once: true });

      const onTimeUpdate = () => {
        if (endTime != null && a.currentTime >= endTime) {
          a.pause();
          activeAudioElements.delete(a);
          a.removeEventListener('timeupdate', onTimeUpdate);
        }
      };

      if (startTime > 0 || endTime != null) {
        a.addEventListener('timeupdate', onTimeUpdate);
        const playTrimmed = async () => {
          if (startTime > 0) a.currentTime = startTime;
          await a.play();
        };
        if (a.readyState >= 1) {
          await playTrimmed();
        } else {
          a.addEventListener('loadedmetadata', playTrimmed, { once: true });
        }
      } else {
        await a.play();
      }
    }
  } catch (err) {
    handleAudioBlocked(err);
  }
}

// ---------- Text-to-speech ----------
let voicesPromise = null;
function loadVoices() {
  if (!('speechSynthesis' in window)) return Promise.resolve([]);
  const immediate = speechSynthesis.getVoices();
  if (immediate.length) return Promise.resolve(immediate);
  voicesPromise ||= new Promise((resolve) => {
    const t = setTimeout(() => {
      voicesPromise = null;
      resolve(speechSynthesis.getVoices());
    }, 1500);
    speechSynthesis.addEventListener(
      'voiceschanged',
      () => {
        clearTimeout(t);
        resolve(speechSynthesis.getVoices());
      },
      { once: true },
    );
  });
  return voicesPromise;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Calculates a generous estimated duration (ms) for spoken text based on length and speaking rate.
 * Uses ~14 characters/sec average speech rate with safety buffer and bounds (2.5s min, 20s max).
 */
export function calcSpeechEstimate(text = '', rate = 1) {
  const chars = String(text || '').trim().length;
  const clampedRate = clamp(Number(rate) || 1, 0.5, 2);
  const estimatedSeconds = (chars / (14 * clampedRate)) * 2 + 2.5;
  return Math.min(20, Math.max(2.5, estimatedSeconds)) * 1000;
}

/**
 * Checks whether text script contradicts the requested persona language.
 * English personas must never speak Japanese (Hiragana/Katakana/Kanji), Korean, or Devanagari script.
 * Japanese/Korean personas must not be pure Latin text.
 */
export function isScriptMismatch(lang, text) {
  if (!lang || !text) return false;
  const base = String(lang).toLowerCase().replace(/_/g, '-').split('-')[0];
  const str = String(text);

  // CJK scripts: Japanese Hiragana, Katakana, and Kanji / Han
  const hasCjk = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(str);
  // Korean Hangul
  const hasHangul = /[\uac00-\ud7af]/.test(str);
  // Devanagari (Hindi)
  const hasDevanagari = /[\u0900-\u097f]/.test(str);
  // Tamil
  const hasTamil = /[\u0b80-\u0bff]/.test(str);
  // Kannada
  const hasKannada = /[\u0c80-\u0cff]/.test(str);

  if (base === 'en') {
    if (hasCjk || hasHangul || hasDevanagari || hasTamil || hasKannada) {
      return true;
    }
  } else if (base === 'ja') {
    if (!hasCjk && /^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(str.trim())) {
      return true;
    }
  } else if (base === 'ko') {
    if (!hasHangul && /^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(str.trim())) {
      return true;
    }
  }
  return false;
}

/** tts: { lang, gender, hints[], pitch, rate, localOnly, personaId? }
 * Returns a Promise that resolves when the voice line finishes speaking, errors, or times out.
 */
export async function speak(text, tts = {}, volume = 0.8, debugInfo = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const textStr = String(text || '').slice(0, 160).trim();
  if (!textStr) return;

  // Immediately cancel any previous or queued speech before starting
  clearSpeechKeepAlive();
  try {
    speechSynthesis.cancel();
  } catch { /* ignore */ }

  const wantLang = tts.lang || 'en-GB';
  const wantBase = wantLang.toLowerCase().replace(/_/g, '-').split('-')[0];

  // SCRIPT LOCK:
  // Persona language must match the text script. English personas must never speak Japanese characters.
  if (isScriptMismatch(wantBase, textStr)) {
    console.debug(`[LeetCode Effects] Script mismatch for persona language '${wantLang}' (persona: ${tts.personaId || 'unknown'}). Speech silenced.`);
    return;
  }

  const voices = await loadVoices();
  const voice = pickVoice(voices, tts);

  // STRICT LANGUAGE LOCK:
  // If no matching voice for this language was found, stay completely silent.
  // Never call speechSynthesis.speak() without an explicit voice matching the required language.
  if (!voice || !voice.lang) {
    console.debug(`[LeetCode Effects] No matching voice for language: ${wantLang} (persona: ${tts.personaId || 'unknown'}). Speech silenced to prevent incorrect language playback.`);
    return;
  }

  const voiceBase = String(voice.lang).toLowerCase().replace(/_/g, '-').split('-')[0];
  if (voiceBase !== wantBase) {
    console.debug(`[LeetCode Effects] Voice language mismatch (wanted: ${wantLang}, got: ${voice.lang}). Speech silenced.`);
    return;
  }

  console.debug('[LeetCode Effects] Spoken line:', {
    path: debugInfo.path || 'real submission',
    side: debugInfo.side || (debugInfo.category?.startsWith('accepted') ? 'accepted' : 'rejected'),
    personaId: tts.personaId || debugInfo.personaId || null,
    category: debugInfo.category || null,
    lineId: debugInfo.lineId || null,
    utteranceLang: voice.lang,
    matchedVoiceName: voice.name,
    matchedVoiceLang: voice.lang,
  });

  const u = new SpeechSynthesisUtterance(textStr);
  u.voice = voice;
  u.lang = voice.lang || wantLang;
  u.pitch = clamp(tts.pitch ?? 1, 0, 2);
  u.rate = clamp(tts.rate ?? 1, 0.5, 2);
  u.volume = clamp(volume, 0, 1);

  return new Promise((resolve) => {
    let settled = false;
    let estimateTimer = null;
    let hardCapTimer = null;

    const cleanup = () => {
      if (settled) return;
      settled = true;
      clearSpeechKeepAlive();
      clearTimeout(estimateTimer);
      clearTimeout(hardCapTimer);
      if (activeUtterance === u) {
        activeUtterance = null;
      }
      resolve();
    };

    u.onend = cleanup;
    u.onerror = cleanup;

    // Safety net: estimated duration fallback
    const estMs = calcSpeechEstimate(textStr, u.rate);
    estimateTimer = setTimeout(cleanup, estMs);

    // Hard cap 20s
    hardCapTimer = setTimeout(cleanup, 20000);

    // Chrome keep-alive workaround
    speechKeepAliveInterval = setInterval(() => {
      if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    }, 5000);

    activeUtterance = u;
    try {
      speechSynthesis.speak(u);
    } catch {
      cleanup();
    }
  });
}

/** Name of the browser voice a persona will actually use (shown in settings). */
export async function matchedVoiceName(tts) {
  return pickVoice(await loadVoices(), tts)?.name || null;
}

const clipCache = new Map();

/**
 * Preloads an audio clip into memory to eliminate latency on playback.
 */
export async function preloadClip(src) {
  if (!src || clipCache.has(src) || typeof Audio === 'undefined') return;
  try {
    const url = await resolveAssetUrl(src);
    if (url) {
      const a = new Audio(url);
      a.preload = 'auto';
      clipCache.set(src, a);
    }
  } catch {
    // ignore preload errors
  }
}

/**
 * pick: result of pickVoiceLine(). Recorded clip if `src` exists, otherwise text-to-speech.
 * Returns a Promise that resolves when the voice finishes speaking or playback completes.
 */
export async function playVoiceLine(pick, settings = {}, context = {}) {
  if (!pick) return;

  const { side = null, explicitPreview = false, category = pick?.category } = context;
  if (!explicitPreview) {
    if (!side || (side !== 'accepted' && side !== 'rejected')) {
      console.debug('[LeetCode Effects Voice Guard] Refused voice line: missing or unknown side', side);
      return;
    }
    const catPolarity = VOICE_CATEGORY_POLARITY[category] || (category?.startsWith?.('accepted') ? 'success' : 'failure');
    if (side === 'accepted' && catPolarity === 'failure') {
      console.debug('[LeetCode Effects Voice Guard] Refused failure voice category on Accepted result:', category);
      return;
    }
    if (side === 'rejected' && catPolarity === 'success') {
      console.debug('[LeetCode Effects Voice Guard] Refused success voice category on Rejected result:', category);
      return;
    }
  }

  const isMuted = settings.voiceEnabled === true
    ? false
    : (settings.voiceEnabled === false ? true : Boolean(settings.voiceMuted));
  if (isMuted && !context.explicitPreview) {
    return;
  }
  if (settings.muted && !context.explicitPreview) return;
  if (typeof speechSynthesis !== 'undefined') {
    try { speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  startAmbienceDucking(10);
  try {
    const vol = clamp((settings.volume ?? 0.8) * (settings.voiceVolume ?? 1), 0, 1);
    const { persona, line, key } = pick;

    // Apply per-persona TTS tuning if configured
    const personaTune = settings.personaTuning?.[persona?.id] || {};
    const ttsSettings = {
      personaId: persona?.id,
      ...(persona?.tts || {}),
      ...(line?.tts || {}),
      lang: line?.tts?.lang || persona?.tts?.lang || 'en-GB',
      pitch: personaTune.pitch ?? line?.tts?.pitch ?? persona?.tts?.pitch ?? 1,
      rate: personaTune.rate ?? line?.tts?.rate ?? persona?.tts?.rate ?? 1,
      localOnly: settings.voiceLocalOnly,
    };

    const debugInfo = {
      path: context.path || 'real submission',
      side: context.side || (category?.startsWith('accepted') ? 'accepted' : 'rejected'),
      personaId: persona?.id,
      category,
      lineId: line?.id || key || null,
    };

    const isRecordedPersona = persona?.kind === 'recorded';

    // If line has a recorded clip src, attempt to play it; if it fails or errors, fall back to speak(line.text) for non-recorded personas
    if (line?.src) {
      try {
        const cached = clipCache.get(line.src);
        const url = cached ? cached.src : await resolveAssetUrl(line.src);
        if (url) {
          console.debug('[LeetCode Effects] Spoken line (audio clip):', {
            ...debugInfo,
            src: line.src,
          });
          return await new Promise((resolve) => {
            let settled = false;
            let durTimer = null;
            const hardCap = setTimeout(() => finish(), 20000);

            const a = new Audio(url);
            a.volume = vol;
            activeAudioElements.add(a);

            const finish = () => {
              if (settled) return;
              settled = true;
              clearTimeout(durTimer);
              clearTimeout(hardCap);
              activeAudioElements.delete(a);
              resolve();
            };

            a.addEventListener('ended', finish, { once: true });
            a.addEventListener('error', () => {
              finish();
              if (line.text && !isRecordedPersona) {
                speak(line.text, ttsSettings, vol, debugInfo);
              }
            }, { once: true });

            a.addEventListener('loadedmetadata', () => {
              if (Number.isFinite(a.duration) && a.duration > 0) {
                durTimer = setTimeout(finish, (a.duration + 1.5) * 1000);
              }
            }, { once: true });

            a.play().catch(() => {
              finish();
              if (line.text && !isRecordedPersona) {
                speak(line.text, ttsSettings, vol, debugInfo);
              }
            });
          });
        }
      } catch {
        // Fall back to TTS on exception for TTS personas
      }
    }

    // Fallback or default: Text-to-Speech (never for recorded personas)
    const textToSpeak = typeof line === 'string' ? line : line?.text;
    if (textToSpeak && !isRecordedPersona) {
      return await speak(textToSpeak, ttsSettings, vol, debugInfo);
    }
  } finally {
    endAmbienceDucking();
  }
}
