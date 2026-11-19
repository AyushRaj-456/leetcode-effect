import { getSettings, saveSettings, onStorageChanged } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { loadPersonas } from '../voice/loader.js';
import { getActiveSelection } from '../shared/selection.js';
import { playVerdictEffects } from '../content/runner.js';

const $ = (id) => document.getElementById(id);

let settings = null;
let themes = [];
let personas = [];

// Clear first-run "NEW" badge when the popup is opened
if (typeof chrome !== 'undefined' && chrome.action?.setBadgeText) {
  try {
    chrome.action.setBadgeText({ text: '' });
  } catch {
    // Ignore if not supported in current environment
  }
}

async function refreshUI() {
  settings = await getSettings();
  themes = await loadAllThemes(settings);
  personas = await loadPersonas(settings);

  const selection = getActiveSelection(settings, themes, personas);

  // 1. Three independent toggles
  const effectsOnEl = $('effectsOn');
  if (effectsOnEl) {
    effectsOnEl.checked = settings.effectsOn !== false && settings.enabled !== false;
  }

  const soundMutedEl = $('soundMuted');
  if (soundMutedEl) {
    soundMutedEl.checked = Boolean(settings.soundMuted || settings.muted);
  }

  const voiceMutedEl = $('voiceMuted');
  if (voiceMutedEl) {
    voiceMutedEl.checked = Boolean(settings.voiceMuted ?? (settings.voiceEnabled === false));
  }

  // 2. Friendly hint under Mute voice (shown while muted and not yet interacted with)
  const hintEl = $('voiceMutedHint');
  if (hintEl) {
    const isVoiceMuted = Boolean(settings.voiceMuted ?? (settings.voiceEnabled === false));
    if (isVoiceMuted && !settings.hasSeenVoiceMutedHint) {
      hintEl.style.display = 'block';
    } else {
      hintEl.style.display = 'none';
    }
  }

  // 3. Currently using display
  const effectsItem = $('popupEffectsItem');
  if (effectsItem) {
    effectsItem.style.display = selection.effectsOn ? 'none' : 'flex';
  }

  const themeEl = $('popupActiveTheme');
  if (themeEl) {
    themeEl.textContent = selection.themeDisplay;
  }

  const voiceEl = $('popupActiveVoice');
  if (voiceEl) {
    voiceEl.textContent = selection.voiceDisplay;
  }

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

  $('effectsOn')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ effectsOn: e.target.checked });
  });

  $('soundMuted')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ soundMuted: e.target.checked });
  });

  $('voiceMuted')?.addEventListener('change', async (e) => {
    settings = await saveSettings({
      voiceMuted: e.target.checked,
      hasSeenVoiceMutedHint: true,
    });
  });

  $('btnPlayWin')?.addEventListener('click', () => {
    runPreview('accepted');
  });

  $('btnPlayLoss')?.addEventListener('click', () => {
    runPreview('rejected');
  });

  $('linkOpenCustomization')?.addEventListener('click', async () => {
    await saveSettings({ hasSeenVoiceMutedHint: true });
    if (chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime?.getURL ? chrome.runtime.getURL('options.html') : 'options.html');
    }
  });

  onStorageChanged(() => {
    refreshUI();
  });

  checkTabStatus();
})();

async function checkTabStatus() {
  const statusEl = $('popupTabStatus');
  if (!statusEl) return;

  if (typeof chrome === 'undefined' || !chrome.tabs?.query) {
    statusEl.textContent = 'Active on this page';
    return;
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      statusEl.textContent = 'Open a LeetCode problem page to use effects';
      return;
    }

    const url = tab.url;
    const isLeetCodeProblem = url.includes('leetcode.com/problems/') || url.includes('leetcode.com/contest/');
    if (!isLeetCodeProblem) {
      statusEl.textContent = 'Open a LeetCode problem page to use effects';
      return;
    }

    // Ping content script to check if active or invalidated
    try {
      chrome.tabs.sendMessage(tab.id, { type: 'ping' }, (response) => {
        if (chrome.runtime?.lastError || !response) {
          statusEl.textContent = 'Refresh this page to turn effects on';
        } else {
          statusEl.textContent = 'Active on this page';
        }
      });
    } catch {
      statusEl.textContent = 'Refresh this page to turn effects on';
    }
  } catch {
    statusEl.textContent = 'Active on this page';
  }
}
