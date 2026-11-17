import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCardLayout,
  fitProblemTitle,
  calculateMainFontSize,
  getDifficultyMeta,
} from '../src/share/card.js';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('DEFAULT_SETTINGS contains hideProblemName (privacy mode off by default)', () => {
  assert.equal(DEFAULT_SETTINGS.hideProblemName, false);
});

test('fitProblemTitle formats short, medium, and long titles cleanly into lines', () => {
  // Short title
  const shortRes = fitProblemTitle('Two Sum');
  assert.equal(shortRes.lines.length, 1);
  assert.equal(shortRes.lines[0], 'Two Sum');
  assert.equal(shortRes.fontSize, 40);

  // Medium title: wraps into 2 lines
  const medRes = fitProblemTitle('Longest Substring Without Repeating Characters');
  assert.equal(medRes.lines.length, 2);
  assert.ok(medRes.fontSize <= 34);
  assert.equal(medRes.lines.join(' '), 'Longest Substring Without Repeating Characters');

  // Long title: scales font and fits
  const longRes = fitProblemTitle('Minimum Number of Operations to Make Arrays Similar to Target');
  assert.equal(longRes.lines.length, 2);
  assert.ok(longRes.fontSize <= 28);

  // Japanese title: handles CJK characters without errors
  const cjkRes = fitProblemTitle('二分探索アルゴリズムの最適な実装');
  assert.ok(cjkRes.lines.length >= 1);
  assert.ok(cjkRes.fontSize > 0);

  // Empty fallback
  const emptyRes = fitProblemTitle('');
  assert.equal(emptyRes.lines[0], 'LeetCode Problem');
});

test('calculateMainFontSize scales down for longer shout texts', () => {
  assert.equal(calculateMainFontSize('完了!'), 64);
  assert.equal(calculateMainFontSize('ACCEPTED'), 64);
  assert.equal(calculateMainFontSize('SYSTEM BREACH'), 52);
  assert.equal(calculateMainFontSize('UNSTOPPABLE CODING POWER'), 32);
});

test('getDifficultyMeta returns correct colors for Easy, Medium, and Hard', () => {
  assert.equal(getDifficultyMeta('Easy').color, '#00b8a3');
  assert.equal(getDifficultyMeta('Medium').color, '#ffc01e');
  assert.equal(getDifficultyMeta('Hard').color, '#ff375f');
});

test('computeCardLayout generates complete 1200x630 card layout without DOM dependencies', () => {
  const mockTheme = {
    id: 'cyber-neon',
    accepted: {
      strip: {
        background: { type: 'gradient', angle: 90, stops: ['#ff007f', '#00e5ff'] },
        accentColor: '#00e5ff',
        text: { font: 'mono', color: '#ffffff', main: 'SYSTEM CRACKED', sub: 'Beats {runtimePercentile}%' },
      },
    },
  };

  const mockView = {
    problem: 'Median of Two Sorted Arrays',
    slug: 'median-of-two-sorted-arrays',
    difficulty: 'Hard',
    runtime: '4 ms',
    runtimePercentile: 99.2,
    memoryPercentile: 88.5,
    streak: 7,
    level: 5,
    rank: 'Jonin',
  };

  const layout = computeCardLayout({
    theme: mockTheme,
    view: mockView,
    settings: { hideProblemName: false },
  });

  // Card dimensions
  assert.equal(layout.width, 1200);
  assert.equal(layout.height, 630);

  // Problem title
  assert.equal(layout.header.problem.raw, 'Median of Two Sorted Arrays');
  assert.equal(layout.header.problem.hidden, false);
  assert.ok(layout.header.problem.lines.length >= 1);

  // Difficulty badge
  assert.equal(layout.header.difficulty.label, 'HARD');
  assert.equal(layout.header.difficulty.color, '#ff375f');

  // Strip styling
  assert.equal(layout.strip.mainText, 'SYSTEM CRACKED');
  assert.equal(layout.strip.subText, 'Beats 99.2%');
  assert.equal(layout.strip.accentColor, '#00e5ff');
  assert.equal(layout.strip.fontKey, 'mono');
  assert.ok(layout.strip.fontStack.includes('JetBrains Mono') || layout.strip.fontStack.includes('monospace'));

  // 4 Stats boxes
  assert.equal(layout.stats.length, 4);
  assert.equal(layout.stats[0].label, 'RUNTIME');
  assert.equal(layout.stats[0].value, '4 ms');
  assert.equal(layout.stats[1].label, 'MEMORY');
  assert.equal(layout.stats[1].value, 'Beats 88.5%');
  assert.equal(layout.stats[2].label, 'STREAK');
  assert.equal(layout.stats[2].value, '🔥 7');
  assert.equal(layout.stats[3].label, 'RANK');
  assert.equal(layout.stats[3].value, 'Lv 5');
  assert.equal(layout.stats[3].sub, 'Jonin');

  // Privacy: confirm no code or personal user identifiers exist in layout
  const serialized = JSON.stringify(layout);
  assert.ok(!serialized.includes('user_id'));
  assert.ok(!serialized.includes('username'));
  assert.ok(!serialized.includes('code'));
});

test('computeCardLayout masks problem title when hideProblemName is true', () => {
  const mockView = {
    problem: 'Super Secret Interview Question',
    difficulty: 'Medium',
    runtime: '12 ms',
    runtimePercentile: 85,
    streak: 2,
    level: 3,
  };

  const layout = computeCardLayout({
    view: mockView,
    settings: { hideProblemName: true },
  });

  assert.equal(layout.header.problem.raw, 'LeetCode Problem');
  assert.equal(layout.header.problem.hidden, true);
  assert.equal(layout.header.problem.lines[0], 'LeetCode Problem');
});
