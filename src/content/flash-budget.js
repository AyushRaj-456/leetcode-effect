/**
 * FlashBudget helper: enforces photosensitivity safety.
 * Rules:
 * 1. Maximum of 3 flashes per 1000ms sliding window across the entire viewport.
 * 2. In Safe Mode or Reduced Motion, 0 flashes allowed (always returns false / 0 intensity).
 * 3. Enforces soft decay / brightness scaling.
 */

export class FlashBudget {
  /**
   * @param {Object} [options]
   * @param {number} [options.maxFlashesPerSecond=3]
   * @param {number} [options.windowMs=1000]
   * @param {boolean} [options.safeMode=false]
   * @param {boolean} [options.reducedMotion=false]
   */
  constructor({
    maxFlashesPerSecond = 3,
    windowMs = 1000,
    safeMode = false,
    reducedMotion = false,
  } = {}) {
    this.maxFlashes = Math.min(3, Math.max(0, maxFlashesPerSecond));
    this.windowMs = windowMs;
    this.safeMode = Boolean(safeMode);
    this.reducedMotion = Boolean(reducedMotion);
    this.flashTimestamps = [];
  }

  /**
   * Returns true if flashes are completely forbidden (safe mode or reduced motion).
   */
  get isForbidden() {
    return this.safeMode || this.reducedMotion;
  }

  /**
   * Checks whether a flash can be triggered at timestamp `nowMs`.
   * Prunes expired timestamps from the sliding window.
   *
   * @param {number} [nowMs=performance.now()]
   * @returns {boolean}
   */
  canFlash(nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
    if (this.isForbidden) return false;
    this._prune(nowMs);
    return this.flashTimestamps.length < this.maxFlashes;
  }

  /**
   * Attempts to record a flash at `nowMs`.
   * If budget is available, records timestamp and returns true.
   * If budget is exhausted or flashes forbidden, returns false.
   *
   * @param {number} [nowMs=performance.now()]
   * @returns {boolean}
   */
  requestFlash(nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
    if (!this.canFlash(nowMs)) {
      return false;
    }
    this.flashTimestamps.push(nowMs);
    return true;
  }

  /**
   * Returns a safe flash brightness / opacity multiplier (between 0 and 0.5 max, never 1.0 harsh white).
   * In safe mode or reduced motion, returns 0.
   *
   * @param {number} requestedOpacity
   * @returns {number}
   */
  getSafeIntensity(requestedOpacity = 0.4) {
    if (this.isForbidden) return 0;
    // Cap peak brightness at 0.5 to prevent harsh fullscreen blinding whiteouts
    return Math.max(0, Math.min(0.5, requestedOpacity));
  }

  /**
   * Resets the budget tracker.
   */
  reset() {
    this.flashTimestamps = [];
  }

  _prune(nowMs) {
    const cutoff = nowMs - this.windowMs;
    while (this.flashTimestamps.length > 0 && this.flashTimestamps[0] <= cutoff) {
      this.flashTimestamps.shift();
    }
  }
}
