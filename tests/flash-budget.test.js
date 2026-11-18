import test from 'node:test';
import assert from 'node:assert/strict';
import { FlashBudget } from '../src/content/flash-budget.js';

test('FlashBudget allows up to 3 flashes per 1000ms window', () => {
  const budget = new FlashBudget();

  assert.equal(budget.canFlash(100), true);
  assert.equal(budget.requestFlash(100), true);

  assert.equal(budget.canFlash(300), true);
  assert.equal(budget.requestFlash(300), true);

  assert.equal(budget.canFlash(500), true);
  assert.equal(budget.requestFlash(500), true);

  // 4th flash within the same 1000ms window must be rejected
  assert.equal(budget.canFlash(700), false);
  assert.equal(budget.requestFlash(700), false);
  assert.equal(budget.canFlash(999), false);

  // At 1101ms, the first flash (100ms) drops out of the 1000ms sliding window
  assert.equal(budget.canFlash(1105), true);
  assert.equal(budget.requestFlash(1105), true);

  // Now timestamps are [300, 500, 1105], so at 1200ms it should again be blocked
  assert.equal(budget.canFlash(1200), false);
});

test('FlashBudget rejects all flashes when safeMode is true', () => {
  const budget = new FlashBudget({ safeMode: true });
  assert.equal(budget.canFlash(100), false);
  assert.equal(budget.requestFlash(100), false);
  assert.equal(budget.getSafeIntensity(0.8), 0);
});

test('FlashBudget rejects all flashes when reducedMotion is true', () => {
  const budget = new FlashBudget({ reducedMotion: true });
  assert.equal(budget.canFlash(100), false);
  assert.equal(budget.requestFlash(100), false);
  assert.equal(budget.getSafeIntensity(0.5), 0);
});

test('FlashBudget caps peak intensity at 0.5', () => {
  const budget = new FlashBudget();
  assert.equal(budget.getSafeIntensity(1.0), 0.5);
  assert.equal(budget.getSafeIntensity(0.8), 0.5);
  assert.equal(budget.getSafeIntensity(0.3), 0.3);
  assert.equal(budget.getSafeIntensity(-0.1), 0);
});
