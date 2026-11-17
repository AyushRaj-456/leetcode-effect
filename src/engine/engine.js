import { DEFAULT_CONFIG } from './config.js';
import { ACHIEVEMENTS, matches } from './achievements.js';
import { calcXp, levelFromXp, rankForLevel } from './xp.js';

export const CURRENT_SCHEMA_VERSION = 2;

export const FAILURE_VERDICTS = new Set([
  'wrong_answer', 'time_limit', 'memory_limit', 'output_limit', 'runtime_error', 'compile_error',
]);

export function createInitialState() {
  return {
    version: CURRENT_SCHEMA_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    xp: 0,
    level: 1,
    rankId: 'genin',
    streak: 0,
    bestStreak: 0,
    solved: {},   // slug -> { at, attempts, difficulty }
    attempts: {}, // slug -> number of final-verdict submissions
    counters: { totalSolved: 0, totalFailures: 0, failuresInRow: 0, byDifficulty: { Easy: 0, Medium: 0, Hard: 0 } },
    achievements: [],
    unlocked: { themes: [], sounds: [] },
    processedSubmissionIds: [],
    lastMercyLine: null,
  };
}

export function migrateState(oldState) {
  if (!oldState || typeof oldState !== 'object') {
    return createInitialState();
  }

  const s = structuredClone(oldState);

  // Ensure top-level collections
  if (!s.solved || typeof s.solved !== 'object') s.solved = {};
  if (!s.attempts || typeof s.attempts !== 'object') s.attempts = {};
  if (!s.counters || typeof s.counters !== 'object') s.counters = {};
  if (!Array.isArray(s.achievements)) s.achievements = [];
  if (!s.unlocked || typeof s.unlocked !== 'object') s.unlocked = { themes: [], sounds: [] };
  if (!Array.isArray(s.unlocked.themes)) s.unlocked.themes = [];
  if (!Array.isArray(s.unlocked.sounds)) s.unlocked.sounds = [];
  if (!Array.isArray(s.processedSubmissionIds)) s.processedSubmissionIds = [];

  // Ensure counters
  const totalSolvedCount = Object.keys(s.solved).length;
  s.counters.totalSolved = typeof s.counters.totalSolved === 'number'
    ? Math.max(s.counters.totalSolved, totalSolvedCount)
    : totalSolvedCount;
  s.counters.totalFailures = typeof s.counters.totalFailures === 'number' ? s.counters.totalFailures : 0;
  s.counters.failuresInRow = typeof s.counters.failuresInRow === 'number' ? s.counters.failuresInRow : 0;
  if (!s.counters.byDifficulty || typeof s.counters.byDifficulty !== 'object') {
    s.counters.byDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
  } else {
    s.counters.byDifficulty.Easy = s.counters.byDifficulty.Easy || 0;
    s.counters.byDifficulty.Medium = s.counters.byDifficulty.Medium || 0;
    s.counters.byDifficulty.Hard = s.counters.byDifficulty.Hard || 0;
  }

  // Ensure numeric properties
  s.xp = typeof s.xp === 'number' && Number.isFinite(s.xp) ? Math.max(0, Math.round(s.xp)) : 0;
  s.streak = typeof s.streak === 'number' ? Math.max(0, s.streak) : 0;
  s.bestStreak = typeof s.bestStreak === 'number' ? Math.max(s.bestStreak, s.streak) : s.streak;

  // Recalculate level and rankId based on XP
  s.level = levelFromXp(s.xp);
  s.rankId = rankForLevel(s.level, DEFAULT_CONFIG.ranks).id;

  if (s.lastMercyLine === undefined) {
    s.lastMercyLine = null;
  }

  s.version = CURRENT_SCHEMA_VERSION;
  s.schemaVersion = CURRENT_SCHEMA_VERSION;

  return s;
}

/**
 * Pure function: (state, event, config) -> { state, effects, duplicate }
 * event: { submissionId, slug, difficulty, verdict, runtimePercentile, isDaily, isContest, timestamp }
 * ONE streak only: consecutive accepted NEW solves. Any failure resets it. No XP is ever removed.
 */
export function applyEvent(state, event, config = DEFAULT_CONFIG) {
  const s = migrateState(state);

  if (event.submissionId && s.processedSubmissionIds.includes(event.submissionId)) {
    return { state: s, effects: [], duplicate: true };
  }
  const effects = [];

  if (event.submissionId) {
    s.processedSubmissionIds.push(event.submissionId);
    if (s.processedSubmissionIds.length > 200) s.processedSubmissionIds.shift();
  }

  const slug = event.slug;
  s.attempts[slug] = (s.attempts[slug] || 0) + 1;
  const attempt = s.attempts[slug];

  if (event.verdict === 'accepted') {
    if (s.solved[slug]) {
      effects.push({ type: 'resolve' }); // already solved: animation only, no XP, streak untouched
      return { state: s, effects, duplicate: false };
    }

    const failuresBefore = s.counters.failuresInRow;
    s.counters.failuresInRow = 0;
    s.counters.totalSolved++;
    s.counters.byDifficulty[event.difficulty] = (s.counters.byDifficulty[event.difficulty] || 0) + 1;
    s.solved[slug] = { at: event.timestamp, attempts: attempt, difficulty: event.difficulty };
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);

    const oldLevel = s.level;
    const oldRank = rankForLevel(oldLevel, config.ranks);

    const gained = calcXp(event, { attempt, streakAfter: s.streak }, config);
    s.xp += gained;
    effects.push({ type: 'xp', amount: gained });

    if (s.streak >= 2) {
      const tier = [...config.comboTiers].reverse().find((t) => s.streak >= t.at);
      effects.push({
        type: 'combo',
        count: s.streak,
        tier: tier?.tier || 'subtle',
        label: (tier?.label ?? 'COMBO x{n}').replace('{n}', s.streak),
      });
    }

    const ctx = {
      event, attempt, streak: s.streak, failuresBefore,
      totalSolved: s.counters.totalSolved, byDifficulty: s.counters.byDifficulty,
    };
    for (const a of ACHIEVEMENTS) {
      if (s.achievements.includes(a.id) || !matches(a.condition, ctx)) continue;
      s.achievements.push(a.id);
      const bonus = a.reward?.xp || 0;
      s.xp += bonus;
      for (const t of a.reward?.unlock?.themes || []) if (!s.unlocked.themes.includes(t)) s.unlocked.themes.push(t);
      for (const t of a.reward?.unlock?.sounds || []) if (!s.unlocked.sounds.includes(t)) s.unlocked.sounds.push(t);
      effects.push({ type: 'achievement', id: a.id, name: a.name, xp: bonus, unlock: a.reward?.unlock || null });
    }

    s.level = levelFromXp(s.xp);
    const newRank = rankForLevel(s.level, config.ranks);
    s.rankId = newRank.id;
    if (s.level > oldLevel) effects.push({ type: 'levelUp', level: s.level, rank: newRank.name });
    if (newRank.id !== oldRank.id) effects.push({ type: 'rankUp', rank: newRank.name });
  } else if (FAILURE_VERDICTS.has(event.verdict)) {
    s.counters.totalFailures++;
    s.counters.failuresInRow++;
    if (s.streak > 0) effects.push({ type: 'streakBroken', previous: s.streak });
    s.streak = 0;
    if (s.counters.failuresInRow > 0 && s.counters.failuresInRow % config.mercyAfter === 0) {
      const lines = config.mercyLines || [];
      const pool = lines.length > 1 && s.lastMercyLine
        ? lines.filter((l) => l !== s.lastMercyLine)
        : lines;
      const rng = typeof config.rng === 'function' ? config.rng : Math.random;
      const picked = pool[Math.floor(rng() * pool.length)] || lines[0];
      s.lastMercyLine = picked;
      effects.push({ type: 'mercy', line: picked });
    }
  }

  return { state: s, effects, duplicate: false };
}
