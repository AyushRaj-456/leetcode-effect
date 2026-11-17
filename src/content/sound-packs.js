/**
 * Sound packs define cohesive sound effects for accepted and rejected verdicts.
 */
export const SOUND_PACKS = [
  {
    id: 'anime',
    name: 'Anime Action',
    description: 'High-energy katana slashes, dramatic hits, and victory rises.',
    accepted: [
      'builtin:katana-slash',
      'builtin:victory-rise',
      'builtin:magic-sparkle',
      'builtin:level-up',
    ],
    rejected: [
      'builtin:defeat-down',
      'builtin:ko-hit',
      'builtin:dramatic-sting',
    ],
  },
  {
    id: 'arcade',
    name: 'Arcade 8-Bit',
    description: 'Nostalgic retro coins, jumps, and chiptune melodies.',
    accepted: [
      'builtin:coin-cascade',
      'builtin:pixel-jump',
      'builtin:victory-rise',
      'builtin:power-up',
    ],
    rejected: [
      'builtin:retro-game-over',
      'builtin:defeat-buzz',
      'builtin:defeat-down',
    ],
  },
  {
    id: 'scifi',
    name: 'Sci-Fi Cyber',
    description: 'Futuristic lasers, sub-bass drops, and glitch bursts.',
    accepted: [
      'builtin:laser-blast',
      'builtin:level-up',
      'builtin:sub-drop',
      'builtin:power-up',
    ],
    rejected: [
      'builtin:glitch',
      'builtin:buzzer-deny',
      'builtin:cyber-glitch',
    ],
  },
  {
    id: 'dramatic',
    name: 'Dramatic Impact',
    description: 'Heavy boss knockouts, thunder rolls, and brass stings.',
    accepted: [
      'builtin:boss-ko',
      'builtin:fanfare',
      'builtin:zen-gong',
      'builtin:thunder',
    ],
    rejected: [
      'builtin:dramatic-sting',
      'builtin:heartbeat',
      'builtin:defeat-down',
    ],
  },
  {
    id: 'comedy',
    name: 'Cartoon Comedy',
    description: 'Playful airhorns, sad trombones, and record scratches.',
    accepted: [
      'builtin:airhorn-burst',
      'builtin:coin-cascade',
      'builtin:applause-burst',
    ],
    rejected: [
      'builtin:sad-trombone',
      'builtin:record-scratch',
      'builtin:buzzer-deny',
    ],
  },
  {
    id: 'zen',
    name: 'Zen Minimal',
    description: 'Gentle crystal chimes, temple gongs, and subtle whooshes.',
    accepted: [
      'builtin:victory-chime',
      'builtin:zen-gong',
      'builtin:combo-ping',
    ],
    rejected: [
      'builtin:defeat-down',
      'builtin:speed-whoosh',
    ],
  },
];

/**
 * Looks up a sound pack by id, falling back to the first pack.
 */
export function getSoundPack(id) {
  if (!id) return SOUND_PACKS[0];
  return SOUND_PACKS.find((p) => p.id === id) || SOUND_PACKS[0];
}

/**
 * Pure function: picks a source from an array of sources at random,
 * never repeating the last picked source back-to-back when more than one choice exists.
 *
 * @param {string[]} sources Array of source strings
 * @param {string|null} lastSource Previously played source string
 * @param {Function} [rng=Math.random] Random number generator
 * @returns {string|null}
 */
export function pickSoundSource(sources, lastSource = null, rng = Math.random) {
  if (!Array.isArray(sources) || sources.length === 0) return null;
  if (sources.length === 1) return sources[0];

  const getKey = (s) => (s && typeof s === 'object' ? s.src : s);
  const lastKey = getKey(lastSource);

  const pool = sources.filter((s) => getKey(s) !== lastKey);
  const choices = pool.length > 0 ? pool : sources;
  const index = Math.floor(rng() * choices.length);
  return choices[index];
}
