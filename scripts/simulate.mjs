import { calcXp, levelFromXp, rankForLevel, xpToReachLevel } from '../src/engine/xp.js';
import { DEFAULT_CONFIG } from '../src/engine/config.js';

function simulatePlayer({
  name,
  easyPct = 0.4,
  medPct = 0.45,
  firstTryRate = 0.5,
  dailyRate = 0.2,
  contestRate = 0.05,
  highPercentileRate = 0.2,
  failureRate = 0.25, // resets streak
  seed = 42,
}) {
  let rngVal = seed;
  const rng = () => {
    rngVal = (rngVal * 9301 + 49297) % 233280;
    return rngVal / 233280;
  };

  const checkpoints = [10, 25, 50, 100, 250, 500];
  const maxSolves = checkpoints[checkpoints.length - 1];
  const results = [];

  let solves = 0;
  let streak = 0;
  let totalXp = 0;

  while (solves < maxSolves) {
    // Check if this attempt is a failure
    if (rng() < failureRate) {
      streak = 0; // failure resets streak, no xp
    }

    // New solve
    solves++;
    streak++;

    // Pick difficulty
    const diffRoll = rng();
    let difficulty;
    if (diffRoll < easyPct) difficulty = 'Easy';
    else if (diffRoll < easyPct + medPct) difficulty = 'Medium';
    else difficulty = 'Hard';

    const attempt = rng() < firstTryRate ? 1 : 2;
    const isDaily = rng() < dailyRate;
    const isContest = rng() < contestRate;
    const runtimePercentile = rng() < highPercentileRate ? 95 : 60;

    const event = { difficulty, isDaily, isContest, runtimePercentile };
    const xp = calcXp(event, { attempt, streakAfter: streak }, DEFAULT_CONFIG);
    totalXp += xp;

    if (checkpoints.includes(solves)) {
      const level = levelFromXp(totalXp);
      const rank = rankForLevel(level, DEFAULT_CONFIG.ranks);
      results.push({ solves, xp: totalXp, level, rank: rank.name });
    }
  }

  return { name, results };
}

console.log('========================================================================');
console.log('              LEETCODE EFFECTS — XP & LEVEL SIMULATION                  ');
console.log('========================================================================\n');

console.log('Level Thresholds (xpToReachLevel):');
for (const lvl of [1, 5, 10, 15, 20, 25, 30, 35, 40]) {
  const rank = rankForLevel(lvl, DEFAULT_CONFIG.ranks);
  console.log(`  Level ${lvl.toString().padStart(2)} (${rank.name.padEnd(7)}): ${xpToReachLevel(lvl).toLocaleString()} XP`);
}
console.log('\n------------------------------------------------------------------------\n');

const profiles = [
  simulatePlayer({
    name: 'Casual Solver (60% Easy, 35% Med, 5% Hard | streak ~2)',
    easyPct: 0.60, medPct: 0.35, hardPct: 0.05,
    firstTryRate: 0.45, dailyRate: 0.15, contestRate: 0.0,
    failureRate: 0.35, seed: 101,
  }),
  simulatePlayer({
    name: 'Balanced Grinder (30% Easy, 55% Med, 15% Hard | streak ~4)',
    easyPct: 0.30, medPct: 0.55, hardPct: 0.15,
    firstTryRate: 0.60, dailyRate: 0.30, contestRate: 0.05,
    failureRate: 0.20, seed: 202,
  }),
  simulatePlayer({
    name: 'Competitive Master (10% Easy, 40% Med, 50% Hard | streak ~8)',
    easyPct: 0.10, medPct: 0.40, hardPct: 0.50,
    firstTryRate: 0.80, dailyRate: 0.50, contestRate: 0.25,
    failureRate: 0.10, seed: 303,
  }),
];

for (const p of profiles) {
  console.log(`Profile: ${p.name}`);
  console.log('Solves | Total XP   | Level | Rank');
  console.log('-------|------------|-------|--------');
  for (const r of p.results) {
    console.log(
      `${r.solves.toString().padStart(6)} | ` +
      `${r.xp.toLocaleString().padStart(10)} | ` +
      `${r.level.toString().padStart(5)} | ` +
      `${r.rank}`
    );
  }
  console.log('');
}
