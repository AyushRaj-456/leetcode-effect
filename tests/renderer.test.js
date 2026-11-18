import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stop, calcHoldDuration } from '../src/content/renderer.js';
import { calcSpeechEstimate } from '../src/content/audio.js';

test('renderer stop is idempotent and safe to call anytime', () => {
  assert.doesNotThrow(() => {
    stop();
    stop();
  });
});

test('renderer source includes all required layers and verdict personalities in CSS', () => {
  const code = readFileSync('src/content/renderer.js', 'utf8');

  // Layers
  assert.ok(code.includes('.halftone'), 'halftone layer');
  assert.ok(code.includes('.strip-shadow'), 'strip shadow layer');
  assert.ok(code.includes('.stripe'), 'accent stripe');
  assert.ok(code.includes('.watermark'), 'watermark echo');
  assert.ok(code.includes('.sparks'), 'particles container');
  assert.ok(code.includes('.spark'), 'particle spark');
  assert.ok(code.includes('clip-path: polygon'), 'diagonal artwork clipping');

  // Hard special
  assert.ok(code.includes('.is-hard'), 'Hard difficulty special class');
  assert.ok(code.includes('popHard'), 'Hard text hold keyframes');

  // Verdict personalities
  assert.ok(code.includes('.verdict-wrong_answer'), 'wrong answer personality');
  assert.ok(code.includes('sweepSlam'), 'heavy slam keyframes');
  assert.ok(code.includes('.verdict-time_limit'), 'time limit personality');
  assert.ok(code.includes('timePulse'), 'clock-tick pulse keyframes');
  assert.ok(code.includes('.verdict-compile_error'), 'compile error personality');
  assert.ok(code.includes('glitchText'), 'glitch jitter keyframes');
  assert.ok(code.includes('.verdict-runtime_error'), 'runtime error personality');

  // Particle limit
  const countMatch = /const count = (\d+);/.exec(code);
  assert.ok(countMatch, 'found particle spark count');
  assert.ok(Number(countMatch[1]) <= 24, 'sparks must be at most 24 elements');

  // Reduced motion
  assert.ok(code.includes('.reduced .sparks'), 'particles hidden on reduced motion');
  assert.ok(code.includes('.reduced .flash'), 'flash hidden on reduced motion');
});

test('renderer uses single full-energy intensity profile and removes INTENSITY difficulty scaling', () => {
  const code = readFileSync('src/content/renderer.js', 'utf8');
  assert.ok(!code.includes('const INTENSITY ='), 'INTENSITY table must be deleted');
  assert.ok(!code.includes('INTENSITY['), 'No intensity table lookups');
  assert.ok(code.includes('energeticShake'), 'Noticeable energetic screen shaking keyframe');
  assert.ok(code.includes('.stage.shake'), 'Energetic screen shake class');
  assert.ok(code.includes('phase-enter'), 'Phase 1: Enter state class');
  assert.ok(code.includes('phase-hold'), 'Phase 2: Hold state class');
  assert.ok(code.includes('phase-exit'), 'Phase 3: Exit state class');
});

test('calcHoldDuration calculates pure minimum hold time with durationScale and reduced motion', () => {
  // Base hold duration is 1800ms
  assert.equal(calcHoldDuration({ durationScale: 1 }, false), 1800);
  // Scales up with animation length slider
  assert.equal(calcHoldDuration({ durationScale: 1.5 }, false), 2700);
  assert.equal(calcHoldDuration({ durationScale: 0.8 }, false), 1440);
  // Shorter hold under reduced motion (60% duration)
  assert.equal(calcHoldDuration({ durationScale: 1 }, true), 1080);
  assert.equal(calcHoldDuration({ durationScale: 1.5 }, true), 1620);
});

test('calcSpeechEstimate calculates line duration based on character count and rate with safety buffer', () => {
  // Empty or tiny line returns minimum safety buffer (2500ms)
  assert.equal(calcSpeechEstimate('', 1), 2500);
  assert.equal(calcSpeechEstimate('Ok', 1), 2785.714285714286);

  // Moderate length sentence (~70 chars) at rate 1
  const midEstimate = calcSpeechEstimate('Accepted! You solved that problem with absolute grace and poise, darling.', 1);
  assert.ok(midEstimate > 10000 && midEstimate < 16000, `Mid estimate ${midEstimate}ms should be reasonable`);

  // Faster speaking rate (1.5x) reduces estimated time
  const fastEstimate = calcSpeechEstimate('Accepted! You solved that problem with absolute grace and poise, darling.', 1.5);
  assert.ok(fastEstimate < midEstimate, 'Higher rate should reduce estimated duration');

  // Slower rate (0.75x) increases estimated time
  const slowEstimate = calcSpeechEstimate('Accepted! You solved that problem with absolute grace and poise, darling.', 0.75);
  assert.ok(slowEstimate > midEstimate, 'Lower rate should increase estimated duration');

  // Hard cap at 20000ms (20 seconds) for giant lines
  const giantText = 'a'.repeat(300);
  assert.equal(calcSpeechEstimate(giantText, 1), 20000);
});

