import { getSettings, saveSettings, getState, onStorageChanged, getLastWin } from '../shared/storage.js';
import { progressInLevel, rankForLevel } from '../engine/xp.js';
import { loadAllThemes } from '../themes/loader.js';
import { play } from '../content/renderer.js';
import { playSound } from '../content/audio.js';
import { openShareModal } from '../share/modal.js';

const $ = (id) => document.getElementById(id);

let state = null;
let settings = null;
let themes = [];

const SAMPLE_VIEW = {
  problem: 'Two Sum',
  difficulty: 'Easy',
  verdict: 'accepted',
  verdictLabel: 'ACCEPTED',
  runtime: '2 ms',
  runtimePercentile: 98.4,
  memoryPercentile: 84.1,
  streak: 3,
  level: 1,
  attempt: 1,
};
const SAMPLE_EFFECTS = [{ type: 'xp', amount: 16 }, { type: 'combo', count: 3, label: 'COMBO x3' }];

async function refreshUI() {
  [state, settings] = await Promise.all([getState(), getSettings()]);
  themes = await loadAllThemes(settings, state);

  // Header & XP
  const p = progressInLevel(state.xp);
  const rank = rankForLevel(state.level);
  $('rank').textContent = rank.name;
  $('level').textContent = `Lv ${state.level}`;
  $('fill').style.width = `${Math.min(100, Math.max(0, Math.round(p.ratio * 100)))}%`;
  $('xp').textContent = `${p.current.toLocaleString()} / ${p.needed.toLocaleString()} XP to Level ${state.level + 1}`;

  // Empty state check
  const emptyStateEl = $('emptyState');
  if (emptyStateEl) {
    emptyStateEl.style.display = state.counters.totalSolved === 0 ? 'block' : 'none';
  }

  // Stats
  $('streak').textContent = state.streak;
  $('best').textContent = state.bestStreak;
  $('solved').textContent = state.counters.totalSolved;

  // Mute
  $('muted').checked = !!settings.muted;

  // Themes dropdowns
  const unlockedThemes = themes.filter((t) => !t.locked);
  populateSelect($('popupAcceptedTheme'), unlockedThemes, settings.acceptedThemeId);
  populateSelect($('popupRejectedTheme'), unlockedThemes, settings.rejectedThemeId);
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
        notice.textContent = '🥋 No wins recorded yet! Solve a problem on LeetCode first.';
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
      playSound(activeTheme.accepted.sound, settings);
      await play('accepted', activeTheme.accepted, { ...SAMPLE_VIEW, streak: state.streak, level: state.level }, {
        settings,
        effects: SAMPLE_EFFECTS,
      });
    }
  });

  $('settings')?.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  onStorageChanged(() => {
    refreshUI();
  });
})();
