import { startDetector } from './detector.js';
import { applyEvent } from '../engine/engine.js';
import { getSettings, getState, saveState, onStorageChanged, saveLastWin } from '../shared/storage.js';
import { loadAllThemes, pickTheme } from '../themes/loader.js';
import { play } from './renderer.js';
import { playSound, playVoiceLine } from './audio.js';
import { loadPersonas } from '../voice/loader.js';
import { pickVoiceLine } from '../voice/selector.js';
import { initHud, updateHud, removeHud } from './hud.js';
import { showShareToast } from './share-toast.js';

let lastVoiceKey = null;
const prettify = (slug) =>
  slug
    ? String(slug)
        .split('-')
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ')
    : 'Unknown Problem';

// Initialize HUD if enabled
(async () => {
  try {
    const [settings, state] = await Promise.all([getSettings(), getState()]);
    if (settings.showHud) {
      initHud(settings, state);
    }
  } catch (err) {
    console.debug('[LeetCode Effects] Error initializing HUD:', err);
  }
})();

onStorageChanged(async () => {
  try {
    const [settings, state] = await Promise.all([getSettings(), getState()]);
    if (settings.showHud) {
      initHud(settings, state);
    } else {
      removeHud();
    }
  } catch (err) {
    console.debug('[LeetCode Effects] Error syncing HUD on storage change:', err);
  }
});

async function handle(event) {
  const settings = await getSettings();
  if (!settings.enabled) return;

  const result = applyEvent(await getState(), event);
  if (result.duplicate) return;
  await saveState(result.state);
  updateHud(result.state);

  const side = event.verdict === 'accepted' ? 'accepted' : 'rejected';
  const theme = pickTheme(await loadAllThemes(settings, result.state), settings, side, event.verdict);
  if (!theme) return;

  const view = {
    ...event,
    problem: prettify(event.slug),
    streak: result.state.streak,
    level: result.state.level,
    attempt: result.state.attempts[event.slug],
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
      streak: result.state.streak,
      level: result.state.level,
      themeId: theme.id,
      timestamp: event.timestamp || Date.now(),
    }).catch(() => {});
  }

  const voiceOn = settings.voiceEnabled && settings.voiceLayering !== 'sfx-only';
  if (settings.voiceLayering !== 'voice-only' || !settings.voiceEnabled) playSound(soundConfig, settings);
  if (voiceOn) {
    const personas = await loadPersonas(settings);
    const pick = pickVoiceLine({
      personas,
      selectedIds: settings.voiceIds,
      mode: settings.voiceMode,
      side,
      view,
      effects: result.effects,
      overrides: settings.voiceOverrides,
      lastKey: lastVoiceKey,
    });
    if (pick) {
      lastVoiceKey = pick.key;
      setTimeout(() => playVoiceLine(pick, settings), settings.voiceLayering === 'both' ? 350 : 0);
    }
  }
  await play(side, theme[side], view, { settings, effects: result.effects });
  if (side === 'accepted') {
    showShareToast(theme, view, settings);
  }
}

startDetector((event) => handle(event).catch((e) => console.debug('[LeetCode Effects] Error handling event:', e)));
