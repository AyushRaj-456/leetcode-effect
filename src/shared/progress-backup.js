import { migrateState } from '../engine/engine.js';
import { levelFromXp, rankForLevel } from '../engine/xp.js';

function canonicalize(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  const sortedKeys = Object.keys(value).sort();
  const sortedObj = {};
  for (const k of sortedKeys) {
    if (k === 'checksum') continue;
    sortedObj[k] = canonicalize(value[k]);
  }
  return sortedObj;
}

/**
 * Computes a deterministic hash/checksum of any state or payload object.
 */
export async function computeChecksum(obj) {
  const canonicalJson = JSON.stringify(canonicalize(obj));

  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle?.digest) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(canonicalJson);
      const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // fallback if subtle digest fails
    }
  }

  // Pure deterministic 64-bit FNV-1a hash fallback in hex
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < canonicalJson.length; i++) {
    const code = canonicalJson.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ (code >> 8), 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

/**
 * Exports progress to a versioned, checksummed JSON string.
 */
export async function exportProgressFile(state) {
  const cleanState = migrateState(state);
  // strip temporary write sequence tracking
  delete cleanState._writeSeq;

  const payload = {
    version: 1,
    schemaVersion: cleanState.schemaVersion || 2,
    exportedAt: new Date().toISOString(),
    state: cleanState,
  };
  payload.checksum = await computeChecksum(payload);
  return JSON.stringify(payload, null, 2);
}

/**
 * Safely parses and validates an imported progress file.
 * Rejects corrupted files with a clear error and never modifies state.
 */
export async function importProgressFile(jsonString) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    throw new Error('Corrupted file: empty or invalid content.');
  }

  let data;
  try {
    data = JSON.parse(jsonString);
  } catch (err) {
    throw new Error(`Corrupted file: invalid JSON format (${err.message}).`, { cause: err });
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Corrupted file: root content must be an object.');
  }

  // If checksum exists, verify file integrity
  if (typeof data.checksum === 'string') {
    const expected = await computeChecksum(data);
    if (data.checksum !== expected) {
      throw new Error('Corrupted file: checksum mismatch. The progress file has been altered, truncated, or damaged.');
    }
  }

  // Extract raw state
  const rawState = data.state || data;
  if (!rawState || typeof rawState !== 'object' || typeof rawState.xp !== 'number' || typeof rawState.counters !== 'object') {
    throw new Error('Not a valid LeetCode Effects progress file: missing required progression metrics.');
  }

  // Migrate state cleanly to current schema version
  const migrated = migrateState(rawState);
  return migrated;
}

/**
 * Pure state merger: reconciles state across multiple tabs or synchronization.
 * Solves write races without data or XP loss.
 */
export function mergeStates(current, incoming) {
  if (!current) return structuredClone(incoming);
  if (!incoming) return structuredClone(current);

  const merged = structuredClone(current);

  // 1. Processed submission IDs: union
  const subIds = new Set([
    ...(Array.isArray(current.processedSubmissionIds) ? current.processedSubmissionIds : []),
    ...(Array.isArray(incoming.processedSubmissionIds) ? incoming.processedSubmissionIds : []),
  ]);
  merged.processedSubmissionIds = Array.from(subIds);

  // 2. Solved problems: union
  merged.solved = { ...(current.solved || {}) };
  for (const [slug, info] of Object.entries(incoming.solved || {})) {
    if (!merged.solved[slug]) {
      merged.solved[slug] = info;
    } else {
      merged.solved[slug] = {
        at: Math.min(merged.solved[slug].at || Infinity, info.at || Infinity),
        attempts: Math.max(merged.solved[slug].attempts || 1, info.attempts || 1),
        difficulty: merged.solved[slug].difficulty || info.difficulty || 'Medium',
      };
    }
  }

  // 3. Attempts map
  merged.attempts = { ...(current.attempts || {}) };
  for (const [slug, count] of Object.entries(incoming.attempts || {})) {
    merged.attempts[slug] = Math.max(merged.attempts[slug] || 0, count || 0);
  }

  // 4. XP and Level
  const incomingBaseXp = incoming._baseXp != null ? incoming._baseXp : Math.min(current.xp, incoming.xp);
  const xpDelta = Math.max(0, (incoming.xp || 0) - incomingBaseXp);
  merged.xp = Math.max((current.xp || 0) + xpDelta, incoming.xp || 0);
  merged.level = levelFromXp(merged.xp).level;
  merged.rankId = rankForLevel(merged.level).id;

  // 5. Streaks
  merged.bestStreak = Math.max(current.bestStreak || 0, incoming.bestStreak || 0, current.streak || 0, incoming.streak || 0);
  merged.streak = incoming.streak != null ? incoming.streak : current.streak;

  // 6. Counters
  merged.counters = {
    totalSolved: Object.keys(merged.solved).length,
    totalFailures: Math.max(current.counters?.totalFailures || 0, incoming.counters?.totalFailures || 0),
    failuresInRow: incoming.counters?.failuresInRow != null ? incoming.counters.failuresInRow : (current.counters?.failuresInRow || 0),
    byDifficulty: { Easy: 0, Medium: 0, Hard: 0 },
  };
  for (const s of Object.values(merged.solved)) {
    const diff = s.difficulty || 'Medium';
    if (merged.counters.byDifficulty[diff] != null) {
      merged.counters.byDifficulty[diff]++;
    }
  }

  // 7. Achievements: union
  const achs = new Set([
    ...(Array.isArray(current.achievements) ? current.achievements : []),
    ...(Array.isArray(incoming.achievements) ? incoming.achievements : []),
  ]);
  merged.achievements = Array.from(achs);

  // 8. Unlocks: union
  merged.unlocked = {
    themes: Array.from(new Set([
      ...(current.unlocked?.themes || []),
      ...(incoming.unlocked?.themes || []),
    ])),
    sounds: Array.from(new Set([
      ...(current.unlocked?.sounds || []),
      ...(incoming.unlocked?.sounds || []),
    ])),
  };

  merged.lastMercyLine = incoming.lastMercyLine || current.lastMercyLine || null;

  return merged;
}

/**
 * Creates a compact cloud mirror object for chrome.storage.sync (under 100 KB total and 8 KB item limits).
 */
export function createCompactSyncState(state) {
  return {
    schemaVersion: 2,
    xp: state.xp || 0,
    level: state.level || 1,
    streak: state.streak || 0,
    bestStreak: state.bestStreak || 0,
    solvedSlugs: Object.keys(state.solved || {}).sort(),
    updatedAt: Date.now(),
  };
}

/**
 * Merges a compact sync state into local state with conflict resolution: "keep higher XP".
 */
export function mergeCompactSyncState(localState, syncCompact) {
  if (!syncCompact || typeof syncCompact !== 'object') return localState;
  const merged = structuredClone(localState);

  // Conflict resolution rule: "keep higher XP"
  if ((syncCompact.xp || 0) > (merged.xp || 0)) {
    merged.xp = syncCompact.xp;
    merged.level = syncCompact.level || levelFromXp(merged.xp).level;
    merged.rankId = rankForLevel(merged.level).id;
    merged.streak = Math.max(merged.streak || 0, syncCompact.streak || 0);
    merged.bestStreak = Math.max(merged.bestStreak || 0, syncCompact.bestStreak || 0);

    if (Array.isArray(syncCompact.solvedSlugs)) {
      merged.solved = merged.solved || {};
      for (const slug of syncCompact.solvedSlugs) {
        if (!merged.solved[slug]) {
          merged.solved[slug] = {
            at: syncCompact.updatedAt || Date.now(),
            attempts: 1,
            difficulty: 'Medium',
          };
        }
      }
      merged.counters.totalSolved = Object.keys(merged.solved).length;
    }
  }

  return merged;
}
