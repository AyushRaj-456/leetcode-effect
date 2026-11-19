/**
 * Decides WHICH persona speaks and WHICH line, from what just happened.
 * Pure and testable: pass `rng` to make it deterministic.
 */

/** Ordered categories, most specific first. The first category the persona has lines for wins. */
export function categoriesFor(side, view = {}, effects = []) {
  if (side !== 'accepted' && side !== 'rejected') return [];
  const has = (t) => effects.find((e) => e.type === t);
  const out = [];
  if (side === 'accepted') {
    if (view.attempt === 1) out.push('accepted_first_try');
    if (view.difficulty === 'Hard') out.push('accepted_hard');
    out.push('accepted');
  } else if (side === 'rejected') {
    if (has('mercy') || (typeof view.failuresInARow === 'number' && view.failuresInARow >= 5)) {
      out.push('mercy');
    }
    if (view.verdict) out.push(`rejected_${view.verdict}`);
    out.push('rejected');
  }
  return out;
}

const shuffle = (arr, rng) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * @param personas    all loaded personas
 * @param selectedIds ids the user ticked
 * @param mode        'random' (any ticked persona) | 'fixed' (first ticked persona only)
 * @param side        'accepted' | 'rejected'
 * @param view        verdict context (verdict, attempt, difficulty, etc.)
 * @param effects     game engine effects list
 * @param overrides   optional per-verdict or per-side map: { accepted: id, rejected: id, [verdict]: id }
 * @param lastKey     key of the previous line, never repeated back to back
 * @param rng         custom random function
 * @returns { persona, category, line, key } | null
 */
export function pickVoiceLine({
  personas = [],
  selectedIds = [],
  mode = 'random',
  side,
  view = {},
  effects = [],
  overrides = {},
  lastKey = null,
  rng = Math.random,
} = {}) {
  // Check for specific verdict override or side override
  const overrideId = (view?.verdict && overrides?.[view.verdict]) || (side && overrides?.[side]);
  let pool = [];

  if (overrideId) {
    const target = personas.find((p) => p.id === overrideId);
    if (target) {
      pool = [target];
    }
  }

  if (!pool.length) {
    pool = selectedIds.map((id) => personas.find((p) => p.id === id)).filter(Boolean);
  }
  if (!pool.length) return null;

  // Pick exactly ONE persona from the pool
  const chosenPersona = mode === 'fixed' || overrideId ? pool[0] : shuffle(pool, rng)[0];
  if (!chosenPersona) return null;

  const cats = categoriesFor(side, view, effects);

  // Category fallback stays strictly within the SAME chosen persona
  for (const cat of cats) {
    const lines = chosenPersona.lines?.[cat];
    if (!lines?.length) continue;
    const indexed = lines.map((line, i) => ({ line, key: `${chosenPersona.id}:${cat}:${i}` }));
    const fresh = indexed.filter((x) => x.key !== lastKey);
    const choices = fresh.length ? fresh : indexed;
    const pick = choices[Math.floor(rng() * choices.length)];
    return { persona: chosenPersona, category: cat, line: pick.line, key: pick.key };
  }

  // If the chosen persona has no lines for any category for this verdict/side, stay silent.
  // Never borrow lines from another persona.
  return null;
}
