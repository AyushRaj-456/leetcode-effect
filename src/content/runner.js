import { getActiveSelection } from '../shared/selection.js';
import { play } from './renderer.js';
import { playSound, playVoiceLine } from './audio.js';
import { pickVoiceLine } from '../voice/selector.js';
import { resolveOutcome } from './verdict.js';
import { recordPipelineStage } from '../shared/pipeline-logger.js';

export const SAMPLE_WIN_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Medium',
  verdict: 'accepted',
  verdictLabel: 'Accepted',
  runtime: '2 ms',
  runtimePercentile: 98.7,
  memoryPercentile: 85.2,
  attempt: 1,
  failuresInARow: 0,
};

export const SAMPLE_LOSS_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Medium',
  verdict: 'wrong_answer',
  verdictLabel: 'Wrong Answer',
  runtime: '—',
  runtimePercentile: null,
  memoryPercentile: null,
  attempt: 1,
  failuresInARow: 1,
};

/**
 * Unified execution engine for verdict animation, sound effect, and voice line.
 * Consumed by:
 * 1. Live submission handler (src/content/index.js)
 * 2. Options page "Play" button (src/options/options.js)
 * 3. Options page "Preview" menu (src/options/options.js)
 * 4. Toolbar popup "Preview" buttons (src/popup/popup.js)
 */
export async function playVerdictEffects({
  verdict = null,
  side: callerSide = null,
  view = null,
  settings = {},
  themes = [],
  personas = [],
  effects = [],
  lastVoiceKey = null,
  player = play,
  path = 'real submission',
}) {
  const resolvedVerdict = verdict || (callerSide === 'accepted' ? 'accepted' : (callerSide === 'rejected' ? 'wrong_answer' : null));
  if (!resolvedVerdict) {
    throw new Error('[LeetCode Effects] playVerdictEffects requires an explicit verdict parameter');
  }

  const outcome = resolveOutcome(resolvedVerdict);
  if (!outcome.play || !outcome.side) {
    console.debug('[LeetCode Effects] playVerdictEffects skipped: unknown or invalid verdict', resolvedVerdict);
    return null;
  }

  // Master switch: Effects on
  const effectsOn = settings.effectsOn !== false && settings.enabled !== false;
  if (!effectsOn) return null;

  const side = outcome.side;
  const isWin = side === 'accepted';
  const resolvedView = view || (isWin ? SAMPLE_WIN_VIEW : { ...SAMPLE_LOSS_VIEW, verdict: resolvedVerdict, verdictLabel: outcome.verdictLabel });

  const selection = getActiveSelection(settings, themes, personas);
  const activeTheme = isWin ? selection.winTheme : selection.lossTheme;
  if (!activeTheme) return null;

  const sideConfig = activeTheme[side] || activeTheme.accepted;
  const soundConfig = selection.getSoundForVerdict(resolvedVerdict, side);

  // Mutes always win over voiceLayering
  const soundMuted = selection.soundMuted;
  const voiceMuted = selection.voiceMuted;

  const soundAllowed = !soundMuted && settings.voiceLayering !== 'voice-only';
  const voiceAllowed = !voiceMuted && settings.voiceLayering !== 'sfx-only';

  // S10: Polarity guard verification
  recordPipelineStage('S10', 'reached', {
    details: { side, soundPolarity: outcome.soundPolarity, voicePolarity: outcome.voicePolarity },
    submissionId: resolvedView?.submissionId,
  });

  if (soundAllowed && soundConfig) {
    playSound(soundConfig, settings, { side, explicit: path !== 'real submission' });
  }

  let voicePromise = null;
  let newVoiceKey = lastVoiceKey;

  if (voiceAllowed && selection.voices.length > 0) {
    const effectiveVoiceIds = selection.voices.map((p) => p.id);
    const pick = pickVoiceLine({
      personas,
      selectedIds: effectiveVoiceIds,
      mode: effectiveVoiceIds.length > 1 ? 'random' : 'fixed',
      side,
      view: resolvedView,
      effects,
      overrides: selection.validOverrides || settings.voiceOverrides,
      lastKey: lastVoiceKey,
    });

    if (pick) {
      newVoiceKey = pick.key;
      const delay = settings.voiceLayering === 'both' ? 350 : 0;
      voicePromise = new Promise((resolve) => {
        setTimeout(async () => {
          try {
            await playVoiceLine(pick, settings, {
              path,
              side,
              category: pick.category,
              explicitPreview: path !== 'real submission',
            });
          } finally {
            resolve();
          }
        }, delay);
      });
    }
  }

  // S12: Audio and voice played
  recordPipelineStage('S12', 'reached', {
    details: { soundAllowed, voiceAllowed, soundSource: soundConfig?.sources?.[0] },
    submissionId: resolvedView?.submissionId,
  });

  if (typeof player === 'function') {
    // S11: Renderer overlay attached
    recordPipelineStage('S11', 'reached', {
      details: { themeId: activeTheme.id, side },
      submissionId: resolvedView?.submissionId,
    });
    await player(resolvedVerdict, sideConfig, resolvedView, {
      settings,
      effects,
      holdUntil: voicePromise,
      theme: activeTheme,
    });
  }

  return { lastVoiceKey: newVoiceKey, selection, theme: activeTheme, view: resolvedView, voicePromise, outcome };
}
