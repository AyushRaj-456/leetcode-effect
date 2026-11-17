import { DEFAULT_CONFIG } from './config.js';

/** Total XP needed to reach level n (level 1 = 0 XP). */
export function xpToReachLevel(n) {
  return Math.round(100 * Math.pow(Math.max(n - 1, 0), 1.5));
}

export function levelFromXp(xp) {
  let level = 1;
  while (xpToReachLevel(level + 1) <= xp) level++;
  return level;
}

export function rankForLevel(level, ranks = DEFAULT_CONFIG.ranks) {
  let rank = ranks[0];
  for (const r of ranks) if (level >= r.minLevel) rank = r;
  return rank;
}

/** XP for a newly solved problem. `streakAfter` is the streak including this solve. */
export function calcXp(event, { attempt, streakAfter }, config = DEFAULT_CONFIG) {
  const c = config.xp;
  const base = c.base[event.difficulty] ?? c.base.Medium;
  let mult = 1;
  if (attempt === 1) mult *= c.firstTry;
  if (event.isDaily) mult *= c.daily;
  if (event.isContest) mult *= c.contest;
  const streakBonus = Math.min(c.streakCap, streakAfter * c.streakStep);
  let xp = base * mult * (1 + streakBonus);
  if (event.runtimePercentile >= c.percentileBonusAt) xp += base * c.percentileBonus;
  return Math.round(xp);
}

export function progressInLevel(xp) {
  const level = levelFromXp(xp);
  const from = xpToReachLevel(level);
  const to = xpToReachLevel(level + 1);
  return { level, current: xp - from, needed: to - from, ratio: (xp - from) / (to - from) };
}
