import { startDetector } from './detector.js';
import { getSettings, saveLastWin, DEFAULT_SETTINGS } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { loadPersonas } from '../voice/loader.js';
import { showShareToast, dismissShareToast } from './share-toast.js';
import { sessionTracker } from './session.js';
import { playVerdictEffects } from './runner.js';
import { resolveOutcome } from './verdict.js';
import { recordPipelineStage } from '../shared/pipeline-logger.js';

// S0: Content script loaded
recordPipelineStage('S0', 'reached', { details: 'Content script initialized on page' });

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
  // S7: Settings check
  let settings = DEFAULT_SETTINGS;
  try {
    settings = (await getSettings()) || DEFAULT_SETTINGS;
  } catch (e) {
    console.debug('[LeetCode Effects] Error fetching settings; using defaults', e);
  }

  const effectsOn = settings.effectsOn !== false && settings.enabled !== false;
  if (!effectsOn) {
    recordPipelineStage('S7', 'dropped', {
      reason: 'Effects on toggle is turned off in settings',
      submissionId: event.submissionId,
    });
    return;
  }

  recordPipelineStage('S7', 'reached', {
    details: { effectsOn: true, soundMuted: Boolean(settings.soundMuted), voiceMuted: Boolean(settings.voiceMuted) },
    submissionId: event.submissionId,
  });

  // S8: Outcome resolution
  const outcome = resolveOutcome(event.verdict);
  if (!outcome.play || !outcome.side) {
    recordPipelineStage('S8', 'dropped', {
      reason: 'outcome.play is false or missing side',
      submissionId: event.submissionId,
    });
    console.debug('[LeetCode Effects] Ignored unknown or unconfirmed verdict event:', event);
    return;
  }

  recordPipelineStage('S8', 'reached', {
    details: { side: outcome.side, verdict: event.verdict },
    submissionId: event.submissionId,
  });

  // Dismiss any existing share toast if this is not an accepted result
  if (!outcome.allowSharePrompt) {
    dismissShareToast();
  }

  const side = outcome.side;
  const sessionInfo = sessionTracker.recordSubmission(event.slug, event.verdict);

  const effects = [];
  if (sessionInfo.isMercy) {
    effects.push({ type: 'mercy' });
  }

  // S9: Theme and voice loaders (resilient against network or file load failures)
  let themes = [];
  try {
    themes = await loadAllThemes(settings);
  } catch (e) {
    console.debug('[LeetCode Effects] Theme loader fallback error', e);
  }

  let personas = [];
  try {
    personas = await loadPersonas(settings);
  } catch (e) {
    console.debug('[LeetCode Effects] Persona loader fallback error', e);
  }

  recordPipelineStage('S9', 'reached', {
    details: { themesCount: themes.length, personasCount: personas.length },
    submissionId: event.submissionId,
  });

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
    path: event.source || 'real submission',
  });

  if (!playRes) return;
  lastVoiceKey = playRes.lastVoiceKey;

  if (outcome.allowSharePrompt && side === 'accepted') {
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

    showShareToast(playRes.theme, view, settings, event.submissionId);
  } else {
    dismissShareToast();
  }
}

if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === 'ping') {
      sendResponse({ status: 'ok', active: true });
    }
  });
}

startDetector((event) =>
  handle(event).catch((e) => {
    console.debug('[LeetCode Effects] Error handling event:', e);
    recordPipelineStage('S8', 'dropped', {
      reason: `Unhandled event error: ${e?.message || e}`,
      submissionId: event?.submissionId,
    });
  }),
);
