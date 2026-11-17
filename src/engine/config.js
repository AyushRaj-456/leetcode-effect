// Tunable game rules. Pure data, no side effects.
export const DEFAULT_CONFIG = {
  xp: {
    base: { Easy: 10, Medium: 25, Hard: 60 },
    firstTry: 1.5,        // multiplier when accepted on attempt 1
    daily: 2,             // multiplier for the daily challenge
    contest: 1.5,         // multiplier during a contest
    streakStep: 0.05,     // +5% per streak step
    streakCap: 0.5,       // capped at +50%
    percentileBonusAt: 90,
    percentileBonus: 0.2, // +20% of base XP
  },
  // Combo labels. {n} is replaced with the streak count. Highest matching tier wins.
  comboTiers: [
    { at: 2, label: 'COMBO x{n}', tier: 'subtle', name: 'Subtle Surge' },
    { at: 5, label: 'UNSTOPPABLE', tier: 'fire', name: 'Fire Blast' },
    { at: 10, label: 'GODLIKE', tier: 'lightning', name: 'Lightning Fury' },
    { at: 20, label: 'LEGENDARY', tier: 'legendary', name: 'Legendary Cosmic' },
  ],
  mercyAfter: 5, // failed submissions in a row before the "mercy" line
  ranks: [
    { id: 'genin', name: 'Genin', minLevel: 1 },
    { id: 'chunin', name: 'Chunin', minLevel: 5 },
    { id: 'jonin', name: 'Jonin', minLevel: 10 },
    { id: 'anbu', name: 'ANBU', minLevel: 20 },
    { id: 'hokage', name: 'Hokage', minLevel: 30 },
  ],
  mercyLines: [
    'Even Goku lost first.',
    'Every bug is a lesson. Go again.',
    'The comeback starts now.',
    'Defeat is temporary. Giving up is permanent.',
    'Edge cases build character.',
    'You only truly fail when you close the tab.',
    'Pain is fuel. Compile your anger.',
    'A master has failed more times than a beginner has tried.',
    'Clear your mind. Read the constraints one more time.',
    'Dust yourself off. The next submission is the one.',
    'Even the best algorithms need optimization.',
    'Take a breath. Step away for sixty seconds, then conquer it.',
    'Off by one? You are one step from glory.',
    'Fall seven times, stand up eight.',
    'Your logic is sound. Trace the pointer once more.',
    'No problem on LeetCode was built to stay unsolved.',
    'The hardest battles forge the greatest champions.',
    'Refactor. Rethink. Reignite.',
    'Every red verdict brings you closer to green.',
    'Steel is tempered in fire. Try again.',
  ],
};
