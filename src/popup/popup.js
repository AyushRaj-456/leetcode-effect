import { getSettings, saveSettings, onStorageChanged } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { play } from '../content/renderer.js';
import { playSound, playVoiceLine } from '../content/audio.js';
import { loadPersonas } from '../voice/loader.js';
import { pickVoiceLine } from '../voice/selector.js';

const $ = (id) => document.getElementById(id);

let settings = null;
let themes = [];
let personas = [];

const SAMPLE_WIN_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Easy',
  verdict: 'accepted',
  verdictLabel: 'Accepted',
  runtime: '2 ms',
  runtimePercentile: 98.4,
  memoryPercentile: 84.1,
  attempt: 1,
};

const SAMPLE_LOSS_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Easy',
  verdict: 'wrong_answer',
  verdictLabel: 'Wrong Answer',
  runtime: '—',
  runtimePercentile: null,
  memoryPercentile: null,
  attempt: 1,
};

async function refreshUI() {
  settings = await getSettings();
  themes = await loadAllThemes(settings);
  personas = await loadPersonas(settings);

  // Toggles
  if ($('enabled')) $('enabled').checked = settings.enabled !== false;
  if ($('muted')) $('muted').checked = !!settings.muted;

  // Active Theme Text
  const themeEl = $('popupActiveTheme');
  if (themeEl) {
    if (settings.themeMode === 'random') {
      themeEl.textContent = 'Surprise me';
    } else {
      const activeTheme = themes.find((t) => t.id === settings.acceptedThemeId) || themes[0];
      themeEl.textContent = activeTheme ? activeTheme.name : 'Standard';
    }
  }

  // Active Voice Text
  const voiceEl = $('popupActiveVoice');
  if (voiceEl) {
    if (!settings.voiceEnabled) {
      voiceEl.textContent = 'Off';
    } else if (settings.voiceIds && settings.voiceIds.length > 0) {
      if (settings.voiceIds.length === 1) {
        const p = personas.find((item) => item.id === settings.voiceIds[0]);
        voiceEl.textContent = p ? p.name : settings.voiceIds[0];
      } else {
        voiceEl.textContent = `Random (${settings.voiceIds.length} voices)`;
      }
    } else {
      voiceEl.textContent = 'None';
    }
  }
}

async function runPreview(side) {
  if (!settings) settings = await getSettings();
  if (themes.length === 0) themes = await loadAllThemes(settings);

  const isWin = side === 'accepted';
  const targetThemeId = isWin ? settings.acceptedThemeId : settings.rejectedThemeId;
  const activeTheme = themes.find((t) => t.id === targetThemeId) || themes[0];
  const sideConfig = isWin ? activeTheme?.accepted : activeTheme?.rejected;
  const view = isWin ? SAMPLE_WIN_VIEW : SAMPLE_LOSS_VIEW;

  if (sideConfig) {
    const voiceOn = !settings.muted && settings.voiceEnabled && settings.voiceLayering !== 'sfx-only';
    if (!settings.muted && (settings.voiceLayering !== 'voice-only' || !settings.voiceEnabled)) {
      playSound(sideConfig.sound, settings);
    }

    let voicePromise = null;
    if (voiceOn) {
      if (personas.length === 0) personas = await loadPersonas(settings);
      const pick = pickVoiceLine({
        personas,
        selectedIds: settings.voiceIds,
        mode: settings.voiceIds?.length > 1 ? 'random' : 'fixed',
        side: isWin ? 'accepted' : 'rejected',
        view,
        effects: [],
        overrides: settings.voiceOverrides,
      });
      if (pick) {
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

    await play(isWin ? 'accepted' : 'wrong_answer', sideConfig, view, {
      settings,
      effects: [],
      holdUntil: voicePromise,
    });
  }
}

(async () => {
  await refreshUI();

  $('enabled')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ enabled: e.target.checked });
  });

  $('muted')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ muted: e.target.checked });
  });

  $('btnPlayWin')?.addEventListener('click', () => {
    runPreview('accepted');
  });

  $('btnPlayLoss')?.addEventListener('click', () => {
    runPreview('rejected');
  });

  $('linkOpenSettings')?.addEventListener('click', () => {
    if (chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime?.getURL ? chrome.runtime.getURL('options.html') : 'options.html');
    }
  });

  onStorageChanged(() => {
    refreshUI();
  });
})();
