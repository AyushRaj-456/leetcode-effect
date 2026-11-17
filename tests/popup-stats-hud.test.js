import test from 'node:test';
import assert from 'node:assert/strict';
import { clampPosition } from '../src/content/hud.js';
import { ACHIEVEMENTS } from '../src/engine/achievements.js';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('clampPosition keeps HUD strictly within viewport bounds', () => {
  const winW = 1000;
  const winH = 800;
  const pillW = 150;
  const pillH = 34;

  // Negative coordinates clamp to 8px
  const p1 = clampPosition(-50, -20, pillW, pillH, winW, winH);
  assert.equal(p1.x, 8);
  assert.equal(p1.y, 8);

  // Normal coordinates stay exact
  const p2 = clampPosition(200, 300, pillW, pillH, winW, winH);
  assert.equal(p2.x, 200);
  assert.equal(p2.y, 300);

  // Overflowing coordinates clamp to viewport edge minus pill dimensions and margin
  const p3 = clampPosition(1500, 1200, pillW, pillH, winW, winH);
  assert.equal(p3.x, winW - pillW - 8);
  assert.equal(p3.y, winH - pillH - 8);
});

test('accept ratio math handles zero, fractions, and edge cases correctly', () => {
  function calcAcceptRatio(solved, failures) {
    const total = (solved || 0) + (failures || 0);
    return total > 0 ? Math.round(((solved || 0) / total) * 100) : 0;
  }

  assert.equal(calcAcceptRatio(0, 0), 0);
  assert.equal(calcAcceptRatio(10, 0), 100);
  assert.equal(calcAcceptRatio(0, 10), 0);
  assert.equal(calcAcceptRatio(10, 10), 50);
  assert.equal(calcAcceptRatio(1, 2), 33);
  assert.equal(calcAcceptRatio(2, 1), 67);
  assert.equal(calcAcceptRatio(99, 1), 99);
});

test('DEFAULT_SETTINGS contains showHud (off by default) and hudPosition', () => {
  assert.equal(DEFAULT_SETTINGS.showHud, false);
  assert.equal(DEFAULT_SETTINGS.hudPosition, null);
});

test('all 26 achievements have valid ids, titles, rewards, and conditions', () => {
  assert.equal(ACHIEVEMENTS.length, 26);
  const ids = new Set();
  for (const ach of ACHIEVEMENTS) {
    assert.ok(ach.id && typeof ach.id === 'string');
    assert.ok(!ids.has(ach.id), `Duplicate achievement id: ${ach.id}`);
    ids.add(ach.id);
    assert.ok(ach.name && typeof ach.name === 'string');
    assert.ok(ach.reward && typeof ach.reward.xp === 'number');
    assert.ok(ach.condition && typeof ach.condition === 'object');
  }
});
