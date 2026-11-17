import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { isReducedOrSafe, buildLiveAnnouncement } from '../src/content/renderer.js';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';
import { checkThemeContrast, contrastRatio } from '../scripts/check-contrast.mjs';

test('DEFAULT_SETTINGS contains safeMode and hasSeenAccessibilityNotice', () => {
  assert.equal(DEFAULT_SETTINGS.safeMode, false);
  assert.equal(DEFAULT_SETTINGS.hasSeenAccessibilityNotice, false);
});

test('isReducedOrSafe correctly detects settings and prefers-reduced-motion', () => {
  // 1. Neither setting enabled, matchMedia false
  globalThis.window = {
    matchMedia: (query) => ({
      matches: false,
      media: query,
    }),
  };
  assert.equal(isReducedOrSafe({}), false);
  assert.equal(isReducedOrSafe({ safeMode: false, reducedMotion: false }), false);

  // 2. safeMode true
  assert.equal(isReducedOrSafe({ safeMode: true }), true);

  // 3. reducedMotion true
  assert.equal(isReducedOrSafe({ reducedMotion: true }), true);

  // 4. prefers-reduced-motion OS media query true
  globalThis.window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion: reduce'),
    media: query,
  });
  assert.equal(isReducedOrSafe({ safeMode: false, reducedMotion: false }), true);

  // 5. Graceful fallback when window or matchMedia is missing
  delete globalThis.window;
  assert.equal(isReducedOrSafe({ safeMode: false }), false);
  assert.equal(isReducedOrSafe({ safeMode: true }), true);
});

test('buildLiveAnnouncement builds descriptive screen reader announcements', () => {
  // Accepted solve with percentile and combo
  const a1 = buildLiveAnnouncement('accepted', {
    verdictLabel: 'Accepted',
    runtimePercentile: 98.7,
  }, [
    { type: 'combo', label: 'COMBO x3' },
    { type: 'levelUp', level: 10 },
  ]);
  assert.equal(a1, 'Accepted Beats 98.7 percent. Combo times 3. Level up to level 10.');

  // Rank up and achievement
  const a2 = buildLiveAnnouncement('accepted', {
    verdictLabel: 'Accepted',
  }, [
    { type: 'rankUp', rank: 'Hokage' },
    { type: 'achievement', name: 'BOSS SLAYER' },
  ]);
  assert.equal(a2, 'Accepted Rank up to Hokage. Achievement unlocked: BOSS SLAYER.');

  // Rejected submission with broken streak
  const r1 = buildLiveAnnouncement('rejected', {
    verdictLabel: 'Time Limit Exceeded',
  }, [
    { type: 'streakBroken', previous: 5 },
  ]);
  assert.equal(r1, 'Time Limit Exceeded Streak of 5 broken.');

  // Mercy line on failure
  const r2 = buildLiveAnnouncement('rejected', {
    verdictLabel: 'Wrong Answer',
  }, [
    { type: 'mercy', line: 'Keep going, ninja! Every bug teaches wisdom' },
  ]);
  assert.equal(r2, 'Wrong Answer Keep going, ninja! Every bug teaches wisdom.');
});

test('contrastRatio computes accurate WCAG relative luminance contrast', () => {
  // Pure black vs pure white: 21:1
  const max = contrastRatio('#ffffff', '#000000');
  assert.equal(Math.round(max * 10) / 10, 21.0);

  // Identical colors: 1:1
  const min = contrastRatio('#333333', '#333333');
  assert.equal(min, 1.0);

  // White text on bright yellow fails AA large (ratio < 3.0:1)
  const fail = contrastRatio('#ffffff', '#ffd600');
  assert.ok(fail < 3.0, 'White on bright yellow must fail AA large');

  // White text on deep navy passes AA (ratio > 7.0:1)
  const pass = contrastRatio('#ffffff', '#0d47a1');
  assert.ok(pass > 7.0, 'White on dark blue must pass AAA');
});

test('all 39 preset themes pass WCAG AA contrast for large text (>= 3.0:1)', () => {
  const presetsDir = join(process.cwd(), 'themes', 'presets');
  const files = readdirSync(presetsDir).filter((f) => f.endsWith('.json'));

  assert.ok(files.length >= 30, 'Must have at least 30 preset themes');

  const allIssues = [];
  for (const file of files) {
    const theme = JSON.parse(readFileSync(join(presetsDir, file), 'utf8'));
    const issues = checkThemeContrast(theme);
    if (issues.length > 0) {
      allIssues.push(`${file}: ${issues.map((i) => `[${i.side}] text ${i.textColor} on ${i.bgColor} is ${i.ratio}:1`).join(', ')}`);
    }
  }

  assert.deepEqual(allIssues, [], `Themes failing contrast: \n${allIssues.join('\n')}`);
});
