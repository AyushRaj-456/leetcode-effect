import { startDetector } from './detector.js';
import { getSettings, saveLastWin } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { loadPersonas } from '../voice/loader.js';
import { showShareToast } from './share-toast.js';
import { sessionTracker } from './session.js';
import { playVerdictEffects } from './runner.js';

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
  if (settings.effectsOn === false || settings.enabled === false) return;

  const side = event.verdict === 'accepted' ? 'accepted' : 'rejected';
  const sessionInfo = sessionTracker.recordSubmission(event.slug, event.verdict);

  const effects = [];
  if (sessionInfo.isMercy) {
    effects.push({ type: 'mercy' });
  }

  const themes = await loadAllThemes(settings);
  const personas = await loadPersonas(settings);

  const view = {
    ...event,
    problem: prettify(event.slug),
    attempt: sessionInfo.attempt,
    failuresInARow: sessionInfo.failuresInARow,
  };

  const playRes = await playVerdictEffects({
    side,
    verdict: event.verdict,
    view,
    settings,
    themes,
    personas,
    effects,
    lastVoiceKey,
  });

  if (!playRes) return;
  lastVoiceKey = playRes.lastVoiceKey;

  if (side === 'accepted') {
    saveLastWin({
      problem: view.problem,
      slug: event.slug,
      difficulty: event.difficulty,
      runtime: event.runtime,
      runtimePercentile: event.runtimePercentile,
      memoryPercentile: event.memoryPercentile,
      themeId: playRes.theme?.id,
      timestamp: event.timestamp || Date.now(),
    }).catch(() => {});

    showShareToast(playRes.theme, view, settings);
  }
}

startDetector((event) => handle(event).catch((e) => console.debug('[LeetCode Effects] Error handling event:', e)));
