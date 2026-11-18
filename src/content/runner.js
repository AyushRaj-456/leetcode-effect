import { getActiveSelection } from '../shared/selection.js';
import { play } from './renderer.js';
import { playSound, playVoiceLine } from './audio.js';
import { pickVoiceLine } from '../voice/selector.js';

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
  side = 'accepted',
  verdict = null,
  view = null,
  settings = {},
  themes = [],
  personas = [],
  effects = [],
  lastVoiceKey = null,
  player = play,
  path = 'real submission',
}) {
  const isWin = side === 'accepted';
  const resolvedVerdict = verdict || (isWin ? 'accepted' : 'wrong_answer');
  const resolvedView = view || (isWin ? SAMPLE_WIN_VIEW : SAMPLE_LOSS_VIEW);

  const selection = getActiveSelection(settings, themes, personas);
  const activeTheme = isWin ? selection.winTheme : selection.lossTheme;
  if (!activeTheme) return null;

  const sideConfig = activeTheme[side] || activeTheme.accepted;
  const soundConfig = selection.getSoundForVerdict(resolvedVerdict, side);

  const voiceOn = !settings.muted && settings.voiceEnabled && settings.voiceLayering !== 'sfx-only';
  if (!settings.muted && (settings.voiceLayering !== 'voice-only' || !settings.voiceEnabled)) {
    playSound(soundConfig, settings);
  }

  let voicePromise = null;
  let newVoiceKey = lastVoiceKey;

  if (voiceOn && selection.voices.length > 0) {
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
            await playVoiceLine(pick, settings, { path, side });
          } finally {
            resolve();
          }
        }, delay);
      });
    }
  }

  if (typeof player === 'function') {
    await player(resolvedVerdict, sideConfig, resolvedView, {
      settings,
      effects,
      holdUntil: voicePromise,
      theme: activeTheme,
    });
  }

  return { lastVoiceKey: newVoiceKey, selection, theme: activeTheme, view: resolvedView, voicePromise };
}
