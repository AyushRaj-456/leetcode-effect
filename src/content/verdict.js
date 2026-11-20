/**
 * Pure verdict evaluation and outcome resolution engine.
 *
 * Golden Rule: When not 100% sure what the result is, returns 'unknown' so NOTHING plays.
 * A missing effect is acceptable; a wrong effect is NOT.
 */

import { VERDICTS } from '../shared/constants.js';

export const KNOWN_VERDICTS = [
  'accepted',
  'wrong_answer',
  'memory_limit',
  'output_limit',
  'time_limit',
  'runtime_error',
  'compile_error',
];

export const SOUND_POLARITY = {
  // Success sounds
  'victory-rise': 'success',
  'victory-chime': 'success',
  'fanfare': 'success',
  'power-up': 'success',
  'magic-sparkle': 'success',
  'applause-burst': 'success',
  'stadium-crowd-cheer': 'success',
  'fantasy-choir-chime': 'success',
  'level-up': 'success',
  'chiptune-arpeggio': 'success',
  'samurai-blade-ring': 'success',
  'boss-ko': 'success',
  'city-neon-sunset': 'success',
  'space-orbital-sunrise': 'success',
  'coin-cascade': 'success',
  'pixel-jump': 'success',
  'laser-blast': 'success',
  'katana-slash': 'success',
  'speed-whoosh': 'success',
  'combo-ping': 'success',
  'airhorn-burst': 'success',

  // Failure sounds
  'defeat-down': 'failure',
  'defeat-buzz': 'failure',
  'buzzer-deny': 'failure',
  'sad-trombone': 'failure',
  'record-scratch': 'failure',
  'retro-game-over': 'failure',
  'dramatic-sting': 'failure',
  'glitch': 'failure',
  'cyber-glitch': 'failure',
  'heartbeat': 'failure',
  'sub-drop': 'failure',

  // Neutral / Ambience sounds (allowed only if declared in theme for that side)
  'weather-thunder': 'neutral',
  'weather-rain': 'neutral',
  'weather-wind-howl': 'neutral',
  'weather-sandstorm': 'neutral',
  'weather-blizzard': 'neutral',
  'weather-tornado': 'neutral',
  'monsoon-thunder-shower': 'neutral',
  'space-rocket-rumble': 'neutral',
  'space-thruster': 'neutral',
  'space-lunar-silence': 'neutral',
  'space-hyperspace': 'neutral',
  'space-warp-hum': 'neutral',
  'city-wet-asphalt': 'neutral',
  'city-getaway-rev': 'neutral',
  'city-beachfront-cruise': 'neutral',
  'city-skyline-searchlight': 'neutral',
  'ambience-aurora': 'neutral',
  'ambience-ocean-waves': 'neutral',
  'ambience-mountain-breeze': 'neutral',
  'ambience-deep-sea': 'neutral',
  'impact-earthquake': 'neutral',
  'impact-volcano': 'neutral',
  'impact-meteor': 'neutral',
  'impact-tsunami': 'neutral',
  'haunted-creak-drone': 'neutral',
  'vinyl-warm-spin': 'neutral',
  'zen-gong': 'neutral',
  'zen-bell-wind': 'neutral',
  'cyber-synth-sweep': 'neutral',
  'hacker-data-burst': 'neutral',
  'ko-hit': 'neutral',
  'thunder': 'neutral',
};

export const VOICE_CATEGORY_POLARITY = {
  accepted: 'success',
  accepted_first_try: 'success',
  accepted_hard: 'success',

  rejected: 'failure',
  rejected_wrong_answer: 'failure',
  rejected_time_limit: 'failure',
  rejected_memory_limit: 'failure',
  rejected_output_limit: 'failure',
  rejected_runtime_error: 'failure',
  rejected_compile_error: 'failure',
  mercy: 'failure',
};

/**
 * Evaluates raw check payload strictly.
 * Returns a known verdict string, or 'unknown'.
 * Never defaults to wrong_answer or accepted.
 */
export function resolveStrictVerdict(d) {
  if (!d || typeof d !== 'object') {
    return 'unknown';
  }

  const statusCode = (d.status_code != null && String(d.status_code).trim() !== '') ? Number(d.status_code) : null;
  const statusMsg = typeof d.status_msg === 'string' ? d.status_msg.trim() : null;
  const statusMsgLower = statusMsg ? statusMsg.toLowerCase() : null;
  const hasCompileError = Boolean(
    (typeof d.compile_error === 'string' && d.compile_error.trim().length > 0) ||
    (typeof d.full_compile_error === 'string' && d.full_compile_error.trim().length > 0),
  );
  const hasRuntimeError = Boolean(
    typeof d.runtime_error === 'string' && d.runtime_error.trim().length > 0,
  );

  // 1. Check for conflicting signals (immediate unknown)
  if (statusCode === 10 && (hasCompileError || hasRuntimeError || (statusMsgLower && !statusMsgLower.startsWith('accepted')))) {
    console.debug('[LeetCode Effects] Strict verdict: Conflicting signals for status_code 10', d);
    return 'unknown';
  }
  if (statusMsgLower && statusMsgLower.startsWith('accepted') && statusCode != null && statusCode !== 10) {
    console.debug('[LeetCode Effects] Strict verdict: status_msg Accepted but status_code is not 10', d);
    return 'unknown';
  }

  // 2. Strict Accepted evaluation
  if (statusCode === 10 || (statusMsgLower && statusMsgLower.startsWith('accepted'))) {
    if (statusCode != null && statusCode !== 10) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('accepted')) return 'unknown';
    if (d.state && d.state !== 'SUCCESS') return 'unknown';
    if (hasCompileError || hasRuntimeError) return 'unknown';

    // If total_correct and total_testcases exist, evaluate only when both are positive numbers
    if (d.total_correct != null && d.total_testcases != null) {
      const correct = Number(d.total_correct);
      const total = Number(d.total_testcases);
      if (Number.isFinite(correct) && Number.isFinite(total) && total > 0 && correct > 0) {
        if (correct !== total) {
          console.debug('[LeetCode Effects] Strict verdict: Accepted testcase mismatch', correct, total);
          return 'unknown';
        }
      }
    }
    return 'accepted';
  }

  // 3. Strict Compile Error evaluation
  if (statusCode === 20 || (statusMsgLower && statusMsgLower.startsWith('compile error')) || hasCompileError) {
    if (statusCode != null && statusCode !== 20) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('compile error')) return 'unknown';
    return 'compile_error';
  }

  // 4. Strict Runtime Error evaluation
  if (statusCode === 15 || (statusMsgLower && statusMsgLower.startsWith('runtime error')) || hasRuntimeError) {
    if (statusCode != null && statusCode !== 15) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('runtime error')) return 'unknown';
    return 'runtime_error';
  }

  // 5. Strict Wrong Answer evaluation
  if (statusCode === 11 || (statusMsgLower && statusMsgLower.startsWith('wrong answer'))) {
    if (statusCode != null && statusCode !== 11) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('wrong answer')) return 'unknown';
    return 'wrong_answer';
  }

  // 6. Strict Memory Limit evaluation
  if (statusCode === 12 || (statusMsgLower && statusMsgLower.startsWith('memory limit'))) {
    if (statusCode != null && statusCode !== 12) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('memory limit')) return 'unknown';
    return 'memory_limit';
  }

  // 7. Strict Output Limit evaluation
  if (statusCode === 13 || (statusMsgLower && statusMsgLower.startsWith('output limit'))) {
    if (statusCode != null && statusCode !== 13) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('output limit')) return 'unknown';
    return 'output_limit';
  }

  // 8. Strict Time Limit evaluation
  if (statusCode === 14 || (statusMsgLower && statusMsgLower.startsWith('time limit'))) {
    if (statusCode != null && statusCode !== 14) return 'unknown';
    if (statusMsgLower != null && !statusMsgLower.startsWith('time limit')) return 'unknown';
    return 'time_limit';
  }

  // No matching known verdict and no default fallback
  console.debug('[LeetCode Effects] Strict verdict: Unrecognized payload', d);
  return 'unknown';
}

/**
 * Single source of truth for outcome decision.
 * ONLY place in the codebase that determines side, polarities, and share prompt eligibility.
 */
export function resolveOutcome(verdict) {
  if (!verdict || verdict === 'unknown' || !KNOWN_VERDICTS.includes(verdict)) {
    return {
      verdict: 'unknown',
      side: null,
      themeSide: null,
      soundPolarity: null,
      voicePolarity: null,
      allowSharePrompt: false,
      play: false,
      verdictLabel: 'UNKNOWN',
    };
  }

  const isWin = verdict === 'accepted';
  const side = isWin ? 'accepted' : 'rejected';
  const label = VERDICTS[verdict]?.label || verdict.toUpperCase();

  return {
    verdict,
    side,
    themeSide: side,
    soundPolarity: isWin ? 'success' : 'failure',
    voicePolarity: isWin ? 'success' : 'failure',
    allowSharePrompt: isWin,
    play: true,
    verdictLabel: label,
  };
}
