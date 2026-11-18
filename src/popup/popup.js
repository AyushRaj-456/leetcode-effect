import { getSettings, saveSettings, onStorageChanged } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { loadPersonas } from '../voice/loader.js';
import { getActiveSelection } from '../shared/selection.js';
import { playVerdictEffects } from '../content/runner.js';

const $ = (id) => document.getElementById(id);

let settings = null;
let themes = [];
let personas = [];

async function refreshUI() {
  settings = await getSettings();
  themes = await loadAllThemes(settings);
  personas = await loadPersonas(settings);

  const selection = getActiveSelection(settings, themes, personas);

  // Toggles
  if ($('enabled')) $('enabled').checked = settings.enabled !== false;
  if ($('muted')) $('muted').checked = !!settings.muted;

  // Active Theme Text
  const themeEl = $('popupActiveTheme');
  if (themeEl) {
    themeEl.textContent = selection.themeDisplay;
  }

  // Active Voice Text
  const voiceEl = $('popupActiveVoice');
  if (voiceEl) {
    voiceEl.textContent = selection.voiceDisplay;
  }

  // Active Sound Text
  const soundEl = $('popupActiveSound');
  if (soundEl) {
    soundEl.textContent = selection.soundDisplay;
  }
}

async function runPreview(side) {
  if (!settings) settings = await getSettings();
  if (themes.length === 0) themes = await loadAllThemes(settings);
  if (personas.length === 0) personas = await loadPersonas(settings);

  await playVerdictEffects({
    side,
    verdict: side === 'accepted' ? 'accepted' : 'wrong_answer',
    settings,
    themes,
    personas,
  });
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
