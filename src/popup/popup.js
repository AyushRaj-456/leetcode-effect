import { getSettings, saveSettings, onStorageChanged, getLastWin } from '../shared/storage.js';
import { loadAllThemes } from '../themes/loader.js';
import { play } from '../content/renderer.js';
import { playSound, playVoiceLine } from '../content/audio.js';
import { loadPersonas } from '../voice/loader.js';
import { pickVoiceLine } from '../voice/selector.js';
import { openShareModal } from '../share/modal.js';

const $ = (id) => document.getElementById(id);

let settings = null;
let themes = [];

const SAMPLE_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Easy',
  verdict: 'accepted',
  verdictLabel: 'Accepted',
  runtime: '2 ms',
  runtimePercentile: 98.4,
  memoryPercentile: 84.1,
  attempt: 1,
};

async function refreshUI() {
  settings = await getSettings();
  themes = await loadAllThemes(settings);

  // Mute & Voice
  if ($('muted')) $('muted').checked = !!settings.muted;
  if ($('voiceEnabled')) $('voiceEnabled').checked = !!settings.voiceEnabled;

  // Themes dropdowns
  populateSelect($('popupAcceptedTheme'), themes, settings.acceptedThemeId);
  populateSelect($('popupRejectedTheme'), themes, settings.rejectedThemeId);
}

function populateSelect(selectEl, themeList, currentId) {
  if (!selectEl) return;
  selectEl.replaceChildren();
  for (const t of themeList) {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    selectEl.appendChild(opt);
  }
  selectEl.value = currentId;
}

(async () => {
  await refreshUI();

  $('muted')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ muted: e.target.checked });
  });

  $('voiceEnabled')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ voiceEnabled: e.target.checked });
  });

  $('popupAcceptedTheme')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ acceptedThemeId: e.target.value });
  });

  $('popupRejectedTheme')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ rejectedThemeId: e.target.value });
  });

  $('btnShareLastWin')?.addEventListener('click', async () => {
    const lastWin = await getLastWin();
    if (!lastWin) {
      const notice = $('popupNotice');
      if (notice) {
        notice.textContent = 'No wins recorded yet! Solve a problem on LeetCode first.';
        notice.style.display = 'block';
        setTimeout(() => {
          notice.style.display = 'none';
        }, 3500);
      }
      return;
    }

    const winTheme = themes.find((t) => t.id === lastWin.themeId) ||
      themes.find((t) => t.id === settings.acceptedThemeId) ||
      themes[0];

    openShareModal({
      theme: winTheme,
      view: lastWin,
      settings,
    });
  });

  $('btnPreview')?.addEventListener('click', async () => {
    const activeTheme = themes.find((t) => t.id === settings.acceptedThemeId) || themes[0];
    if (activeTheme?.accepted) {
      const voiceOn = settings.voiceEnabled && settings.voiceLayering !== 'sfx-only';
      if (settings.voiceLayering !== 'voice-only' || !settings.voiceEnabled) {
        playSound(activeTheme.accepted.sound, settings);
      }

      let voicePromise = null;
      if (voiceOn) {
        const personas = await loadPersonas(settings);
        const pick = pickVoiceLine({
          personas,
          selectedIds: settings.voiceIds,
          mode: settings.voiceMode,
          side: 'accepted',
          view: SAMPLE_VIEW,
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

      await play('accepted', activeTheme.accepted, SAMPLE_VIEW, {
        settings,
        effects: [],
        holdUntil: voicePromise,
      });
    }
  });

  // Theme collapse / expand toggle
  const btnToggleThemes = $('btnToggleThemes');
  const themeSelectGroup = $('themeSelectGroup');
  const themeToggleState = $('themeToggleState');

  btnToggleThemes?.addEventListener('click', () => {
    const isExpanded = btnToggleThemes.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    btnToggleThemes.setAttribute('aria-expanded', String(nextState));
    if (themeSelectGroup) {
      themeSelectGroup.hidden = !nextState;
    }
    if (themeToggleState) {
      themeToggleState.textContent = nextState ? 'Hide ▲' : 'Show ▼';
    }
  });

  const openOptionsPage = (hash = '') => {
    const page = hash ? `options.html#${hash}` : 'options.html';
    const targetUrl = chrome.runtime?.getURL ? chrome.runtime.getURL(page) : page;
    if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: targetUrl });
    } else if (chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(targetUrl);
    }
  };

  $('btnCustomize')?.addEventListener('click', () => openOptionsPage('studio'));
  $('settings')?.addEventListener('click', () => openOptionsPage());

  onStorageChanged(() => {
    refreshUI();
  });
})();
