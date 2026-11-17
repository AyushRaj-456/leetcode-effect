import test from 'node:test';
import assert from 'node:assert/strict';
import { applyEvent, createInitialState, migrateState, CURRENT_SCHEMA_VERSION } from '../src/engine/engine.js';
import { calcXp, levelFromXp, xpToReachLevel, progressInLevel, rankForLevel } from '../src/engine/xp.js';
import { DEFAULT_CONFIG } from '../src/engine/config.js';
import { ACHIEVEMENTS } from '../src/engine/achievements.js';

const ev = (o = {}) => ({
  submissionId: String(Math.random()), slug: 'two-sum', difficulty: 'Easy', verdict: 'accepted',
  runtimePercentile: 50, isDaily: false, isContest: false, timestamp: new Date('2026-01-01T12:00:00').getTime(), ...o,
});

test('xp formula: easy first try, streak 1', () => {
  assert.equal(calcXp({ difficulty: 'Easy' }, { attempt: 1, streakAfter: 1 }), 16);
});

test('xp: percentile bonus and daily multiplier', () => {
  assert.equal(calcXp({ difficulty: 'Medium', runtimePercentile: 95, isDaily: true }, { attempt: 2, streakAfter: 0 }), 55);
});

test('level thresholds are monotonic and consistent', () => {
  assert.equal(levelFromXp(0), 1);
  assert.equal(levelFromXp(xpToReachLevel(5)), 5);
  assert.equal(levelFromXp(xpToReachLevel(5) - 1), 4);
});

test('new solve grants xp and starts the streak', () => {
  const { state, effects } = applyEvent(createInitialState(), ev());
  assert.equal(state.streak, 1);
  assert.ok(state.xp > 0);
  assert.ok(effects.some((e) => e.type === 'xp'));
  assert.ok(effects.some((e) => e.type === 'achievement' && e.id === 'first_blood'));
});

test('re-solving gives no xp and does not change the streak', () => {
  let r = applyEvent(createInitialState(), ev());
  const xp = r.state.xp;
  r = applyEvent(r.state, ev());
  assert.equal(r.state.xp, xp);
  assert.equal(r.state.streak, 1);
  assert.ok(r.effects.some((e) => e.type === 'resolve'));
});

test('a failure resets the single streak, never removes xp', () => {
  let r = applyEvent(createInitialState(), ev({ slug: 'a' }));
  r = applyEvent(r.state, ev({ slug: 'b' }));
  assert.equal(r.state.streak, 2);
  const xp = r.state.xp;
  r = applyEvent(r.state, ev({ slug: 'c', verdict: 'wrong_answer' }));
  assert.equal(r.state.streak, 0);
  assert.equal(r.state.xp, xp);
  assert.ok(r.effects.some((e) => e.type === 'streakBroken'));
});

test('duplicate submission ids are ignored', () => {
  const e = ev({ submissionId: '123' });
  let r = applyEvent(createInitialState(), e);
  r = applyEvent(r.state, e);
  assert.equal(r.duplicate, true);
  assert.equal(r.state.counters.totalSolved, 1);
});

test('hard on first try unlocks ONE SHOT and the boss-fight theme', () => {
  const { state, effects } = applyEvent(createInitialState(), ev({ difficulty: 'Hard', slug: 'h' }));
  assert.ok(effects.some((e) => e.id === 'one_shot_hard'));
  assert.ok(state.unlocked.themes.includes('boss-fight'));
});

test('comeback achievement after 5 failures', () => {
  let s = createInitialState();
  for (let i = 0; i < 5; i++) s = applyEvent(s, ev({ slug: 'x', verdict: 'time_limit' })).state;
  const r = applyEvent(s, ev({ slug: 'x' }));
  assert.ok(r.effects.some((e) => e.id === 'comeback'));
});

test('mercy effect fires on the 5th failure in a row', () => {
  let s = createInitialState();
  let last;
  for (let i = 0; i < 5; i++) { last = applyEvent(s, ev({ slug: 'm', verdict: 'wrong_answer' })); s = last.state; }
  assert.ok(last.effects.some((e) => e.type === 'mercy'));
});

test('mercy lines expand to at least 20 lines and never repeat back-to-back', () => {
  assert.ok(DEFAULT_CONFIG.mercyLines.length >= 20, `Expected >= 20 mercy lines, got ${DEFAULT_CONFIG.mercyLines.length}`);

  let s = createInitialState();
  let prevLine = null;

  for (let cycle = 0; cycle < 10; cycle++) {
    // 5 failures trigger mercy
    for (let f = 0; f < 5; f++) {
      const res = applyEvent(s, ev({ slug: `fail-${cycle}-${f}`, verdict: 'wrong_answer' }));
      s = res.state;
      if (f === 4) {
        const mercyEffect = res.effects.find((e) => e.type === 'mercy');
        assert.ok(mercyEffect, 'Mercy effect must fire on 5th failure');
        assert.notEqual(mercyEffect.line, prevLine, 'Mercy line must never repeat back-to-back');
        prevLine = mercyEffect.line;
      }
    }
  }
});

test('migrateState handles legacy and partial states without losing data', () => {
  // Empty or invalid state returns default
  const emptyMigrated = migrateState(null);
  assert.equal(emptyMigrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(emptyMigrated.level, 1);
  assert.equal(emptyMigrated.rankId, 'genin');

  // V1 state with existing solves and xp
  const v1State = {
    version: 1,
    xp: 950,
    streak: 3,
    solved: {
      'two-sum': { at: 1000, attempts: 1, difficulty: 'Easy' },
      'add-two-numbers': { at: 2000, attempts: 2, difficulty: 'Medium' },
    },
    attempts: { 'two-sum': 1, 'add-two-numbers': 2 },
    achievements: ['first_blood'],
    unlocked: { themes: ['boss-fight'] },
  };

  const migrated = migrateState(v1State);
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(migrated.xp, 950);
  assert.equal(migrated.level, 5); // 950 XP reaches level 5
  assert.equal(migrated.rankId, 'chunin'); // Level 5 is Chunin
  assert.equal(migrated.streak, 3);
  assert.equal(migrated.bestStreak, 3);
  assert.equal(migrated.counters.totalSolved, 2);
  assert.deepEqual(migrated.achievements, ['first_blood']);
  assert.ok(migrated.unlocked.themes.includes('boss-fight'));
  assert.ok(Array.isArray(migrated.unlocked.sounds));
});

test('achievements library has at least 26 declarative achievements', () => {
  assert.ok(ACHIEVEMENTS.length >= 26, `Expected >= 26 achievements, got ${ACHIEVEMENTS.length}`);
  const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, ACHIEVEMENTS.length, 'Achievement IDs must be unique');
});

test('new achievements trigger on matching conditions', () => {
  // streak_3 (TRIPLE THREAT)
  let s = createInitialState();
  s = applyEvent(s, ev({ slug: 's1' })).state;
  s = applyEvent(s, ev({ slug: 's2' })).state;
  const resStreak3 = applyEvent(s, ev({ slug: 's3' }));
  assert.ok(resStreak3.effects.some((e) => e.id === 'streak_3'), 'streak_3 should fire at 3 streak');

  // perfect_runtime (PERFECTIONIST)
  const res100 = applyEvent(createInitialState(), ev({ slug: 'perf', runtimePercentile: 100 }));
  assert.ok(res100.effects.some((e) => e.id === 'perfect_runtime'), 'perfect_runtime should fire at 100%');

  // daily_challenge (DAILY DEVOTION)
  const resDaily = applyEvent(createInitialState(), ev({ slug: 'daily', isDaily: true }));
  assert.ok(resDaily.effects.some((e) => e.id === 'daily_challenge'), 'daily_challenge should fire for isDaily');

  // contest_warrior (ARENA WARRIOR)
  const resContest = applyEvent(createInitialState(), ev({ slug: 'contest', isContest: true }));
  assert.ok(resContest.effects.some((e) => e.id === 'contest_warrior'), 'contest_warrior should fire for isContest');

  // one_shot_medium (SHARPSHOOTER)
  const resMed = applyEvent(createInitialState(), ev({ slug: 'med', difficulty: 'Medium' }));
  assert.ok(resMed.effects.some((e) => e.id === 'one_shot_medium'), 'one_shot_medium should fire on attempt 1 medium');

  // all_difficulties (TRIFECTA)
  let sDiff = createInitialState();
  sDiff = applyEvent(sDiff, ev({ slug: 'easy-1', difficulty: 'Easy' })).state;
  sDiff = applyEvent(sDiff, ev({ slug: 'med-1', difficulty: 'Medium' })).state;
  const resHard = applyEvent(sDiff, ev({ slug: 'hard-1', difficulty: 'Hard' }));
  assert.ok(resHard.effects.some((e) => e.id === 'all_difficulties'), 'all_difficulties should fire when Easy, Med, Hard all solved');
});

test('progressInLevel and rankForLevel calculate progression metrics accurately', () => {
  // Level 1: 0 XP
  const p0 = progressInLevel(0);
  assert.equal(p0.level, 1);
  assert.equal(p0.current, 0);
  assert.equal(p0.needed, 100);
  assert.equal(p0.ratio, 0);

  // Level 1 halfway: 50 XP
  const p50 = progressInLevel(50);
  assert.equal(p50.level, 1);
  assert.equal(p50.current, 50);
  assert.equal(p50.needed, 100);
  assert.equal(p50.ratio, 0.5);

  // Rank thresholds
  assert.equal(rankForLevel(1).id, 'genin');
  assert.equal(rankForLevel(4).id, 'genin');
  assert.equal(rankForLevel(5).id, 'chunin');
  assert.equal(rankForLevel(9).id, 'chunin');
  assert.equal(rankForLevel(10).id, 'jonin');
  assert.equal(rankForLevel(19).id, 'jonin');
  assert.equal(rankForLevel(20).id, 'anbu');
  assert.equal(rankForLevel(29).id, 'anbu');
  assert.equal(rankForLevel(30).id, 'hokage');
  assert.equal(rankForLevel(99).id, 'hokage');

  // Custom ranks configuration fallback
  const customRanks = [
    { id: 'novice', minLevel: 1 },
    { id: 'expert', minLevel: 10 },
  ];
  assert.equal(rankForLevel(5, customRanks).id, 'novice');
  assert.equal(rankForLevel(15, customRanks).id, 'expert');
});

