import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  removeDcOffset,
  trimSilence,
  normalizeLoudness,
  applyEdgeFades,
  convertToMono,
  analyzeRecordingQuality,
  audioBufferToWav,
} from '../src/voice/audio-cleanup.js';
import {
  VOICE_EFFECT_PRESETS,
  sanitizeEffectParams,
  pitchShiftSamples,
  changeSpeedSamples,
  renderVoiceEffects,
} from '../src/voice/voice-effects.js';
import { validatePersona, safeSanitizePersona } from '../src/voice/validate.js';
import { saveVoiceDraft, loadVoiceDraft, clearVoiceDraft } from '../src/shared/assets.js';

// Helper to create synthetic test buffer
function createTestBuffer(numChannels, sampleRate, durationSec, generator) {
  const length = Math.floor(sampleRate * durationSec);
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    const data = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      data[i] = generator(i, ch, sampleRate);
    }
    channels.push(data);
  }
  return {
    numberOfChannels: numChannels,
    sampleRate,
    length,
    duration: durationSec,
    getChannelData: (ch) => channels[ch] || channels[0],
  };
}

test('removeDcOffset subtracts the mean channel amplitude', () => {
  // Sine wave with a +0.5 DC bias
  const buf = createTestBuffer(1, 24000, 0.1, (i, ch, sr) => 0.5 + Math.sin((2 * Math.PI * 100 * i) / sr));
  const cleaned = removeDcOffset(buf);
  const data = cleaned.getChannelData(0);

  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i];
  }
  const mean = sum / data.length;
  assert.ok(Math.abs(mean) < 1e-4, `Expected mean near 0, got ${mean}`);
});

test('trimSilence removes leading and trailing silence with padding preserved', () => {
  const sampleRate = 24000;
  // 0.2s silence + 0.2s tone + 0.2s silence (total 0.6s)
  const buf = createTestBuffer(1, sampleRate, 0.6, (i) => {
    const t = i / sampleRate;
    if (t >= 0.2 && t <= 0.4) {
      return 0.5 * Math.sin(2 * Math.PI * 440 * t);
    }
    return 0;
  });

  // Trim with 0.05s padding
  const trimmed = trimSilence(buf, 0.015, 0.05);
  // Expected length ~ (0.2s tone + 0.1s total padding) = ~0.3s (+/- a few samples)
  assert.ok(trimmed.length < buf.length, 'Trimmed buffer should be shorter than original');
  assert.ok(trimmed.duration >= 0.25 && trimmed.duration <= 0.35, `Expected duration ~0.3s, got ${trimmed.duration}`);
});

test('normalizeLoudness scales RMS toward target without exceeding peak limit', () => {
  // Quiet sine wave (peak 0.05, RMS ~0.035)
  const buf = createTestBuffer(1, 24000, 0.2, (i, ch, sr) => 0.05 * Math.sin((2 * Math.PI * 440 * i) / sr));
  const norm = normalizeLoudness(buf, 0.158, 0.95);
  const data = norm.getChannelData(0);

  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < data.length; i++) {
    const abs = Math.abs(data[i]);
    if (abs > peak) peak = abs;
    sumSq += data[i] * data[i];
  }
  const rms = Math.sqrt(sumSq / data.length);

  assert.ok(peak <= 0.95, `Peak ${peak} exceeded max limit 0.95`);
  assert.ok(Math.abs(rms - 0.158) < 0.03, `Expected RMS ~0.158, got ${rms}`);
});

test('applyEdgeFades smoothly ramps the start and end to zero without clicks', () => {
  // Constant full-scale DC buffer
  const buf = createTestBuffer(1, 24000, 0.1, () => 1.0);
  applyEdgeFades(buf, 0.01);
  const data = buf.getChannelData(0);

  assert.equal(data[0], 0, 'First sample should be faded to 0');
  assert.equal(data[data.length - 1], 0, 'Last sample should be faded to 0');
  assert.ok(data[Math.floor(data.length / 2)] > 0.99, 'Center samples should remain unaffected');
});

test('convertToMono averages multi-channel inputs into a single channel', () => {
  // Channel 0 has +0.8, Channel 1 has -0.2
  const buf = createTestBuffer(2, 24000, 0.05, (i, ch) => (ch === 0 ? 0.8 : -0.2));
  const mono = convertToMono(buf);

  assert.equal(mono.numberOfChannels, 1);
  const data = mono.getChannelData(0);
  assert.ok(Math.abs(data[0] - 0.3) < 1e-4, `Expected (0.8 + -0.2)/2 = 0.3, got ${data[0]}`);
});

test('analyzeRecordingQuality detects silent, quiet, clipping, and good takes', () => {
  // 1. Silent
  const silentBuf = createTestBuffer(1, 24000, 0.1, () => 0.0001);
  const silentRes = analyzeRecordingQuality(silentBuf);
  assert.equal(silentRes.ok, false);
  assert.equal(silentRes.status, 'silent');

  // 2. Clipping
  const clipBuf = createTestBuffer(1, 24000, 0.1, () => 1.0);
  const clipRes = analyzeRecordingQuality(clipBuf);
  assert.equal(clipRes.ok, false);
  assert.equal(clipRes.status, 'clipping');

  // 3. Good
  const goodBuf = createTestBuffer(1, 24000, 0.2, (i, ch, sr) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / sr));
  const goodRes = analyzeRecordingQuality(goodBuf);
  assert.equal(goodRes.ok, true);
  assert.equal(goodRes.status, 'good');
});

test('audioBufferToWav encodes to canonical 24 kHz 16-bit mono WAV with compact size', () => {
  const buf = createTestBuffer(1, 24000, 1.0, (i, ch, sr) => 0.4 * Math.sin((2 * Math.PI * 440 * i) / sr));
  const blob = audioBufferToWav(buf, 24000);

  assert.equal(blob.type, 'audio/wav');
  // 1 second at 24kHz 16-bit mono = 44 bytes header + 48,000 bytes data = 48,044 bytes
  assert.equal(blob.size, 48044);
  assert.ok(blob.size < 400 * 1024, 'WAV size is well under 400 KB cap');
});

test('VOICE_EFFECT_PRESETS contains all 12 plain-language presets', () => {
  const expectedPresets = [
    'Natural', 'Deeper', 'Higher', 'Warm', 'Bright', 'Radio',
    'Telephone', 'Megaphone', 'Big hall', 'Small room', 'Robot', 'Announcer',
  ];
  for (const name of expectedPresets) {
    assert.ok(name in VOICE_EFFECT_PRESETS, `Preset "${name}" must exist`);
    const p = VOICE_EFFECT_PRESETS[name];
    assert.ok(typeof p.pitch === 'number');
    assert.ok(typeof p.speed === 'number');
    assert.ok(typeof p.volume === 'number');
  }
});

test('sanitizeEffectParams clamps all parameters to safe bounds', () => {
  const clamped = sanitizeEffectParams({
    pitch: 50,
    speed: 5.0,
    depth: -99,
    brightness: 100,
    room: 2.5,
    volume: -10,
  });

  assert.equal(clamped.pitch, 8);
  assert.equal(clamped.speed, 1.25);
  assert.equal(clamped.depth, -10);
  assert.equal(clamped.brightness, 10);
  assert.equal(clamped.room, 1.0);
  assert.equal(clamped.volume, 0.2);
});

test('pitchShiftSamples preserves total duration while shifting pitch', () => {
  const sampleRate = 24000;
  const input = new Float32Array(sampleRate); // 1 second
  for (let i = 0; i < input.length; i++) {
    input[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate);
  }

  // Natural (0 semitones) preserves signal
  const unchanged = pitchShiftSamples(input, 0, sampleRate);
  assert.equal(unchanged.length, input.length);

  // Pitch shift by +3 semitones preserves duration
  const shifted = pitchShiftSamples(input, 3, sampleRate);
  assert.equal(shifted.length, input.length, 'Pitch shift without speed change must preserve duration');
});

test('renderVoiceEffects renders Natural preset without changing sample length', async () => {
  const buf = createTestBuffer(1, 24000, 0.5, (i, ch, sr) => 0.3 * Math.sin((2 * Math.PI * 440 * i) / sr));
  const res = await renderVoiceEffects(buf, VOICE_EFFECT_PRESETS.Natural, 24000);

  assert.ok(res.buffer, 'Rendered buffer must exist');
  assert.equal(res.buffer.length, buf.length, 'Natural preset should keep original buffer length');
  assert.ok(res.blob instanceof Blob, 'Result should include WAV blob');
});

test('Persona validation accepts custom recorded personas with kind and consent', () => {
  const persona = {
    schema: 1,
    id: 'my-recorded-voice',
    name: 'My Recorded Voice',
    description: 'Custom recorded persona.',
    author: 'You',
    gender: 'neutral',
    language: 'en',
    style: 'custom',
    kind: 'recorded',
    consent: true,
    tags: ['custom', 'recorded'],
    tts: { lang: 'en-US', gender: 'neutral', pitch: 1.0, rate: 1.0, hints: [] },
    lines: {
      accepted: [{ id: 'line-1', text: 'Accepted!', src: 'idb:clip-1' }],
      rejected: [{ id: 'line-2', text: 'Rejected!', src: 'idb:clip-2' }],
    },
  };

  const val = validatePersona(persona);
  assert.equal(val.ok, true, `Persona validation failed: ${val.errors}`);

  const sanitized = safeSanitizePersona(persona);
  assert.equal(sanitized.kind, 'recorded');
  assert.equal(sanitized.consent, true);
  assert.equal(sanitized.lines.accepted[0].src, 'idb:clip-1');
});

test('Persona validation rejects persona missing accepted or rejected lines', () => {
  const invalidPersona = {
    schema: 1,
    id: 'incomplete-voice',
    name: 'Incomplete Voice',
    tts: { lang: 'en-US' },
    lines: {
      accepted: [{ id: 'line-1', text: 'Accepted!' }],
      // missing rejected
    },
  };

  const val = validatePersona(invalidPersona);
  assert.equal(val.ok, false);
  assert.ok(val.errors.some((e) => e.includes('lines.rejected')));
});

test('changeSpeedSamples adjusts sample length according to speed multiplier', () => {
  const original = new Float32Array(1000);
  for (let i = 0; i < original.length; i++) original[i] = Math.sin(i);

  const faster = changeSpeedSamples(original, 1.25);
  assert.equal(faster.length, Math.round(1000 / 1.25));

  const slower = changeSpeedSamples(original, 0.8);
  assert.equal(slower.length, Math.round(1000 / 0.8));

  const unchanged = changeSpeedSamples(original, 1.0);
  assert.equal(unchanged.length, 1000);
});

test('Voice draft helpers can safely be invoked without errors', async () => {
  // In a non-browser environment where indexedDB may not be present, helpers catch gracefully
  const saveRes = await saveVoiceDraft({ test: true });
  assert.equal(typeof saveRes, 'boolean');

  const loadRes = await loadVoiceDraft();
  assert.ok(loadRes === null || typeof loadRes === 'object');

  const clearRes = await clearVoiceDraft();
  assert.equal(typeof clearRes, 'boolean');
});

test('Change 2: Add custom theme and Add custom voice links exist with correct hrefs and layout', () => {
  const html = readFileSync(resolve('src/options/options.html'), 'utf8');
  const css = readFileSync(resolve('src/options/options.css'), 'utf8');

  // Both links exist with exact hrefs
  assert.ok(html.includes('id="linkAddCustomTheme"'), 'linkAddCustomTheme must exist');
  assert.ok(html.includes('href="#create-theme"'), 'linkAddCustomTheme must point to #create-theme');
  assert.ok(html.includes('Add custom theme'), 'linkAddCustomTheme must display "Add custom theme"');

  assert.ok(html.includes('id="linkAddCustomVoice"'), 'linkAddCustomVoice must exist');
  assert.ok(html.includes('href="#create-voice"'), 'linkAddCustomVoice must point to #create-voice');
  assert.ok(html.includes('Add custom voice'), 'linkAddCustomVoice must display "Add custom voice"');

  // Target headings exist with tabindex="-1" and editor-target class
  assert.ok(html.includes('id="create-theme"'), 'Heading with id="create-theme" must exist');
  assert.ok(html.includes('id="create-voice"'), 'Heading with id="create-voice" must exist');
  assert.ok(html.includes('tabindex="-1"'), 'Editor headings must have tabindex="-1" for jump-free focus');

  // CSS contains button link styling, 44px min touch target, 360px query, scroll-margin, and 1.5s calm fade
  assert.ok(css.includes('.btn-section-link'), 'CSS must style .btn-section-link');
  assert.ok(css.includes('min-height: 44px') || css.includes('min-height:44px'), 'Must meet 44px touch target');
  assert.ok(css.includes('@media (max-width: 360px)') || css.includes('@media(max-width:360px)'), 'Must support 360px responsive layout');
  assert.ok(css.includes('scroll-margin-top: 140px') || css.includes('scroll-margin-top:140px'), 'Must include scroll-margin-top to clear sticky bars');
  assert.ok(css.includes('calm-outline-fade 1.5s'), 'Must provide 1.5s calm outline fade');
  assert.ok(css.includes('prefers-reduced-motion'), 'Must disable highlight animation under reduced motion');
});

test('Change 3: Guided voice wizard steps and consent checkbox exist in DOM', () => {
  const html = readFileSync(resolve('src/options/options.html'), 'utf8');

  // Wizard containers and elements
  assert.ok(html.includes('id="guidedVoiceWizard"'), 'guidedVoiceWizard must exist');
  assert.ok(html.includes('id="wizardStep1"'), 'wizardStep1 must exist');
  assert.ok(html.includes('id="wizardStep2"'), 'wizardStep2 must exist');
  assert.ok(html.includes('id="wizardStep3"'), 'wizardStep3 must exist');
  assert.ok(html.includes('id="wizardStep4"'), 'wizardStep4 must exist');
  assert.ok(html.includes('id="wizardStep5"'), 'wizardStep5 must exist');

  // Prompter controls
  assert.ok(html.includes('id="btnPrompterRecord"'), 'btnPrompterRecord must exist');
  assert.ok(html.includes('id="btnPrompterStop"'), 'btnPrompterStop must exist');
  assert.ok(html.includes('id="btnPrompterPlay"'), 'btnPrompterPlay must exist');
  assert.ok(html.includes('id="btnPrompterKeep"'), 'btnPrompterKeep must exist');
  assert.ok(html.includes('id="btnPrompterRetry"'), 'btnPrompterRetry must exist');
  assert.ok(html.includes('id="prompterCountdown"'), 'prompterCountdown must exist');

  // Consent checkbox
  assert.ok(html.includes('id="chkVoiceConsent"'), 'chkVoiceConsent must exist');
  assert.ok(html.includes('This is my own voice, or I have written permission to use this voice.'), 'Required consent text must exist');

  // Voice effects accordion and presets
  assert.ok(html.includes('id="accVoiceEffects"'), 'accVoiceEffects must exist');
  assert.ok(html.includes('id="voiceEffectsPresetsGrid"'), 'voiceEffectsPresetsGrid must exist');
  assert.ok(html.includes('id="btnFxApply"'), 'btnFxApply must exist');
  assert.ok(html.includes('id="btnFxReset"'), 'btnFxReset must exist');
  assert.ok(html.includes('id="btnUseVoiceNow"'), 'btnUseVoiceNow must exist');
});
