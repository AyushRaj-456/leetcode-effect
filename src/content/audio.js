import { resolveAssetUrl } from '../shared/assets.js';
import { pickVoice } from '../voice/tts-match.js';
import { pickSoundSource } from './sound-packs.js';

let ctx = null;
let autoplayWarned = false;
const activeGainNodes = new Set();
const activeAudioElements = new Set();
let lastPlayedSource = null;

function handleAudioBlocked(err) {
  if (!autoplayWarned) {
    autoplayWarned = true;
    console.debug('[LeetCode Effects] sound blocked or failed:', err);
  }
}

function getCtx() {
  if (!ctx && (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext))) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch((err) => handleAudioBlocked(err));
  }
  return ctx;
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
    // Lub-dub
    tone(c, o, { f: 65, slideTo: 40, t: 0.00, d: 0.16, type: 'sine', g: 0.7 });
    tone(c, o, { f: 52, slideTo: 34, t: 0.22, d: 0.18, type: 'sine', g: 0.6 });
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
};

export const BUILTIN_SOUND_IDS = Object.keys(BUILTIN);

export const BUILTIN_SOUND_METADATA = [
  { id: 'victory-rise', label: 'Victory Rise', category: 'Victory' },
  { id: 'victory-chime', label: 'Victory Chime', category: 'Victory' },
  { id: 'fanfare', label: 'Victory Fanfare', category: 'Victory' },
  { id: 'power-up', label: 'Power Up', category: 'Victory' },
  { id: 'magic-sparkle', label: 'Magic Sparkle', category: 'Victory' },
  { id: 'applause-burst', label: 'Crowd Cheer', category: 'Victory' },
  { id: 'coin-cascade', label: 'Coin Cascade', category: 'Arcade' },
  { id: 'pixel-jump', label: '8-Bit Jump', category: 'Arcade' },
  { id: 'retro-game-over', label: '8-Bit Game Over', category: 'Arcade' },
  { id: 'level-up', label: 'Level Up', category: 'Arcade' },
  { id: 'laser-blast', label: 'Laser Blast', category: 'Sci-Fi' },
  { id: 'sub-drop', label: 'Sub Bass Drop', category: 'Sci-Fi' },
  { id: 'glitch', label: 'Digital Glitch', category: 'Sci-Fi' },
  { id: 'cyber-glitch', label: 'Cyber Glitch Burst', category: 'Sci-Fi' },
  { id: 'katana-slash', label: 'Katana Slash', category: 'Action' },
  { id: 'boss-ko', label: 'Boss K.O.', category: 'Action' },
  { id: 'ko-hit', label: 'Impact Strike', category: 'Action' },
  { id: 'speed-whoosh', label: 'Speed Whoosh', category: 'Action' },
  { id: 'thunder', label: 'Thunder Crash', category: 'Dramatic' },
  { id: 'dramatic-sting', label: 'Dramatic Sting', category: 'Dramatic' },
  { id: 'heartbeat', label: 'Heartbeat', category: 'Dramatic' },
  { id: 'zen-gong', label: 'Zen Temple Gong', category: 'Zen' },
  { id: 'combo-ping', label: 'Combo Ping', category: 'Zen' },
  { id: 'defeat-down', label: 'Defeat Down', category: 'Defeat' },
  { id: 'defeat-buzz', label: 'Defeat Buzz', category: 'Defeat' },
  { id: 'sad-trombone', label: 'Sad Trombone', category: 'Comedy' },
  { id: 'record-scratch', label: 'Record Scratch', category: 'Comedy' },
  { id: 'airhorn-burst', label: 'Airhorn Staccato', category: 'Comedy' },
  { id: 'buzzer-deny', label: 'Access Denied Buzzer', category: 'Defeat' },
];

let speechKeepAliveInterval = null;
let activeUtterance = null;

function clearSpeechKeepAlive() {
  if (speechKeepAliveInterval) {
    clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = null;
  }
}

/**
 * Stops all currently playing audio with a short, smooth fade-out (60ms).
 * Cancels any active SpeechSynthesis utterance and resets timers.
 */
export function stopAudio() {
  clearSpeechKeepAlive();
  activeUtterance = null;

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
export async function playSound(sound, settings = {}) {
  if (!sound || settings.muted || !sound.sources?.length) return;
  const baseVol = Math.min(1, Math.max(0, (settings.volume ?? 0.8) * (sound.volume ?? 1)));
  if (baseVol <= 0) return;

  const picked = pickSoundSource(sound.sources, lastPlayedSource);
  if (!picked) return;
  lastPlayedSource = picked;

  const src = typeof picked === 'object' ? picked.src : picked;
  if (!src) return;
  const itemVol = typeof picked === 'object' && Number.isFinite(picked.volume) ? picked.volume : 1;
  const vol = Math.min(1, Math.max(0, baseVol * itemVol));
  const startTime = typeof picked === 'object' && Number.isFinite(picked.start) ? Math.max(0, picked.start) : 0;
  const endTime = typeof picked === 'object' && Number.isFinite(picked.end) ? picked.end : null;

  try {
    if (src.startsWith('builtin:')) {
      const soundId = src.slice(8);
      const fn = BUILTIN[soundId];
      if (!fn) return;
      const c = getCtx();
      if (!c) return;

      const master = c.createGain();
      master.gain.setValueAtTime(vol, c.currentTime);
      master.connect(c.destination);
      activeGainNodes.add(master);

      fn(c, master);

      setTimeout(() => {
        try { master.disconnect(); } catch { /* ignore */ }
        activeGainNodes.delete(master);
      }, 2500);
    } else if (src.startsWith('tts:')) {
      await speak(src.slice(4), {}, vol);
    } else {
      const url = await resolveAssetUrl(src);
      if (!url) return;
      const a = new Audio(url);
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

/** tts: { lang, gender, hints[], pitch, rate, localOnly }
 * Returns a Promise that resolves when the voice line finishes speaking, errors, or times out.
 */
export async function speak(text, tts = {}, volume = 0.8) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const textStr = String(text || '').slice(0, 160).trim();
  if (!textStr) return;

  const voices = await loadVoices();
  const voice = pickVoice(voices, tts);
  const u = new SpeechSynthesisUtterance(textStr);
  if (voice) { u.voice = voice; u.lang = voice.lang; } else if (tts.lang) u.lang = tts.lang;
  u.pitch = clamp(tts.pitch ?? 1, 0, 2);
  u.rate = clamp(tts.rate ?? 1, 0.5, 2);
  u.volume = clamp(volume, 0, 1);

  clearSpeechKeepAlive();
  try {
    speechSynthesis.cancel();
  } catch { /* ignore */ }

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
export async function playVoiceLine(pick, settings = {}) {
  if (!pick || settings.muted) return;
  const vol = clamp((settings.volume ?? 0.8) * (settings.voiceVolume ?? 1), 0, 1);
  const { persona, line } = pick;

  // Apply per-persona TTS tuning if configured
  const personaTune = settings.personaTuning?.[persona?.id] || {};
  const ttsSettings = {
    ...(persona?.tts || {}),
    ...(line?.tts || {}),
    pitch: personaTune.pitch ?? line?.tts?.pitch ?? persona?.tts?.pitch ?? 1,
    rate: personaTune.rate ?? line?.tts?.rate ?? persona?.tts?.rate ?? 1,
    localOnly: settings.voiceLocalOnly,
  };

  // If line has a recorded clip src, attempt to play it; if it fails or errors, fall back to speak(line.text)
  if (line?.src) {
    try {
      const cached = clipCache.get(line.src);
      const url = cached ? cached.src : await resolveAssetUrl(line.src);
      if (url) {
        return new Promise((resolve) => {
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
            if (line.text) {
              speak(line.text, ttsSettings, vol);
            }
          }, { once: true });

          a.addEventListener('loadedmetadata', () => {
            if (Number.isFinite(a.duration) && a.duration > 0) {
              durTimer = setTimeout(finish, (a.duration + 1.5) * 1000);
            }
          }, { once: true });

          a.play().catch(() => {
            finish();
            if (line.text) {
              speak(line.text, ttsSettings, vol);
            }
          });
        });
      }
    } catch {
      // Fall back to TTS on exception
    }
  }

  // Fallback or default: Text-to-Speech
  if (line?.text) {
    return speak(line.text, ttsSettings, vol);
  }
}
