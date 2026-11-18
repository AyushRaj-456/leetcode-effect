/**
 * In-memory session counters.
 * Lives only in current page session, never written to storage, never shown in UI.
 */
export function createSessionTracker() {
  const attempts = new Map();
  let failuresInARow = 0;

  return {
    recordSubmission(slug, verdict) {
      const s = slug || 'unknown';
      const count = (attempts.get(s) || 0) + 1;
      attempts.set(s, count);

      if (verdict === 'accepted') {
        failuresInARow = 0;
      } else {
        failuresInARow += 1;
      }

      return {
        attempt: count,
        failuresInARow,
        isMercy: verdict !== 'accepted' && failuresInARow >= 5,
      };
    },
    getAttemptCount(slug) {
      return attempts.get(slug || 'unknown') || 0;
    },
    getFailuresInARow() {
      return failuresInARow;
    },
    reset() {
      attempts.clear();
      failuresInARow = 0;
    },
  };
}

export const sessionTracker = createSessionTracker();
