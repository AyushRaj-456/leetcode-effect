// Declarative achievements. Add new ones here without touching engine.js.
// Conditions are evaluated only when a NEW problem is solved (accepted, first time).
// Supported condition keys:
//   difficulty, attempt, attemptAtLeast, streakAtLeast, totalSolvedAtLeast,
//   solvedByDifficultyAtLeast {Easy,Medium,Hard}, failuresBeforeAtLeast,
//   runtimePercentileAtLeast, hourFrom/hourTo (local hour, wraps midnight),
//   isDaily, isContest, solvedAllDifficulties
// Reward: { xp?: number, unlock?: { themes?: string[], sounds?: string[] } }
export const ACHIEVEMENTS = [
  // Progression & Milestones
  { id: 'first_blood', name: 'FIRST BLOOD', condition: { totalSolvedAtLeast: 1 }, reward: { xp: 25 } },
  { id: 'solved_10', name: '10 DOWN', condition: { totalSolvedAtLeast: 10 }, reward: { xp: 50 } },
  { id: 'solved_50', name: '50 DOWN', condition: { totalSolvedAtLeast: 50 }, reward: { xp: 150 } },
  { id: 'solved_100', name: 'CENTURION', condition: { totalSolvedAtLeast: 100 }, reward: { xp: 400 } },

  // Difficulty & Mastery
  { id: 'first_hard', name: 'BOSS SLAYER', condition: { solvedByDifficultyAtLeast: { Hard: 1 } }, reward: { xp: 100 } },
  { id: 'hards_5', name: 'HARDCORE', condition: { solvedByDifficultyAtLeast: { Hard: 5 } }, reward: { xp: 180 } },
  { id: 'hards_10', name: 'TITAN CRUSHER', condition: { solvedByDifficultyAtLeast: { Hard: 10 } }, reward: { xp: 350 } },
  { id: 'mediums_10', name: 'RISING FORCE', condition: { solvedByDifficultyAtLeast: { Medium: 10 } }, reward: { xp: 75 } },
  { id: 'mediums_25', name: 'MID-GAME MASTER', condition: { solvedByDifficultyAtLeast: { Medium: 25 } }, reward: { xp: 175 } },
  { id: 'easies_25', name: 'WARM UP', condition: { solvedByDifficultyAtLeast: { Easy: 25 } }, reward: { xp: 60 } },
  { id: 'all_difficulties', name: 'TRIFECTA', condition: { solvedAllDifficulties: true }, reward: { xp: 80 } },

  // Precision & First Try
  { id: 'one_shot_hard', name: 'ONE SHOT', condition: { difficulty: 'Hard', attempt: 1 }, reward: { xp: 200, unlock: { themes: ['boss-fight'] } } },
  { id: 'one_shot_medium', name: 'SHARPSHOOTER', condition: { difficulty: 'Medium', attempt: 1 }, reward: { xp: 70 } },
  { id: 'speed_demon', name: 'SPEED DEMON', condition: { runtimePercentileAtLeast: 99 }, reward: { xp: 80 } },
  { id: 'perfect_runtime', name: 'PERFECTIONIST', condition: { runtimePercentileAtLeast: 100 }, reward: { xp: 120 } },

  // Streaks & Combos
  { id: 'streak_3', name: 'TRIPLE THREAT', condition: { streakAtLeast: 3 }, reward: { xp: 30 } },
  { id: 'combo_5', name: 'ON FIRE', condition: { streakAtLeast: 5 }, reward: { xp: 50 } },
  { id: 'combo_10', name: 'UNTOUCHABLE', condition: { streakAtLeast: 10 }, reward: { xp: 120 } },
  { id: 'combo_20', name: 'LIVING LEGEND', condition: { streakAtLeast: 20 }, reward: { xp: 300 } },

  // Comebacks & Grit
  { id: 'comeback', name: 'COMEBACK', condition: { failuresBeforeAtLeast: 5 }, reward: { xp: 60 } },
  { id: 'comeback_10', name: 'NEVER SAY DIE', condition: { failuresBeforeAtLeast: 10 }, reward: { xp: 150 } },

  // Time & Event Modes
  { id: 'night_owl', name: 'NIGHT OWL', condition: { hourFrom: 2, hourTo: 5 }, reward: { xp: 30 } },
  { id: 'midnight_solver', name: 'MIDNIGHT HACKER', condition: { hourFrom: 0, hourTo: 1 }, reward: { xp: 40 } },
  { id: 'early_bird', name: 'DAWN PATROL', condition: { hourFrom: 5, hourTo: 7 }, reward: { xp: 40 } },
  { id: 'daily_challenge', name: 'DAILY DEVOTION', condition: { isDaily: true }, reward: { xp: 50 } },
  { id: 'contest_warrior', name: 'ARENA WARRIOR', condition: { isContest: true }, reward: { xp: 75 } },
];

export function matches(cond, ctx) {
  const { event, attempt, streak, totalSolved, byDifficulty, failuresBefore } = ctx;
  if (cond.difficulty && cond.difficulty !== event.difficulty) return false;
  if (cond.attempt != null && cond.attempt !== attempt) return false;
  if (cond.attemptAtLeast != null && attempt < cond.attemptAtLeast) return false;
  if (cond.streakAtLeast != null && streak < cond.streakAtLeast) return false;
  if (cond.totalSolvedAtLeast != null && totalSolved < cond.totalSolvedAtLeast) return false;
  if (cond.failuresBeforeAtLeast != null && failuresBefore < cond.failuresBeforeAtLeast) return false;
  if (cond.runtimePercentileAtLeast != null && !(event.runtimePercentile >= cond.runtimePercentileAtLeast)) return false;
  if (cond.isDaily != null && Boolean(event.isDaily) !== Boolean(cond.isDaily)) return false;
  if (cond.isContest != null && Boolean(event.isContest) !== Boolean(cond.isContest)) return false;
  if (cond.solvedAllDifficulties) {
    if (!byDifficulty || (byDifficulty.Easy || 0) < 1 || (byDifficulty.Medium || 0) < 1 || (byDifficulty.Hard || 0) < 1) {
      return false;
    }
  }
  if (cond.solvedByDifficultyAtLeast) {
    for (const [d, n] of Object.entries(cond.solvedByDifficultyAtLeast)) {
      if ((byDifficulty[d] || 0) < n) return false;
    }
  }
  if (cond.hourFrom != null && cond.hourTo != null) {
    const h = new Date(event.timestamp).getHours();
    const inRange = cond.hourFrom <= cond.hourTo ? h >= cond.hourFrom && h < cond.hourTo : h >= cond.hourFrom || h < cond.hourTo;
    if (!inRange) return false;
  }
  return true;
}
