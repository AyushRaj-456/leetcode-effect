import { startDetector } from './detector.js';
import { getSettings, saveLastWin } from '../shared/storage.js';
import { loadAllThemes, pickTheme } from '../themes/loader.js';
import { play } from './renderer.js';
import { playSound, playVoiceLine } from './audio.js';
import { loadPersonas } from '../voice/loader.js';
import { pickVoiceLine } from '../voice/selector.js';
import { showShareToast } from './share-toast.js';
import { sessionTracker } from './session.js';

let lastVoiceKey = null;
const prettify = (slug) =>
  slug
    ? String(slug)
      .split('-')
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ')
    : 'Unknown Problem';

async function handle(event) {
  const settings = await getSettings();
  if (!settings.enabled) return;

  const side = event.verdict === 'accepted' ? 'accepted' : 'rejected';
  const sessionInfo = sessionTracker.recordSubmission(event.slug, event.verdict);

  const effects = [];
  if (sessionInfo.isMercy) {
    effects.push({ type: 'mercy' });
  }

  const themes = await loadAllThemes(settings);
  const theme = pickTheme(themes, settings, side, event.verdict);
  if (!theme) return;

  const view = {
    ...event,
    problem: prettify(event.slug),
    attempt: sessionInfo.attempt,
    failuresInARow: sessionInfo.failuresInARow,
  };

  const soundOverride = side !== 'accepted' && event.verdict && settings.verdictSounds?.[event.verdict];
  const soundConfig = soundOverride
    ? { sources: [soundOverride], volume: 1 }
    : theme[side].sound;

  if (side === 'accepted') {
    saveLastWin({
      problem: view.problem,
      slug: event.slug,
      difficulty: event.difficulty,
      runtime: event.runtime,
      runtimePercentile: event.runtimePercentile,
      memoryPercentile: event.memoryPercentile,
      themeId: theme.id,
      timestamp: event.timestamp || Date.now(),
    }).catch(() => {});
  }

  const voiceOn = settings.voiceEnabled && settings.voiceLayering !== 'sfx-only';
  if (settings.voiceLayering !== 'voice-only' || !settings.voiceEnabled) {
    playSound(soundConfig, settings);
  }

  let voicePromise = null;
  if (voiceOn) {
    const personas = await loadPersonas(settings);
    const pick = pickVoiceLine({
      personas,
      selectedIds: settings.voiceIds,
      mode: settings.voiceMode,
      side,
      view,
      effects,
      overrides: settings.voiceOverrides,
      lastKey: lastVoiceKey,
    });
    if (pick) {
      lastVoiceKey = pick.key;
      const delay = settings.voiceLayering === 'both' ? 350 : 0;
      voicePromise = new Promise((resolve) => {
        setTimeout(async () => {
          try {
            await playVoiceLine(pick, settings);
          } finally {
            resolve();
          }
        }, delay);
      });
    }
  }

  await play(side, theme[side], view, { settings, effects, holdUntil: voicePromise, theme });
  if (side === 'accepted') {
    showShareToast(theme, view, settings);
  }
}

startDetector((event) => handle(event).catch((e) => console.debug('[LeetCode Effects] Error handling event:', e)));
