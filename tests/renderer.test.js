import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stop } from '../src/content/renderer.js';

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
