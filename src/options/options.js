import {
  getSettings,
  saveSettings as baseSaveSettings,
  onStorageChanged,
  cleanupLegacyData,
  DEFAULT_SETTINGS,
} from '../shared/storage.js';
import { getActiveSelection } from '../shared/selection.js';
import { playVerdictEffects } from '../content/runner.js';
import { loadAllThemes, pickTheme } from '../themes/loader.js';
import { play } from '../content/renderer.js';
import { playSound, playVoiceLine, matchedVoiceName, BUILTIN_SOUND_METADATA } from '../content/audio.js';
import { loadPersonas } from '../voice/loader.js';
import { pickVoiceLine } from '../voice/selector.js';
import { buildBackground, safeColor, fillTemplate, FONT_STACKS } from '../themes/style.js';
import { resolveAssetUrl, putAsset, deleteAsset } from '../shared/assets.js';
import { generateThemeId, cloneTheme, createBlankTheme, HistoryStack, findOrphanedAssets } from '../themes/studio.js';
import { validateTheme } from '../themes/validate.js';
import { exportTheme, exportThemePack, importThemeFile, installImportedTheme } from '../themes/package.js';
import { getScenePoster } from '../content/scene-engine.js';
import { downloadBlob } from '../share/card.js';
import {
  isLoudAudio,
  calcPeakLoudness,
  calcNormalizedGain,
  calcAudioPeaks,
  cleanThemeSoundReferences,
} from '../themes/sound-manager.js';
import {
  exportPersona,
  importPersonaFile,
  installImportedPersona,
  createBlankPersona,
  generatePersonaId,
} from '../voice/package.js';
import { getVoiceInstallHelp, pickVoice, isHighQualityVoice } from '../voice/tts-match.js';
import { validatePersona } from '../voice/validate.js';

const $ = (id) => document.getElementById(id);

let saveIndicatorTimeout = null;
function showSavedIndicator() {
  const el = $('saveIndicator');
  if (!el) return;
  el.style.display = 'block';
  if (saveIndicatorTimeout) clearTimeout(saveIndicatorTimeout);
  saveIndicatorTimeout = setTimeout(() => {
    el.style.display = 'none';
  }, 1500);
}

async function saveSettings(patch) {
  const s = await baseSaveSettings(patch);
  showSavedIndicator();
  return s;
}

if (typeof history !== 'undefined' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const SAMPLE = {
  problem: 'Longest Substring Without Repeating Characters',
  difficulty: 'Medium',
  verdict: 'accepted',
  verdictLabel: 'Accepted',
  runtime: '3 ms',
  runtimePercentile: 98.7,
  memoryPercentile: 76.2,
  attempt: 1,
};
let settings;
let themes = [];
let personas = [];
let activeTag = 'all';
let searchQuery = '';

function updateStickyBar() {
  if ($('topBarEnabled')) $('topBarEnabled').checked = settings.enabled !== false;
  if ($('enabled')) $('enabled').checked = settings.enabled !== false;
  if ($('muted')) $('muted').checked = !!settings.muted;
  if ($('calmAnimations')) $('calmAnimations').checked = !!settings.calmAnimations;
  if ($('separateWinLossThemes')) $('separateWinLossThemes').checked = !!settings.separateWinLossThemes;
  if ($('volume')) $('volume').value = settings.volume;

  const selection = getActiveSelection(settings, themes, personas);

  // Currently using card
  const winThemeEl = $('activeWinTheme');
  if (winThemeEl) {
    winThemeEl.textContent = selection.themeDisplay;
  }

  const voiceSummary = $('activeVoiceSummary');
  if (voiceSummary) {
    voiceSummary.textContent = selection.voiceDisplay;
  }

  const soundSummary = $('activeSoundSummary');
  if (soundSummary) {
    soundSummary.textContent = selection.soundDisplay;
  }

  // Level 1 Overview cards
  if ($('overviewThemeName')) {
    $('overviewThemeName').textContent = selection.themeDisplay;
    if ($('overviewThemeTags') && selection.winTheme) {
      $('overviewThemeTags').textContent = (selection.winTheme.tags || []).join(', ');
    }
  }

  if ($('overviewVoiceName')) {
    $('overviewVoiceName').textContent = selection.voiceDisplay;
    if ($('overviewVoiceDesc')) {
      const activeVoice = selection.voices[0] || personas[0];
      $('overviewVoiceDesc').textContent = activeVoice?.description || '';
    }
  }

  if ($('overviewSoundName')) {
    $('overviewSoundName').textContent = selection.soundDisplay;
  }
}

async function previewCurrent(side = 'accepted') {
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

function bindFirstRunNotice() {
  const notice = $('firstRunNotice');
  if (!notice) return;

  if (!settings.hasSeenAccessibilityNotice) {
    notice.style.display = 'flex';
  } else {
    notice.style.display = 'none';
  }

  const dismiss = async (enableSafe = false) => {
    notice.style.display = 'none';
    const patch = { hasSeenAccessibilityNotice: true };
    if (enableSafe) {
      patch.safeMode = true;
      if ($('safeMode')) $('safeMode').checked = true;
    }
    settings = await saveSettings(patch);
  };

  const btnEnable = $('btnEnableSafeModeFirstRun');
  if (btnEnable) btnEnable.addEventListener('click', () => dismiss(true));

  const btnDismiss = $('btnDismissFirstRun');
  if (btnDismiss) btnDismiss.addEventListener('click', () => dismiss(false));

  const btnClose = $('btnCloseFirstRun');
  if (btnClose) btnClose.addEventListener('click', () => dismiss(false));
}

function bindGeneral() {
  for (const key of ['enabled', 'safeMode', 'reducedMotion', 'hideProblemName', 'screenShake']) {
    const el = $(key);
    if (el) {
      el.checked = key === 'screenShake' ? settings.screenShake !== false : !!settings[key];
      el.addEventListener('change', async (e) => {
        settings = await saveSettings({ [key]: e.target.checked });
        updateStickyBar();
      });
    }
  }

  // Master switch in Top Bar
  const topBarEnabled = $('topBarEnabled');
  if (topBarEnabled) {
    topBarEnabled.checked = settings.enabled !== false;
    topBarEnabled.addEventListener('change', async (e) => {
      settings = await saveSettings({ enabled: e.target.checked });
      if ($('enabled')) $('enabled').checked = e.target.checked;
      updateStickyBar();
    });
  }

  // Calmer animations toggle
  const calmEl = $('calmAnimations');
  if (calmEl) {
    calmEl.checked = !!settings.calmAnimations;
    calmEl.addEventListener('change', async (e) => {
      settings = await saveSettings({ calmAnimations: e.target.checked });
      updateStickyBar();
    });
  }

  // Separate win/loss themes toggle
  const sepThemesEl = $('separateWinLossThemes');
  if (sepThemesEl) {
    sepThemesEl.checked = !!settings.separateWinLossThemes;
    sepThemesEl.addEventListener('change', async (e) => {
      settings = await saveSettings({ separateWinLossThemes: e.target.checked });
      updateStickyBar();
      renderGallery();
    });
  }

  // "How it works" dismissal
  const howItWorks = $('howItWorksRow');
  const btnDismissHow = $('btnDismissHowItWorks');
  if (settings.hasSeenHowItWorks && howItWorks) {
    howItWorks.style.display = 'none';
  }
  btnDismissHow?.addEventListener('click', async () => {
    if (howItWorks) howItWorks.style.display = 'none';
    settings = await saveSettings({ hasSeenHowItWorks: true });
  });

  // Top Bar Preview menu & buttons (Change 3)
  const btnTopPreview = $('btnTopBarPreview');
  const topPreviewMenu = $('topBarPreviewMenu');

  function positionPreviewMenu() {
    if (!btnTopPreview || !topPreviewMenu) return;
    const rect = btnTopPreview.getBoundingClientRect();
    const menuWidth = 160;
    const menuHeight = 96;

    let top = rect.bottom + 6;
    if (top + menuHeight > window.innerHeight && rect.top - menuHeight > 0) {
      top = rect.top - menuHeight - 6;
    }

    let left = rect.right - menuWidth;
    if (left < 8) left = 8;
    if (left + menuWidth > window.innerWidth - 8) {
      left = window.innerWidth - menuWidth - 8;
    }

    topPreviewMenu.style.top = Math.round(top) + 'px';
    topPreviewMenu.style.left = Math.round(left) + 'px';
  }

  function openPreviewMenu() {
    if (!topPreviewMenu || !btnTopPreview) return;
    topPreviewMenu.hidden = false;
    btnTopPreview.setAttribute('aria-expanded', 'true');
    positionPreviewMenu();
    const firstItem = topPreviewMenu.querySelector('.top-menu-item');
    firstItem?.focus();
  }

  function closePreviewMenu(returnFocus = true) {
    if (!topPreviewMenu || !btnTopPreview) return;
    if (!topPreviewMenu.hidden) {
      topPreviewMenu.hidden = true;
      btnTopPreview.setAttribute('aria-expanded', 'false');
      if (returnFocus) btnTopPreview.focus();
    }
  }

  btnTopPreview?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (topPreviewMenu.hidden) {
      openPreviewMenu();
    } else {
      closePreviewMenu(false);
    }
  });

  btnTopPreview?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPreviewMenu();
    }
  });

  topPreviewMenu?.addEventListener('keydown', (e) => {
    const items = Array.from(topPreviewMenu.querySelectorAll('.top-menu-item'));
    const currentIndex = items.indexOf(document.activeElement);

    if (e.key === 'Escape') {
      e.preventDefault();
      closePreviewMenu(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % items.length;
      items[nextIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + items.length) % items.length;
      items[prevIndex]?.focus();
    } else if (e.key === 'Tab') {
      closePreviewMenu(false);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (
      topPreviewMenu &&
      !topPreviewMenu.hidden &&
      !topPreviewMenu.contains(e.target) &&
      !btnTopPreview?.contains(e.target)
    ) {
      closePreviewMenu(false);
    }
  });

  window.addEventListener('resize', () => {
    if (topPreviewMenu && !topPreviewMenu.hidden) {
      positionPreviewMenu();
    }
  });

  $('btnPreviewWinTop')?.addEventListener('click', () => {
    closePreviewMenu(true);
    previewCurrent('accepted');
  });

  $('btnPreviewLossTop')?.addEventListener('click', () => {
    closePreviewMenu(true);
    previewCurrent('rejected');
  });

  // First screen & overview Play buttons
  $('btnPreviewCurrent')?.addEventListener('click', () => {
    previewCurrent('accepted');
  });
  $('btnPlayActiveTheme')?.addEventListener('click', () => {
    const t = themes.find((item) => item.id === settings.acceptedThemeId) || themes[0];
    if (t) preview(t, 'accepted');
  });
  $('btnPlayActiveVoiceSample')?.addEventListener('click', () => {
    const activeId = settings.voiceIds?.[0];
    const p = personas.find((item) => item.id === activeId) || personas[0];
    if (p) previewVoice(p, 'win');
  });
  $('btnPlayActiveSound')?.addEventListener('click', () => {
    const selection = getActiveSelection(settings, themes, personas);
    playSound(selection.winSound, settings);
  });

  // Reset defaults button
  $('btnResetDefaults')?.addEventListener('click', async () => {
    const ok = confirm('This will reset your themes, voices and preferences. Your custom themes and voices will not be deleted.');
    if (!ok) return;
    const preservedCustomThemes = settings.customThemes || [];
    const preservedCustomPersonas = settings.customPersonas || [];
    settings = await saveSettings({
      ...DEFAULT_SETTINGS,
      customThemes: preservedCustomThemes,
      customPersonas: preservedCustomPersonas,
    });
    location.reload();
  });

  $('muted').checked = !!settings.muted;
  $('muted').addEventListener('change', async (e) => {
    settings = await saveSettings({ muted: e.target.checked });
    updateStickyBar();
  });

  for (const key of ['durationScale']) {
    const el = $(key);
    if (el) {
      el.value = settings[key];
      el.addEventListener('input', async (e) => {
        settings = await saveSettings({ [key]: Number(e.target.value) });
      });
    }
  }

  $('volume').value = settings.volume;
  $('volume').addEventListener('input', async (e) => {
    settings = await saveSettings({ volume: Number(e.target.value) });
    updateStickyBar();
  });

  const themeModeEl = $('themeMode');
  if (themeModeEl) {
    themeModeEl.value = settings.themeMode;
    themeModeEl.addEventListener('change', async (e) => {
      settings = await saveSettings({ themeMode: e.target.value });
      updateStickyBar();
      updateThemesSummary();
      renderGallery();
    });
  }
}

function bindVoice() {
  $('voiceEnabled')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ voiceEnabled: e.target.checked });
    updateStickyBar();
  });
  if ($('voiceEnabled')) $('voiceEnabled').checked = settings.voiceEnabled;

  $('voiceLocalOnly')?.addEventListener('change', async (e) => {
    settings = await saveSettings({ voiceLocalOnly: e.target.checked });
    renderVoices();
  });
  if ($('voiceLocalOnly')) $('voiceLocalOnly').checked = settings.voiceLocalOnly;

  for (const key of ['voiceMode', 'voiceLayering']) {
    const el = $(key);
    if (el) {
      el.value = settings[key];
      el.addEventListener('change', async (e) => {
        settings = await saveSettings({ [key]: e.target.value });
        if (key === 'voiceMode') {
          updateVoicesSummary();
        }
      });
    }
  }

  const voiceVol = $('voiceVolume');
  if (voiceVol) {
    voiceVol.value = settings.voiceVolume;
    voiceVol.addEventListener('input', async (e) => {
      settings = await saveSettings({ voiceVolume: Number(e.target.value) });
    });
  }

  populateAdvancedVoiceTuning();

  // Per-verdict persona overrides
  $('voiceOverrideAccepted')?.addEventListener('change', async (e) => {
    const val = e.target.value || null;
    const overrides = { ...(settings.voiceOverrides || {}), accepted: val };
    settings = await saveSettings({ voiceOverrides: overrides });
  });
  $('voiceOverrideRejected')?.addEventListener('change', async (e) => {
    const val = e.target.value || null;
    const overrides = { ...(settings.voiceOverrides || {}), rejected: val };
    settings = await saveSettings({ voiceOverrides: overrides });
  });

  // Category Tester
  $('btnRunTester')?.addEventListener('click', () => {
    const scenario = $('testerScenario')?.value || 'accepted';
    const personaChoice = $('testerPersona')?.value || '__active__';

    let selectedIds = settings.voiceIds;
    let overrides = { ...(settings.voiceOverrides || {}) };
    if (personaChoice !== '__active__') {
      selectedIds = [personaChoice];
      overrides = {}; // Audition chosen persona directly
    }

    let side = 'accepted';
    let view = { difficulty: 'Medium', attempt: 2, verdict: 'accepted' };
    let effects = [];

    switch (scenario) {
      case 'accepted':
        side = 'accepted';
        view = { difficulty: 'Medium', attempt: 2, verdict: 'accepted' };
        effects = [];
        break;
      case 'first_try':
        side = 'accepted';
        view = { difficulty: 'Easy', attempt: 1, verdict: 'accepted' };
        effects = [];
        break;
      case 'hard':
        side = 'accepted';
        view = { difficulty: 'Hard', attempt: 2, verdict: 'accepted' };
        effects = [];
        break;
            case 'wrong_answer':
      case 'time_limit':
      case 'memory_limit':
      case 'runtime_error':
      case 'compile_error':
        side = 'rejected';
        view = { verdict: scenario };
        effects = [];
        break;
      case 'mercy':
        side = 'rejected';
        view = { verdict: 'wrong_answer' };
        effects = [{ type: 'mercy' }];
        break;
    }

    const pick = pickVoiceLine({
      personas,
      selectedIds,
      mode: settings.voiceMode,
      side,
      view,
      effects,
      overrides,
    });

    const feedbackWrap = $('testerFeedback');
    if (pick) {
      if (feedbackWrap) feedbackWrap.style.display = 'block';
      $('testerFeedbackPersona').textContent = pick.persona.name;
      $('testerFeedbackCat').textContent = `Category: ${pick.category}`;
      $('testerFeedbackType').textContent = pick.line.src ? 'Audio Clip' : 'TTS Speech';
      $('testerFeedbackLine').textContent = `"${pick.line.text || '(audio clip)'}"`;
      playVoiceLine(pick, settings);
    } else {
      if (feedbackWrap) feedbackWrap.style.display = 'block';
      $('testerFeedbackPersona').textContent = 'None';
      $('testerFeedbackCat').textContent = 'No voice picked';
      $('testerFeedbackType').textContent = '';
      $('testerFeedbackLine').textContent = 'No persona ticked or matching category available.';
    }
  });

  // Voice help modal close
  $('btnCloseVoiceHelp')?.addEventListener('click', () => {
    $('voiceInstallGuideModal').style.display = 'none';
  });
}

function populateAdvancedVoiceTuning() {
  const sel = $('voiceTuningSelect');
  if (!sel) return;
  sel.replaceChildren();
  for (const p of personas) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    sel.appendChild(opt);
  }
  const updateTuningSliders = () => {
    const pId = sel.value;
    const p = personas.find((item) => item.id === pId);
    const tuning = settings?.personaTuning?.[pId] || {};
    const pitch = tuning.pitch !== undefined ? tuning.pitch : (p?.tts?.pitch ?? 1.0);
    const rate = tuning.rate !== undefined ? tuning.rate : (p?.tts?.rate ?? 1.0);
    if ($('voiceTuningPitch')) $('voiceTuningPitch').value = pitch;
    if ($('voiceTuningRate')) $('voiceTuningRate').value = rate;
    if ($('voiceTuningPitchVal')) $('voiceTuningPitchVal').textContent = Number(pitch).toFixed(2);
    if ($('voiceTuningRateVal')) $('voiceTuningRateVal').textContent = Number(rate).toFixed(2);
  };
  sel.addEventListener('change', updateTuningSliders);
  updateTuningSliders();

  const saveVoiceTuning = async () => {
    const pId = sel.value;
    const pitch = parseFloat($('voiceTuningPitch').value);
    const rate = parseFloat($('voiceTuningRate').value);
    if ($('voiceTuningPitchVal')) $('voiceTuningPitchVal').textContent = pitch.toFixed(2);
    if ($('voiceTuningRateVal')) $('voiceTuningRateVal').textContent = rate.toFixed(2);
    const tuning = {
      ...(settings.personaTuning || {}),
      [pId]: { pitch, rate },
    };
    settings = await saveSettings({ personaTuning: tuning });
  };

  $('voiceTuningPitch')?.addEventListener('input', saveVoiceTuning);
  $('voiceTuningRate')?.addEventListener('input', saveVoiceTuning);
  $('btnResetSelectedVoiceTuning')?.addEventListener('click', async () => {
    const pId = sel.value;
    const tuning = { ...(settings.personaTuning || {}) };
    delete tuning[pId];
    settings = await saveSettings({ personaTuning: tuning });
    updateTuningSliders();
  });
}

const PREVIEWS = {
  win: { side: 'accepted', view: { difficulty: 'Medium', attempt: 2 }, effects: [] },
  first: { side: 'accepted', view: { difficulty: 'Easy', attempt: 1 }, effects: [] },
  hard: { side: 'accepted', view: { difficulty: 'Hard', attempt: 2 }, effects: [] },
  loss: { side: 'rejected', view: { verdict: 'wrong_answer' }, effects: [] },
};

function previewVoice(persona, kind) {
  const { side, view, effects } = PREVIEWS[kind];
  const pick = pickVoiceLine({ personas, selectedIds: [persona.id], mode: 'fixed', side, view, effects });
  playVoiceLine(pick, settings);
}

let hasRenderedThemes = false;
let hasRenderedVoices = false;
let hasRenderedSounds = false;
let themesDisclosure = null;
let voicesDisclosure = null;
let soundsDisclosure = null;

function ensureThemesRendered() {
  if (hasRenderedThemes) return;
  hasRenderedThemes = true;
  renderTagFilters();
  renderGallery();
}

function ensureVoicesRendered() {
  if (hasRenderedVoices) return;
  hasRenderedVoices = true;
  renderVoiceTagFilters();
  renderVoices();
}

function ensureSoundsRendered() {
  if (hasRenderedSounds) return;
  hasRenderedSounds = true;
  renderSounds();
}

function updateThemesSummary() {
  const el = $('themesSummary');
  if (!el) return;
  const count = themes.length;
  if (settings.themeMode === 'random') {
    el.textContent = `${count} themes · Random mode`;
  } else {
    const winTheme = themes.find((t) => t.id === settings.acceptedThemeId)?.name || 'Anime Studio';
    const lossTheme = themes.find((t) => t.id === settings.rejectedThemeId)?.name || 'Anime Studio';
    el.textContent = `${count} themes · Wins: ${winTheme} · Losses: ${lossTheme}`;
  }
}

function updateVoicesSummary() {
  const el = $('voicesSummary');
  if (!el) return;
  const count = personas.length;
  const selCount = (settings.voiceIds || []).length;
  const modeLabel = settings.voiceMode === 'fixed' ? 'Fixed pick' : 'Random pick';
  el.textContent = `${count} voices · ${selCount} selected · ${modeLabel}`;

  const badgeCountEl = $('featuredVoicesCountText');
  if (badgeCountEl) {
    const featCount = personas.filter((p) => p.featured).length;
    badgeCountEl.textContent = `${featCount} new`;
  }
}

function updateSoundsSummary() {
  const el = $('soundsSummary');
  if (!el) return;
  const count = BUILTIN_SOUND_METADATA.length + 1;
  const selection = getActiveSelection(settings, themes, personas);
  el.textContent = `${count} sounds · Active: ${selection.soundDisplay}`;
}

function createDisclosure({
  buttonId,
  contentId,
  onFirstOpen,
  updateSummary,
  expandedLabel = 'Hide',
  collapsedLabel = 'Show',
}) {
  const btn = $(buttonId);
  const content = $(contentId);
  let isOpen = false;
  let hasOpenedOnce = false;

  if (!btn || !content) return null;

  // Closed by default on every page load
  content.hidden = true;
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', contentId);

  const updateButtonText = () => {
    const labelSpan = btn.querySelector('.disclosure-label');
    const chevronSpan = btn.querySelector('.disclosure-chevron');
    if (labelSpan) {
      labelSpan.textContent = isOpen ? expandedLabel : collapsedLabel;
    }
    if (chevronSpan) {
      chevronSpan.textContent = isOpen ? '▾' : '▸';
    }
  };

  updateButtonText();

  const setExpanded = (expand) => {
    isOpen = Boolean(expand);
    btn.setAttribute('aria-expanded', String(isOpen));
    updateButtonText();

    if (isOpen) {
      if (!hasOpenedOnce) {
        hasOpenedOnce = true;
        if (typeof onFirstOpen === 'function') {
          onFirstOpen();
        }
      }
      content.hidden = false;
    } else {
      content.hidden = true;
    }

    if (typeof updateSummary === 'function') {
      updateSummary();
    }
  };

  const toggle = () => {
    setExpanded(!isOpen);
  };

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    toggle();
  });

  btn.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggle();
    }
  });

  return {
    isOpen: () => isOpen,
    setExpanded,
    toggle,
    hasOpenedOnce: () => hasOpenedOnce,
    updateSummary: () => {
      if (typeof updateSummary === 'function') updateSummary();
    },
  };
}

function initDisclosures() {
  themesDisclosure = createDisclosure({
    buttonId: 'btnToggleThemes',
    contentId: 'themesGalleryContent',
    onFirstOpen: () => {
      ensureThemesRendered();
    },
    updateSummary: updateThemesSummary,
  });

  voicesDisclosure = createDisclosure({
    buttonId: 'btnToggleVoices',
    contentId: 'voicesGalleryContent',
    onFirstOpen: () => {
      ensureVoicesRendered();
    },
    updateSummary: updateVoicesSummary,
  });

  soundsDisclosure = createDisclosure({
    buttonId: 'btnToggleSounds',
    contentId: 'soundsGalleryContent',
    onFirstOpen: () => {
      ensureSoundsRendered();
    },
    updateSummary: updateSoundsSummary,
  });

  const featBadge = $('btnFeaturedVoicesBadge');
  if (featBadge) {
    featBadge.addEventListener('click', (e) => {
      e.preventDefault();
      if (voicesDisclosure) {
        voicesDisclosure.setExpanded(true);
      }
      ensureVoicesRendered();
      activeVoiceTag = 'featured';
      renderVoiceTagFilters();
      renderVoices();
      const target = $('voiceGallery');
      const prefersReduced = settings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }
}

let activeVoiceTag = 'all';
let voiceSearchQuery = '';

function renderVoiceTagFilters() {
  const container = $('voiceTags');
  if (!container) return;
  container.replaceChildren();

  // Dynamic tags derived from current remaining personas
  const candidateTags = ['all', 'featured', 'female', 'male'];

  for (const p of personas) {
    if (p.language) {
      const lang = p.language.toLowerCase();
      if (!candidateTags.includes(lang)) candidateTags.push(lang);
    }
    if (Array.isArray(p.tags)) {
      for (const t of p.tags) {
        const tag = t.toLowerCase();
        if (!candidateTags.includes(tag)) candidateTags.push(tag);
      }
    }
    if (p.style) {
      const style = p.style.toLowerCase();
      if (!candidateTags.includes(style)) candidateTags.push(style);
    }
  }

  for (const tag of candidateTags) {
    const count = tag === 'all'
      ? personas.length
      : personas.filter((p) => {
        if (tag === 'featured') return Boolean(p.featured);
        if (p.gender === tag) return true;
        if (p.language === tag) return true;
        const hasTag = Array.isArray(p.tags) && p.tags.map((t) => t.toLowerCase()).includes(tag);
        const hasStyle = (p.style || '').toLowerCase() === tag;
        return hasTag || hasStyle;
      }).length;

    // Prune chips with 0 remaining voices (Change 1 requirement)
    if (count === 0 && tag !== 'all') continue;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tag-chip' + (activeVoiceTag === tag ? ' active' : '');
    const label = tag.charAt(0).toUpperCase() + tag.slice(1);
    btn.textContent = `${label} (${count})`;
    btn.setAttribute('aria-pressed', String(activeVoiceTag === tag));

    btn.addEventListener('click', () => {
      activeVoiceTag = tag;
      renderVoiceTagFilters();
      renderVoices();
    });
    container.appendChild(btn);
  }
}

function bindVoiceSearch() {
  const searchInput = $('voiceSearch');
  const clearBtn = $('clearVoiceSearch');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    voiceSearchQuery = e.target.value.toLowerCase().trim();
    if (clearBtn) {
      if (voiceSearchQuery) clearBtn.classList.add('visible');
      else clearBtn.classList.remove('visible');
    }
    renderVoices();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      voiceSearchQuery = '';
      clearBtn.classList.remove('visible');
      renderVoices();
      searchInput.focus();
    });
  }
}

function populateVoiceSelectorDropdowns() {
  const selAcc = $('voiceOverrideAccepted');
  const selRej = $('voiceOverrideRejected');
  const selTestPersona = $('testerPersona');
  if (!selAcc || !selRej) return;

  const sortedPersonas = [...personas].sort((a, b) => {
    const aFeat = Boolean(a.featured);
    const bFeat = Boolean(b.featured);
    if (aFeat && !bFeat) return -1;
    if (!aFeat && bFeat) return 1;
    return 0;
  });

  const curAcc = settings.voiceOverrides?.accepted || '';
  const curRej = settings.voiceOverrides?.rejected || '';

  selAcc.replaceChildren();
  selRej.replaceChildren();

  const optDefAcc = document.createElement('option');
  optDefAcc.value = '';
  optDefAcc.textContent = 'Default (From selected voice pool)';
  selAcc.appendChild(optDefAcc);

  const optDefRej = document.createElement('option');
  optDefRej.value = '';
  optDefRej.textContent = 'Default (From selected voice pool)';
  selRej.appendChild(optDefRej);

  for (const p of sortedPersonas) {
    const oA = document.createElement('option');
    oA.value = p.id;
    oA.textContent = `${p.name} (${p.gender}, ${p.language})`;
    selAcc.appendChild(oA);

    const oR = document.createElement('option');
    oR.value = p.id;
    oR.textContent = `${p.name} (${p.gender}, ${p.language})`;
    selRej.appendChild(oR);
  }

  selAcc.value = curAcc;
  selRej.value = curRej;

  if (selTestPersona) {
    const cur = selTestPersona.value || '__active__';
    selTestPersona.replaceChildren();
    const optAct = document.createElement('option');
    optAct.value = '__active__';
    optAct.textContent = 'Active Selection (Current settings pool)';
    selTestPersona.appendChild(optAct);
    for (const p of sortedPersonas) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.gender}, ${p.language})`;
      selTestPersona.appendChild(opt);
    }
    selTestPersona.value = cur;
  }
}

async function renderVoices() {
  populateVoiceSelectorDropdowns();
  if (!hasRenderedVoices) return;
  const g = $('voiceGallery');
  if (!g) return;

  let list = [...personas];

  if (voiceSearchQuery) {
    list = list.filter((p) => {
      const q = voiceSearchQuery;
      const nameMatch = (p.name || '').toLowerCase().includes(q);
      const descMatch = (p.description || '').toLowerCase().includes(q);
      const styleMatch = (p.style || '').toLowerCase().includes(q);
      const langMatch = (p.language || '').toLowerCase().includes(q);
      const tagMatch = Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q));
      return nameMatch || descMatch || styleMatch || langMatch || tagMatch;
    });
  }

  if (activeVoiceTag && activeVoiceTag !== 'all') {
    list = list.filter((p) => {
      if (activeVoiceTag === 'featured') return Boolean(p.featured);
      const hasTag = Array.isArray(p.tags) && p.tags.map((t) => t.toLowerCase()).includes(activeVoiceTag);
      const hasStyle = (p.style || '').toLowerCase() === activeVoiceTag;
      return hasTag || hasStyle;
    });
  }

  // Sort British Woman first, then featured, then others
  list.sort((a, b) => {
    if (a.id === 'british-female-natural') return -1;
    if (b.id === 'british-female-natural') return 1;
    const aFeat = Boolean(a.featured);
    const bFeat = Boolean(b.featured);
    if (aFeat && !bFeat) return -1;
    if (!aFeat && bFeat) return 1;
    return 0;
  });

  g.replaceChildren();

  if (list.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'No voice personas found matching your search or filter.';
    g.appendChild(empty);
    return;
  }

  for (const p of list) {
    const card = document.createElement('div');
    card.className = 'card' + (p.featured ? ' card-featured' : '');
    const body = document.createElement('div');
    body.className = 'card-body';
    const label = document.createElement('label');
    label.className = 'row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = settings.voiceIds.includes(p.id);
    cb.addEventListener('change', async () => {
      const ids = new Set(settings.voiceIds);
      cb.checked ? ids.add(p.id) : ids.delete(p.id);
      settings = await saveSettings({ voiceIds: [...ids] });
      updateVoicesSummary();
    });
    const h = document.createElement('strong');
    h.textContent = p.name;
    label.append(cb, h);

    if (p.id === 'british-female-natural') {
      const badge = document.createElement('span');
      badge.className = 'badge-default';
      badge.textContent = 'Default';
      label.appendChild(badge);
    } else if (p.featured) {
      const badge = document.createElement('span');
      badge.className = 'badge-featured';
      badge.textContent = 'Featured';
      label.appendChild(badge);
    }

    const desc = document.createElement('p');
    desc.className = 'tags';
    desc.textContent = p.description;

    const tags = document.createElement('p');
    tags.className = 'tags';
    tags.textContent = (p.tags || []).join(', ');

    const using = document.createElement('p');
    using.className = 'tags';
    const helpActionWrap = document.createElement('div');

    matchedVoiceName({ ...p.tts, localOnly: settings.voiceLocalOnly }).then((n) => {
      if (n) {
        using.textContent = `Browser voice: ${n}`;
      } else {
        using.textContent = 'Note: No matching browser voice installed on this device.';
        const btnHelp = document.createElement('button');
        btnHelp.type = 'button';
        btnHelp.className = 'button small';
        btnHelp.textContent = 'Install a voice guide';
        btnHelp.addEventListener('click', () => {
          const guide = getVoiceInstallHelp(p.tts?.lang);
          $('voiceHelpText').textContent = typeof guide === 'string' ? guide : guide.text;
          $('voiceInstallGuideModal').style.display = 'block';
          $('voiceInstallGuideModal').scrollIntoView({ behavior: 'smooth' });
        });
        helpActionWrap.replaceChildren(btnHelp);
      }
    });

    if (p.id === 'british-female-natural') {
      const systemVoices = typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];
      const best = pickVoice(systemVoices, {
        lang: p.tts?.lang || 'en-GB',
        gender: p.tts?.gender || 'female',
        hints: p.tts?.hints || [],
      });
      if (best) {
        const vInfo = document.createElement('p');
        vInfo.className = 'tags';
        vInfo.textContent = `Browser voice: ${best.name} (${best.lang})`;
        body.appendChild(vInfo);

        if (!isHighQualityVoice(best)) {
          const tip = document.createElement('p');
          tip.className = 'desc voice-edge-tip';
          tip.textContent = 'For a more natural sound, open this page in Microsoft Edge, which includes natural British voices, or add recorded clips.';
          body.appendChild(tip);
        }
      }
    }

    const actions = document.createElement('div');
    actions.className = 'actions';
    for (const [kind, text] of [['win', 'Win'], ['first', 'First try'], ['hard', 'Hard'], ['loss', 'Loss']]) {
      const b = document.createElement('button');
      b.textContent = text;
      b.addEventListener('click', () => previewVoice(p, kind));
      actions.appendChild(b);
    }

    // Custom Persona Edit Button
    if (settings.customPersonas?.some((cp) => cp.id === p.id)) {
      const btnEdit = document.createElement('button');
      btnEdit.className = 'button';
      btnEdit.textContent = 'Edit in Studio';
      btnEdit.addEventListener('click', () => {
        studioSide = 'voice';
        updateStudioUI();
        loadVoiceIntoStudio(p.id);
        $('studio')?.scrollIntoView({ behavior: 'smooth' });
      });
      actions.appendChild(btnEdit);
    }

    const btnAdjust = document.createElement('button');
    btnAdjust.type = 'button';
    btnAdjust.className = 'button small';
    btnAdjust.textContent = 'Adjust';
    btnAdjust.title = 'Adjust pitch and speed in Advanced settings';
    btnAdjust.addEventListener('click', () => {
      const adv = $('accAdvanced');
      if (adv) adv.open = true;
      const sel = $('voiceTuningSelect');
      if (sel) {
        sel.value = p.id;
        sel.dispatchEvent(new Event('change'));
      }
      $('voiceTuningSection')?.scrollIntoView({ behavior: 'smooth' });
    });
    actions.appendChild(btnAdjust);

    body.append(label, desc, tags, using, helpActionWrap, actions);
    card.appendChild(body);
    g.appendChild(card);
  }
}

// Live Miniature Strip Preview (Task 1)
function buildMiniaturePreview(t, side = 'accepted') {
  const container = document.createElement('div');
  container.className = 'mini-preview';

  const cfg = t[side] || t.accepted;
  const s = cfg.strip;

  const stage = document.createElement('div');
  stage.className = 'mini-stage';

  const sceneEngine = t.scene?.engine || t.scene?.id || (typeof t.scene === 'string' ? t.scene : null)
    || cfg.scene?.engine || cfg.scene?.id || (typeof cfg.scene === 'string' ? cfg.scene : null);
  if (sceneEngine && sceneEngine !== 'none') {
    stage.style.background = getScenePoster(sceneEngine);
  }

  if (s.speedLines) {
    const lines = document.createElement('div');
    lines.className = 'mini-lines';
    stage.appendChild(lines);
  }

  const band = document.createElement('div');
  band.className = 'mini-band';
  band.style.background = buildBackground(s.background);
  const accent = safeColor(s.accentColor, '#ffffff');
  band.style.setProperty('--accent', accent);
  band.style.borderTopColor = accent;
  band.style.borderBottomColor = accent;

  const stTop = document.createElement('div');
  stTop.className = 'mini-stripe-top';
  stTop.style.setProperty('--accent', accent);
  const stBot = document.createElement('div');
  stBot.className = 'mini-stripe-bottom';
  stBot.style.setProperty('--accent', accent);
  band.append(stTop, stBot);

  const halftone = document.createElement('div');
  halftone.className = 'mini-halftone';
  band.appendChild(halftone);

  if (s.image?.src) {
    resolveAssetUrl(s.image.src).then((url) => {
      if (url && container.isConnected) {
        const img = document.createElement('img');
        img.className = `mini-art ${s.image.position === 'left' ? 'left' : 'right'}`;
        img.src = url;
        img.alt = '';
        band.appendChild(img);
      }
    });
  }

  const textWrap = document.createElement('div');
  textWrap.className = 'mini-text';
  const fontChoice = s.text?.font && FONT_STACKS[s.text.font] ? FONT_STACKS[s.text.font] : FONT_STACKS.impact;
  textWrap.style.fontFamily = fontChoice;

  const main = document.createElement('div');
  main.className = 'mini-main';
  main.style.color = safeColor(s.text?.color, '#ffffff');
  main.style.setProperty('--accent', accent);
  main.textContent = fillTemplate(s.text?.main || 'OK', SAMPLE);

  const sub = document.createElement('div');
  sub.className = 'mini-sub';
  const subTpl = s.text?.sub || s.text?.subFallback || (side === 'accepted' ? 'ACCEPTED' : 'REJECTED');
  sub.textContent = fillTemplate(subTpl, SAMPLE);

  textWrap.append(main, sub);
  band.appendChild(textWrap);
  stage.appendChild(band);
  container.appendChild(stage);

  // Toggle pill: Win / Loss
  const toggle = document.createElement('div');
  toggle.className = 'mini-toggle';
  const btnWin = document.createElement('button');
  btnWin.type = 'button';
  btnWin.textContent = 'Win';
  btnWin.className = side === 'accepted' ? 'active' : '';
  btnWin.setAttribute('aria-label', `Preview win strip for ${t.name}`);

  const btnLoss = document.createElement('button');
  btnLoss.type = 'button';
  btnLoss.textContent = 'Loss';
  btnLoss.className = side === 'rejected' ? 'active' : '';
  btnLoss.setAttribute('aria-label', `Preview loss strip for ${t.name}`);

  btnWin.addEventListener('click', (e) => {
    e.stopPropagation();
    if (side !== 'accepted') {
      const parent = container.parentElement;
      const newPreview = buildMiniaturePreview(t, 'accepted');
      parent.replaceChild(newPreview, container);
    }
  });

  btnLoss.addEventListener('click', (e) => {
    e.stopPropagation();
    if (side !== 'rejected') {
      const parent = container.parentElement;
      const newPreview = buildMiniaturePreview(t, 'rejected');
      parent.replaceChild(newPreview, container);
    }
  });

  toggle.append(btnWin, btnLoss);
  container.appendChild(toggle);

  return container;
}

// Random card (Task 1)
function buildRandomCard() {
  const card = document.createElement('div');
  const isRandom = settings.themeMode === 'random';
  card.className = 'card random-card' + (isRandom ? ' active-win' : '');

  const preview = document.createElement('div');
  preview.className = 'mini-preview';

  const stage = document.createElement('div');
  stage.className = 'mini-stage';

  const lines = document.createElement('div');
  lines.className = 'mini-lines';
  stage.appendChild(lines);

  const band = document.createElement('div');
  band.className = 'mini-band';
  band.style.background = 'linear-gradient(90deg, #ff007f, #7928ca, #00dfd8, #ffb300)';
  band.style.borderTopColor = '#ffffff';
  band.style.borderBottomColor = '#ffffff';

  const textWrap = document.createElement('div');
  textWrap.className = 'mini-text';
  textWrap.style.fontFamily = FONT_STACKS.impact;

  const main = document.createElement('div');
  main.className = 'mini-main';
  main.textContent = 'SURPRISE ME';
  main.style.textShadow = '2px 2px 0 #000';

  const sub = document.createElement('div');
  sub.className = 'mini-sub';
  sub.textContent = 'RANDOM THEME';

  textWrap.append(main, sub);
  band.appendChild(textWrap);
  stage.appendChild(band);
  preview.appendChild(stage);

  const body = document.createElement('div');
  body.className = 'card-body';

  const titleRow = document.createElement('div');
  titleRow.className = 'card-title-row';
  const h = document.createElement('h3');
  h.textContent = 'Surprise me';
  titleRow.appendChild(h);

  if (isRandom) {
    const inUseBadge = document.createElement('span');
    inUseBadge.className = 'badge-in-use';
    inUseBadge.textContent = 'In use';
    titleRow.appendChild(inUseBadge);
  }

  const desc = document.createElement('p');
  desc.className = 'desc';
  desc.textContent = 'A different theme every time.';

  const tags = document.createElement('p');
  tags.className = 'tags';
  tags.textContent = 'random, shuffle, surprise';

  const actions = document.createElement('div');
  actions.className = 'actions';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = isRandom ? 'In use: Surprise me' : 'Use Surprise me';
  btn.setAttribute('aria-pressed', String(isRandom));
  btn.addEventListener('click', async () => {
    const nextMode = settings.themeMode === 'random' ? 'fixed' : 'random';
    settings = await saveSettings({ themeMode: nextMode });
    if ($('themeMode')) $('themeMode').value = nextMode;
    updateStickyBar();
    updateThemesSummary();
    renderGallery();
  });
  actions.appendChild(btn);

  body.append(titleRow, desc, tags, actions);
  card.append(preview, body);
  return card;
}

function renderTagFilters() {
  const container = $('themeTags');
  if (!container) return;
  container.replaceChildren();

  const filterTags = [
    'all',
    'custom',
    'anime',
    'vintage',
    'cyberpunk',
    'minimal',
    'arcade',
    'sports',
    'rpg',
    'scifi',
    'horror',
    'zen',
    'comedy',
    'hacker',
    'seasonal',
    'weather',
    'nature',
    'space',
    'city',
  ];

  for (const tag of filterTags) {
    const count = tag === 'all'
      ? themes.length
      : themes.filter((t) => Array.isArray(t.tags) && t.tags.includes(tag)).length;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tag-chip';
    const label = tag === 'all' ? 'All' : tag.charAt(0).toUpperCase() + tag.slice(1);
    btn.textContent = `${label} (${count})`;
    btn.setAttribute('aria-pressed', String(activeTag === tag));

    btn.addEventListener('click', () => {
      activeTag = tag;
      renderTagFilters();
      renderGallery();
    });
    container.appendChild(btn);
  }
}

function bindSearch() {
  const searchInput = $('themeSearch');
  const clearBtn = $('clearSearch');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    if (clearBtn) {
      if (searchQuery) clearBtn.classList.add('visible');
      else clearBtn.classList.remove('visible');
    }
    renderGallery();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      clearBtn.classList.remove('visible');
      searchInput.focus();
      renderGallery();
    });
  }
}

function renderGallery() {
  if (!hasRenderedThemes) return;
  const g = $('gallery');
  if (!g) return;
  g.replaceChildren();

  let list = themes;
  if (activeTag !== 'all') {
    list = list.filter((t) => Array.isArray(t.tags) && t.tags.includes(activeTag));
  }
  if (searchQuery) {
    list = list.filter((t) => {
      const inName = t.name.toLowerCase().includes(searchQuery);
      const inDesc = (t.description || '').toLowerCase().includes(searchQuery);
      const inTags = (t.tags || []).some((tag) => tag.toLowerCase().includes(searchQuery));
      return inName || inDesc || inTags;
    });
  }

  // Include Random Card if on "all" tag or if query matches 'random'
  if (activeTag === 'all' || 'random'.includes(searchQuery)) {
    g.appendChild(buildRandomCard());
  }

  if (list.length === 0) {
    const emptyNotice = document.createElement('p');
    emptyNotice.className = 'muted';
    emptyNotice.textContent = `No themes found matching "${searchQuery}". Try a different tag or query.`;
    g.appendChild(emptyNotice);
    return;
  }

  for (const t of list) {
    const card = document.createElement('div');
    const isWin = settings.acceptedThemeId === t.id && settings.themeMode === 'fixed';
    const isLoss = settings.rejectedThemeId === t.id && settings.themeMode === 'fixed';
    const isSelected = isWin || isLoss;
    card.className = 'card' + (isSelected ? ' active-win' : '');

    const mini = buildMiniaturePreview(t, 'accepted');

    const body = document.createElement('div');
    body.className = 'card-body';

    const titleRow = document.createElement('div');
    titleRow.className = 'card-title-row';
    const h = document.createElement('h3');
    h.textContent = t.name;
    titleRow.appendChild(h);

    const isNewTheme = Boolean(t.scene) || (Array.isArray(t.tags) && (t.tags.includes('city') || t.tags.includes('flagship')));
    if (isNewTheme) {
      const newBadge = document.createElement('span');
      newBadge.className = 'badge-new';
      newBadge.textContent = 'New';
      titleRow.appendChild(newBadge);
    }

    if (isSelected) {
      const inUseBadge = document.createElement('span');
      inUseBadge.className = 'badge-in-use';
      inUseBadge.textContent = 'In use';
      titleRow.appendChild(inUseBadge);
    }

    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = t.description || '';

    const tags = document.createElement('p');
    tags.className = 'tags';
    tags.textContent = (t.tags || []).join(', ');

    const actions = document.createElement('div');
    actions.className = 'actions';
    const btn = (label, fn, pressed, disabled = false, title = '', isPrimary = false) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (isPrimary) b.className = 'button play-btn';
      if (pressed !== undefined && !disabled) b.setAttribute('aria-pressed', String(pressed));
      if (disabled) {
        b.disabled = true;
        if (title) b.title = title;
      }
      b.addEventListener('click', fn);
      actions.appendChild(b);
    };

    btn('Preview win', () => preview(t, 'accepted'));
    btn('Preview loss', () => preview(t, 'rejected'));

    if (settings.separateWinLossThemes) {
      btn('Use for wins', async () => {
        settings = await saveSettings({ acceptedThemeId: t.id, themeMode: 'fixed' });
        if ($('themeMode')) $('themeMode').value = 'fixed';
        updateStickyBar();
        updateThemesSummary();
        renderGallery();
        renderVerdictOverrides();
      }, isWin);

      btn('Use for losses', async () => {
        settings = await saveSettings({ rejectedThemeId: t.id, themeMode: 'fixed' });
        if ($('themeMode')) $('themeMode').value = 'fixed';
        updateStickyBar();
        updateThemesSummary();
        renderGallery();
        renderVerdictOverrides();
      }, isLoss);
    } else {
      btn('Use this theme', async () => {
        settings = await saveSettings({
          acceptedThemeId: t.id,
          rejectedThemeId: t.id,
          themeMode: 'fixed',
        });
        if ($('themeMode')) $('themeMode').value = 'fixed';
        updateStickyBar();
        updateThemesSummary();
        renderGallery();
        renderVerdictOverrides();
      }, isSelected, false, '', true);
    }

    // Edit button for custom themes
    if (settings.customThemes?.some((ct) => ct.id === t.id)) {
      btn('Edit in Studio', () => {
        loadThemeIntoStudio(t.id);
        const studioEl = $('studio');
        if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    body.append(titleRow, desc, tags, actions);

    card.append(mini, body);
    g.appendChild(card);
  }
}

function preview(theme, side) {
  const view = side === 'accepted' ? SAMPLE : { ...SAMPLE, verdict: 'wrong_answer', verdictLabel: 'WRONG ANSWER', runtimePercentile: null };
  playSound(theme[side].sound, settings);
  play(side, theme[side], view, { settings, effects: [] });
}

// Per-verdict theme and sound mapping (Task 3)
const VERDICTS_TO_OVERRIDE = [
  { key: 'wrong_answer', label: 'Wrong Answer', code: 'Code 11 · Heavy slam' },
  { key: 'time_limit', label: 'Time Limit Exceeded', code: 'Code 14 · Clock-tick pulse' },
  { key: 'memory_limit', label: 'Memory Limit Exceeded', code: 'Code 12 · Overflow' },
  { key: 'runtime_error', label: 'Runtime Error', code: 'Code 15 · Red scanlines' },
  { key: 'compile_error', label: 'Compile Error', code: 'Code 20 · Glitch jitter' },
];

function renderVerdictOverrides() {
  const container = $('verdictGrid');
  if (!container) return;
  container.replaceChildren();

  const availableThemes = themes;
  const defaultRejectedTheme = themes.find((t) => t.id === settings.rejectedThemeId) || themes[0];

  for (const v of VERDICTS_TO_OVERRIDE) {
    const row = document.createElement('div');
    row.className = 'verdict-row';

    const badge = document.createElement('div');
    badge.className = 'verdict-badge';
    badge.textContent = v.label;
    const code = document.createElement('span');
    code.className = 'code';
    code.textContent = v.code;
    badge.appendChild(code);

    // Theme select
    const themeWrap = document.createElement('label');
    themeWrap.className = 'row stack';
    themeWrap.textContent = 'Theme:';
    const themeSel = document.createElement('select');
    themeSel.setAttribute('aria-label', `Theme override for ${v.label}`);

    const optDefTheme = document.createElement('option');
    optDefTheme.value = '';
    optDefTheme.textContent = `Default (${defaultRejectedTheme.name})`;
    themeSel.appendChild(optDefTheme);

    for (const t of availableThemes) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.name;
      themeSel.appendChild(opt);
    }
    themeSel.value = settings.verdictThemes?.[v.key] || '';
    themeSel.addEventListener('change', async (e) => {
      const patch = { ...(settings.verdictThemes || {}) };
      if (e.target.value) {
        patch[v.key] = e.target.value;
      } else {
        delete patch[v.key];
      }
      settings = await saveSettings({ verdictThemes: patch });
    });
    themeWrap.appendChild(themeSel);

    // Sound select
    const soundWrap = document.createElement('label');
    soundWrap.className = 'row stack';
    soundWrap.textContent = 'Sound:';
    const soundSel = document.createElement('select');
    soundSel.setAttribute('aria-label', `Sound override for ${v.label}`);

    const optDefSound = document.createElement('option');
    optDefSound.value = '';
    optDefSound.textContent = 'Default (Theme sound)';
    soundSel.appendChild(optDefSound);

    for (const snd of BUILTIN_SOUND_METADATA) {
      const opt = document.createElement('option');
      opt.value = `builtin:${snd.id}`;
      opt.textContent = `${snd.label} (${snd.category})`;
      soundSel.appendChild(opt);
    }
    soundSel.value = settings.verdictSounds?.[v.key] || '';
    soundSel.addEventListener('change', async (e) => {
      const patch = { ...(settings.verdictSounds || {}) };
      if (e.target.value) {
        patch[v.key] = e.target.value;
      } else {
        delete patch[v.key];
      }
      settings = await saveSettings({ verdictSounds: patch });
    });
    soundWrap.appendChild(soundSel);

    // Preview
    const actions = document.createElement('div');
    actions.className = 'actions';
    const btnPrev = document.createElement('button');
    btnPrev.type = 'button';
    btnPrev.textContent = 'Preview';
    btnPrev.addEventListener('click', () => {
      const theme = pickTheme(themes, settings, 'rejected', v.key);
      const soundOverride = settings.verdictSounds?.[v.key];
      const snd = soundOverride ? { sources: [soundOverride], volume: 1 } : theme.rejected.sound;
      playSound(snd, settings);

      const view = {
        ...SAMPLE,
        verdict: v.key,
        verdictLabel: v.label.toUpperCase(),
        runtimePercentile: null,
      };
      play('rejected', theme.rejected, view, { settings, effects: [] });
    });
    actions.appendChild(btnPrev);

    row.append(badge, themeWrap, soundWrap, actions);
    container.appendChild(row);
  }
}

// "Test it" Submission Simulator panel (Task 7)
function bindSimulator() {
  const btn = $('btnTestPlay');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const difficulty = $('testDifficulty').value;
    const verdict = $('testVerdict').value;

    const side = verdict === 'accepted' ? 'accepted' : 'rejected';
    const theme = pickTheme(themes, settings, side, verdict);
    if (!theme) return;

    const soundOverride = side !== 'accepted' && settings.verdictSounds?.[verdict];
    const soundToPlay = soundOverride
      ? { sources: [soundOverride], volume: 1 }
      : theme[side].sound;

    playSound(soundToPlay, settings);

    const view = {
      problem: 'Longest Substring Without Repeating Characters',
      difficulty,
      verdict,
      verdictLabel: verdict.toUpperCase().replace(/_/g, ' '),
      runtime: '3 ms',
      runtimePercentile: verdict === 'accepted' ? (difficulty === 'Hard' ? 99.8 : 96.5) : null,
      memoryPercentile: verdict === 'accepted' ? 82.4 : null,
      attempt: 1,
    };

    let voicePromise = null;
    if (settings.voiceEnabled && settings.voiceLayering !== 'sfx-only') {
      const pick = pickVoiceLine({
        personas,
        selectedIds: settings.voiceIds,
        mode: settings.voiceMode,
        side,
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

    await play(side, theme[side], view, { settings, effects: [], holdUntil: voicePromise });
  });
}

// --- Custom Strip Studio (Prompt 07) ---
let studioThemeId = 'new';
let studioSide = 'accepted';
let studioDraft = createBlankTheme();
let studioHistory = new HistoryStack(studioDraft);
let studioDebounceTimer = null;

function pushStudioHistoryDebounced() {
  clearTimeout(studioDebounceTimer);
  studioDebounceTimer = setTimeout(() => {
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  }, 300);
}

function updateStudioHistoryButtons() {
  const btnUndo = $('btnStudioUndo');
  const btnRedo = $('btnStudioRedo');
  if (btnUndo) btnUndo.disabled = !studioHistory.canUndo();
  if (btnRedo) btnRedo.disabled = !studioHistory.canRedo();
}

function updateStudioThemeSelect() {
  const sel = $('studioThemeSelect');
  if (!sel) return;
  sel.replaceChildren();

  const optNew = document.createElement('option');
  optNew.value = 'new';
  optNew.textContent = '+ Create New Theme';
  sel.appendChild(optNew);

  const customThemes = settings.customThemes || [];
  for (const ct of customThemes) {
    const opt = document.createElement('option');
    opt.value = ct.id;
    opt.textContent = ct.name;
    sel.appendChild(opt);
  }
  sel.value = studioThemeId;
}

function loadThemeIntoStudio(themeId) {
  if (themeId === 'new') {
    studioThemeId = 'new';
    studioDraft = createBlankTheme();
    studioHistory.reset(studioDraft);
  } else {
    const customList = settings.customThemes || [];
    const found = customList.find((t) => t.id === themeId);
    if (found) {
      studioThemeId = found.id;
      studioDraft = cloneTheme(found);
      studioHistory.reset(studioDraft);
    }
  }
  updateStudioThemeSelect();
  updateStudioUI();
}

function renderStudioLivePreview() {
  const wrap = $('studioLivePreview');
  if (!wrap) return;
  wrap.replaceChildren();

  const cfg = studioDraft[studioSide];
  const s = cfg.strip;

  // Stage
  const stage = document.createElement('div');
  stage.className = 'studio-stage-wrap';
  stage.style.position = 'absolute';
  stage.style.inset = '0';

  const sceneEngine = studioDraft.scene?.engine || studioDraft.scene?.id || (typeof studioDraft.scene === 'string' ? studioDraft.scene : null);
  if (sceneEngine && sceneEngine !== 'none') {
    stage.style.background = getScenePoster(sceneEngine);
  }

  // Speed lines
  if (s.speedLines) {
    const lines = document.createElement('div');
    lines.className = 'studio-lines-bg';
    stage.appendChild(lines);
  }

  // Band
  const band = document.createElement('div');
  band.className = 'studio-band-el';
  band.style.background = buildBackground(s.background);
  const accent = safeColor(s.accentColor, '#ffffff');
  band.style.setProperty('--accent', accent);
  band.style.borderTopColor = accent;
  band.style.borderBottomColor = accent;

  // Stripes
  const stTop = document.createElement('div');
  stTop.className = 'studio-stripe-top-el';
  stTop.style.setProperty('--accent', accent);
  const stBot = document.createElement('div');
  stBot.className = 'studio-stripe-bottom-el';
  stBot.style.setProperty('--accent', accent);
  band.append(stTop, stBot);

  // Halftone
  const halftone = document.createElement('div');
  halftone.className = 'studio-halftone-el';
  band.appendChild(halftone);

  // Artwork
  if (s.image?.src) {
    resolveAssetUrl(s.image.src).then((url) => {
      if (url && wrap.isConnected) {
        const img = document.createElement('img');
        img.className = `studio-art-el ${s.image.position === 'left' ? 'left' : 'right'}`;
        img.src = url;
        img.alt = 'Theme artwork';
        band.appendChild(img);
      }
    });
  }

  // Text
  const textWrap = document.createElement('div');
  textWrap.className = 'studio-text-el';
  textWrap.style.fontFamily = FONT_STACKS[s.text.font || 'impact'] || FONT_STACKS.impact;

  const main = document.createElement('div');
  main.className = 'studio-main-text-el';
  main.style.color = safeColor(s.text.color, '#ffffff');
  main.style.setProperty('--accent', accent);
  main.textContent = fillTemplate(s.text.main || 'OK', SAMPLE);

  const sub = document.createElement('div');
  sub.className = 'studio-sub-text-el';
  const subTpl = s.text.sub || s.text.subFallback || (studioSide === 'accepted' ? 'ACCEPTED' : 'REJECTED');
  sub.textContent = fillTemplate(subTpl, SAMPLE);

  textWrap.append(main, sub);
  band.appendChild(textWrap);
  stage.appendChild(band);
  wrap.appendChild(stage);

  // Update cut-out art preview card
  const artThumb = $('studioArtThumb');
  const btnRemoveArt = $('btnStudioRemoveArt');
  if (artThumb) {
    artThumb.replaceChildren();
    if (s.image?.src) {
      resolveAssetUrl(s.image.src).then((url) => {
        if (url && artThumb.isConnected) {
          const img = document.createElement('img');
          img.src = url;
          img.alt = 'Artwork thumbnail';
          artThumb.appendChild(img);
        }
      });
      if (btnRemoveArt) btnRemoveArt.style.display = 'inline-block';
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'muted';
      placeholder.textContent = 'No artwork attached';
      artThumb.appendChild(placeholder);
      if (btnRemoveArt) btnRemoveArt.style.display = 'none';
    }
  }
}

function renderColorStops() {
  const container = $('stopsContainer');
  if (!container) return;
  container.replaceChildren();

  const cfg = studioDraft[studioSide];
  if (!Array.isArray(cfg.strip.background.stops)) {
    cfg.strip.background.stops = ['#ff2e63', '#ff9a3c'];
  }
  const stops = cfg.strip.background.stops;

  stops.forEach((stopColor, idx) => {
    const row = document.createElement('div');
    row.className = 'stop-row';

    const lbl = document.createElement('span');
    lbl.className = 'stop-label';
    lbl.textContent = `Stop ${idx + 1}:`;

    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = safeColor(stopColor, '#ffffff');

    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.value = stopColor;
    hexInput.style.maxWidth = '90px';

    picker.addEventListener('input', (e) => {
      stops[idx] = e.target.value;
      hexInput.value = e.target.value;
      renderStudioLivePreview();
      pushStudioHistoryDebounced();
    });

    hexInput.addEventListener('change', (e) => {
      const val = safeColor(e.target.value.trim(), stops[idx]);
      stops[idx] = val;
      picker.value = val;
      hexInput.value = val;
      renderStudioLivePreview();
      studioHistory.push(studioDraft);
      updateStudioHistoryButtons();
    });

    row.append(lbl, picker, hexInput);

    if (stops.length > 2) {
      const btnRemove = document.createElement('button');
      btnRemove.type = 'button';
      btnRemove.className = 'button danger small';
      btnRemove.textContent = '✕';
      btnRemove.title = 'Remove stop';
      btnRemove.addEventListener('click', () => {
        stops.splice(idx, 1);
        renderColorStops();
        renderStudioLivePreview();
        studioHistory.push(studioDraft);
        updateStudioHistoryButtons();
      });
      row.appendChild(btnRemove);
    }

    container.appendChild(row);
  });

  const btnAdd = $('btnAddStop');
  if (btnAdd) {
    btnAdd.disabled = stops.length >= 4;
  }
}

// Helper to convert AudioBuffer into a WAV Blob (auto-trimmed to maxSeconds)
function audioBufferToWavBlob(audioBuffer, maxSeconds = 6.0) {
  const numChannels = Math.min(audioBuffer.numberOfChannels, 2);
  const sampleRate = audioBuffer.sampleRate;
  const duration = Math.min(audioBuffer.duration, maxSeconds);
  const length = Math.floor(duration * sampleRate);
  const buffer = new ArrayBuffer(44 + length * numChannels * 2);
  const view = new DataView(buffer);

  const writeString = (offset, string) => {
    for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * numChannels * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, 'data');
  view.setUint32(40, length * numChannels * 2, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(channel)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([view], { type: 'audio/wav' });
}

const VOICE_CATEGORIES = [
  { id: 'accepted', label: 'Accepted (Win)', desc: 'Spoken on victory. Primary fallback for all win scenarios.', side: 'accepted' },
  { id: 'first_try', label: 'First Try Win', desc: 'Solved on the very first submission attempt.', side: 'accepted' },
  { id: 'hard', label: 'Hard Difficulty Win', desc: 'Solved a problem rated Hard.', side: 'accepted' },
  { id: 'combo_5', label: 'Combo x5 (5 Streak)', desc: 'Streak reached 5 consecutive solves.', side: 'accepted' },
  { id: 'combo_10', label: 'Combo x10 (10 Streak)', desc: 'Streak reached 10 consecutive solves.', side: 'accepted' },
  { id: 'combo_20', label: 'Combo x20 (20 Streak)', desc: 'Streak reached 20 consecutive solves.', side: 'accepted' },
  { id: 'level_up', label: 'Level Up', desc: 'Spoken when the player reaches a new level.', side: 'accepted' },
  { id: 'rank_up', label: 'Rank Up', desc: 'Spoken when the player ascends to a higher title rank.', side: 'accepted' },
  { id: 'wrong_answer', label: 'Wrong Answer', desc: 'Spoken on defeat. Primary fallback for error verdicts.', side: 'rejected' },
  { id: 'time_limit', label: 'Time Limit Exceeded', desc: 'Solution took too long to execute.', side: 'rejected' },
  { id: 'memory_limit', label: 'Memory Limit Exceeded', desc: 'Solution exceeded heap limit.', side: 'rejected' },
  { id: 'runtime_error', label: 'Runtime Error', desc: 'Exception or crash during execution.', side: 'rejected' },
  { id: 'compile_error', label: 'Compile Error', desc: 'Syntax or build error.', side: 'rejected' },
  { id: 'mercy', label: 'Mercy Encouragement', desc: 'Spoken when player hits 5 consecutive failures.', side: 'rejected' },
];

let studioVoiceId = 'new';
let studioVoiceDraft = createBlankPersona('custom-voice', 'My Custom Voice');
let activeLineTarget = null; // { category, index }

function loadVoiceIntoStudio(personaId) {
  if (personaId === 'new') {
    studioVoiceId = 'new';
    studioVoiceDraft = createBlankPersona('custom-voice', 'My Custom Voice');
  } else {
    const customList = settings.customPersonas || [];
    const found = customList.find((p) => p.id === personaId);
    if (found) {
      studioVoiceId = found.id;
      studioVoiceDraft = JSON.parse(JSON.stringify(found));
    }
  }
  updateStudioVoiceSelect();
  updateStudioVoiceUI();
}

function updateStudioVoiceSelect() {
  const sel = $('studioVoiceSelect');
  if (!sel) return;
  sel.replaceChildren();
  const optNew = document.createElement('option');
  optNew.value = 'new';
  optNew.textContent = '+ Create New Persona';
  sel.appendChild(optNew);

  const customList = settings.customPersonas || [];
  for (const cp of customList) {
    const opt = document.createElement('option');
    opt.value = cp.id;
    opt.textContent = cp.name;
    sel.appendChild(opt);
  }
  sel.value = studioVoiceId;
}

function updateStudioVoiceUI() {
  if (!$('studioVoicePanel')) return;

  $('voiceName').value = studioVoiceDraft.name || '';
  $('voiceDesc').value = studioVoiceDraft.description || '';
  $('voiceGender').value = studioVoiceDraft.gender || 'female';

  const ttsLang = studioVoiceDraft.tts?.lang || 'en-US';
  const knownLangs = ['en-US', 'en-GB', 'ja-JP', 'ko-KR', 'es-ES', 'fr-FR', 'hi-IN', 'ta-IN', 'kn-IN', 'de-DE', 'zh-CN'];
  if (knownLangs.includes(ttsLang)) {
    $('voiceLanguage').value = ttsLang;
    $('voiceCustomLangWrap').style.display = 'none';
  } else {
    $('voiceLanguage').value = 'custom';
    $('voiceCustomLangWrap').style.display = 'block';
    $('voiceCustomLang').value = ttsLang;
  }

  $('voiceStyle').value = studioVoiceDraft.style || 'energetic';
  $('voiceTags').value = (studioVoiceDraft.tags || []).join(', ');

  const pitch = studioVoiceDraft.tts?.pitch ?? 1.0;
  const rate = studioVoiceDraft.tts?.rate ?? 1.0;
  $('voicePitchSlider').value = pitch;
  $('voicePitchDisplay').textContent = Number(pitch).toFixed(2);
  $('voiceRateSlider').value = rate;
  $('voiceRateDisplay').textContent = Number(rate).toFixed(2);

  matchedVoiceName({ lang: ttsLang, gender: studioVoiceDraft.gender, localOnly: settings.voiceLocalOnly }).then((vName) => {
    $('voiceSampleStatus').textContent = vName ? `Matched: ${vName}` : 'Note: No local voice found for this language';
  });

  renderVoiceCategories();
}

function renderVoiceCategories() {
  const container = $('voiceCategoriesContainer');
  if (!container) return;
  container.replaceChildren();

  if (!studioVoiceDraft.lines) studioVoiceDraft.lines = {};

  for (const cat of VOICE_CATEGORIES) {
    const lines = studioVoiceDraft.lines[cat.id] || [];
    const count = lines.length;

    const card = document.createElement('div');
    card.className = 'voice-category-card';

    // Header
    const header = document.createElement('div');
    header.className = 'voice-category-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'voice-category-title-wrap';

    const title = document.createElement('strong');
    title.textContent = cat.label;

    const badge = document.createElement('span');
    badge.className = `cat-fallback-badge ${count > 0 ? 'active-lines' : ''}`;
    if (count > 0) {
      badge.textContent = `${count} ${count === 1 ? 'line' : 'lines'}`;
    } else if (cat.id === 'accepted') {
      badge.textContent = 'Required / Base Win';
    } else if (cat.id === 'wrong_answer') {
      badge.textContent = 'Required / Base Loss';
    } else {
      badge.textContent = cat.side === 'accepted' ? 'Empty — falls back to Accepted' : 'Empty — falls back to Wrong Answer';
    }

    titleWrap.append(title, badge);

    const btnAdd = document.createElement('button');
    btnAdd.type = 'button';
    btnAdd.className = 'button small';
    btnAdd.textContent = '+ Add Line';
    btnAdd.addEventListener('click', () => {
      if (!studioVoiceDraft.lines[cat.id]) studioVoiceDraft.lines[cat.id] = [];
      studioVoiceDraft.lines[cat.id].push({
        id: `${studioVoiceDraft.id || 'voice'}-${cat.id}-${Date.now().toString(36)}`,
        text: '',
      });
      renderVoiceCategories();
    });

    header.append(titleWrap, btnAdd);

    const desc = document.createElement('p');
    desc.className = 'muted small-note';
    desc.textContent = cat.desc;

    card.append(header, desc);

    // Lines list
    if (count > 0) {
      const list = document.createElement('div');
      list.className = 'voice-lines-list';

      lines.forEach((line, idx) => {
        const item = document.createElement('div');
        item.className = 'voice-line-item';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'voice-line-input';
        input.placeholder = line.src ? 'Audio transcript / fallback text' : 'Spoken text line (max 120 chars)';
        input.maxLength = 120;
        input.value = line.text || '';
        input.addEventListener('input', (e) => {
          line.text = e.target.value;
        });

        const actions = document.createElement('div');
        actions.className = 'voice-line-actions';

        // Play button
        const btnPlay = document.createElement('button');
        btnPlay.type = 'button';
        btnPlay.className = 'button small';
        btnPlay.textContent = 'Play';
        btnPlay.addEventListener('click', async () => {
          if (line.src) {
            const url = await resolveAssetUrl(line.src);
            if (url) {
              const a = new Audio(url);
              a.volume = settings.voiceVolume ?? 1;
              a.play().catch(() => {});
            }
          } else if (line.text && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(line.text);
            const lang = studioVoiceDraft.tts?.lang || 'en-US';
            u.lang = lang;
            u.pitch = studioVoiceDraft.tts?.pitch ?? 1.0;
            u.rate = studioVoiceDraft.tts?.rate ?? 1.0;
            const voices = window.speechSynthesis.getVoices();
            const v = pickVoice(voices, { lang, gender: studioVoiceDraft.gender, localOnly: settings.voiceLocalOnly });
            if (v) u.voice = v;
            window.speechSynthesis.speak(u);
          }
        });
        actions.appendChild(btnPlay);

        // Upload / Mic / Remove Audio controls
        if (line.src) {
          const badgeAudio = document.createElement('span');
          badgeAudio.className = 'line-audio-badge';
          badgeAudio.textContent = 'Clip';

          const btnRemoveAudio = document.createElement('button');
          btnRemoveAudio.type = 'button';
          btnRemoveAudio.className = 'button small danger';
          btnRemoveAudio.textContent = 'Remove Audio';
          btnRemoveAudio.addEventListener('click', async () => {
            if (line.src.startsWith('idb:')) {
              await deleteAsset(line.src);
            }
            delete line.src;
            renderVoiceCategories();
          });

          actions.append(badgeAudio, btnRemoveAudio);
        } else {
          // Upload audio file button (max 3 MB, auto-trimmed to 6s)
          const btnUpload = document.createElement('button');
          btnUpload.type = 'button';
          btnUpload.className = 'button small';
          btnUpload.textContent = 'Upload Clip';
          btnUpload.title = 'Upload audio file (max 3 MB, auto-trimmed to 6s)';
          btnUpload.addEventListener('click', () => {
            activeLineTarget = { category: cat.id, index: idx };
            $('fileLineAudio')?.click();
          });

          // Record mic button (max 6s)
          const btnMic = document.createElement('button');
          btnMic.type = 'button';
          btnMic.className = 'button small';
          btnMic.textContent = 'Record Mic';
          btnMic.title = 'Record audio clip using microphone (up to 6s)';
          btnMic.addEventListener('click', () => {
            recordLineMic(cat.id, idx, btnMic);
          });

          actions.append(btnUpload, btnMic);
        }

        // Delete line button
        const btnDelete = document.createElement('button');
        btnDelete.type = 'button';
        btnDelete.className = 'button small danger';
        btnDelete.textContent = 'Delete';
        btnDelete.title = 'Delete line';
        btnDelete.addEventListener('click', async () => {
          if (line.src?.startsWith('idb:')) {
            await deleteAsset(line.src);
          }
          studioVoiceDraft.lines[cat.id].splice(idx, 1);
          renderVoiceCategories();
        });
        actions.appendChild(btnDelete);

        item.append(input, actions);
        list.appendChild(item);
      });

      card.appendChild(list);
    }

    container.appendChild(card);
  }
}

async function recordLineMic(catId, lineIdx, btnEl) {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
    const mediaRecorder = new MediaRecorder(stream);
    const chunks = [];
    const origText = btnEl.textContent;

    btnEl.textContent = 'Stop';
    btnEl.classList.add('danger');

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    let timer = null;
    const stopRecording = () => {
      if (timer) clearTimeout(timer);
      if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      stream.getTracks().forEach((t) => t.stop());
      btnEl.textContent = origText;
      btnEl.classList.remove('danger');
    };

    timer = setTimeout(stopRecording, 6000);

    btnEl.onclick = (e) => {
      e.stopPropagation();
      stopRecording();
    };

    mediaRecorder.onstop = async () => {
      if (chunks.length > 0) {
        const blob = new Blob(chunks, { type: mimeType });
        const ref = await putAsset(blob);
        const line = studioVoiceDraft.lines[catId]?.[lineIdx];
        if (line) {
          line.src = ref;
          if (!line.text) line.text = 'Microphone recording';
          renderVoiceCategories();
        }
      }
    };

    mediaRecorder.start();
  } catch (err) {
    alert(`Could not access microphone: ${err.message}. Please allow microphone permission when prompted.`);
  }
}

function updateStudioUI() {
  if (studioSide === 'voice') {
    if ($('studioThemeActions')) $('studioThemeActions').style.display = 'none';
    if ($('studioMetaBar')) $('studioMetaBar').style.display = 'none';
    if ($('studioHistoryTools')) $('studioHistoryTools').style.display = 'none';
    const layout = document.querySelector('.studio-layout');
    if (layout) layout.style.display = 'none';

    if ($('studioVoiceActions')) $('studioVoiceActions').style.display = 'flex';
    if ($('studioVoicePanel')) $('studioVoicePanel').style.display = 'flex';
    $('tabAccepted')?.classList.remove('active');
    $('tabAccepted')?.setAttribute('aria-selected', 'false');
    $('tabRejected')?.classList.remove('active');
    $('tabRejected')?.setAttribute('aria-selected', 'false');
    $('tabVoice')?.classList.add('active');
    $('tabVoice')?.setAttribute('aria-selected', 'true');

    updateStudioVoiceUI();
    return;
  }

  if ($('studioThemeActions')) $('studioThemeActions').style.display = 'flex';
  if ($('studioMetaBar')) $('studioMetaBar').style.display = 'flex';
  if ($('studioHistoryTools')) $('studioHistoryTools').style.display = 'flex';
  const layout = document.querySelector('.studio-layout');
  if (layout) layout.style.display = 'grid';

  if ($('studioVoiceActions')) $('studioVoiceActions').style.display = 'none';
  if ($('studioVoicePanel')) $('studioVoicePanel').style.display = 'none';
  $('tabVoice')?.classList.remove('active');
  $('tabVoice')?.setAttribute('aria-selected', 'false');

  const cfg = studioDraft[studioSide];
  const s = cfg.strip;

  // Metadata
  $('studioName').value = studioDraft.name || '';
  $('studioDesc').value = studioDraft.description || '';
  $('studioTags').value = (studioDraft.tags || []).join(', ');

  // Tabs
  $('tabAccepted').classList.toggle('active', studioSide === 'accepted');
  $('tabAccepted').setAttribute('aria-selected', String(studioSide === 'accepted'));
  $('tabRejected').classList.toggle('active', studioSide === 'rejected');
  $('tabRejected').setAttribute('aria-selected', String(studioSide === 'rejected'));
  $('previewSideLabel').textContent = studioSide.toUpperCase();

  // Background
  const isGradient = s.background?.type !== 'solid';
  $('bgTypeGradient').checked = isGradient;
  $('bgTypeSolid').checked = !isGradient;
  $('gradientControls').style.display = isGradient ? 'flex' : 'none';
  $('solidControls').style.display = !isGradient ? 'flex' : 'none';

  if (isGradient) {
    const angle = s.background?.angle ?? 90;
    $('gradientAngle').value = angle;
    $('angleValueDisplay').textContent = `${angle}°`;
    renderColorStops();
  } else {
    const val = s.background?.value || '#111111';
    $('solidColorPicker').value = safeColor(val, '#111111');
    $('solidColorHex').value = val;
  }

  // Text
  $('studioMainText').value = s.text?.main || '';
  $('studioSubText').value = s.text?.sub || '';
  $('textColorPicker').value = safeColor(s.text?.color, '#ffffff');
  $('textColorHex').value = s.text?.color || '#ffffff';
  $('studioFont').value = s.text?.font || 'impact';

  // Accents
  $('accentColorPicker').value = safeColor(s.accentColor, '#ffffff');
  $('accentColorHex').value = s.accentColor || '#ffffff';
  $('studioSpeedLines').checked = !!s.speedLines;

  // Tint
  const tint = cfg.overlay?.tint || 'rgba(0,0,0,0.45)';
  const rgbaMatch = tint.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbaMatch) {
    const r = parseInt(rgbaMatch[1], 10).toString(16).padStart(2, '0');
    const g = parseInt(rgbaMatch[2], 10).toString(16).padStart(2, '0');
    const b = parseInt(rgbaMatch[3], 10).toString(16).padStart(2, '0');
    $('tintColorPicker').value = `#${r}${g}${b}`;
    $('tintOpacitySlider').value = rgbaMatch[4] != null ? parseFloat(rgbaMatch[4]) : 0.45;
  }

  // Artwork
  $('studioArtPosition').value = s.image?.position || 'right';

  // Background Scene
  if ($('studioSceneSelect')) {
    const sceneVal = studioDraft.scene?.engine || studioDraft.scene?.id || (typeof studioDraft.scene === 'string' ? studioDraft.scene : 'none');
    $('studioSceneSelect').value = sceneVal || 'none';
  }

  // Sound Pool & Custom Audio
  renderStudioSoundPool();
  renderCustomAudioList();

  updateStudioHistoryButtons();
  renderStudioLivePreview();
}

function drawWaveform(canvas, peaks, startRatio = 0, endRatio = 1) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Background
  ctx.fillStyle = '#090a10';
  ctx.fillRect(0, 0, w, h);

  // Center guideline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  if (!Array.isArray(peaks) || !peaks.length) return;

  const barWidth = w / peaks.length;
  for (let i = 0; i < peaks.length; i++) {
    const x = i * barWidth;
    const peak = peaks[i];
    const barHeight = Math.max(2, peak * (h - 10));
    const y = (h - barHeight) / 2;

    const ratio = i / peaks.length;
    const inSelection = ratio >= startRatio && ratio <= endRatio;

    ctx.fillStyle = inSelection ? '#1f4bff' : 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(x, y, Math.max(1, barWidth - 1), barHeight);
  }

  // Draw start marker
  const startX = Math.max(0, Math.min(w, startRatio * w));
  ctx.strokeStyle = '#00e676';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(startX, 0);
  ctx.lineTo(startX, h);
  ctx.stroke();

  // Draw end marker
  const endX = Math.max(0, Math.min(w, endRatio * w));
  ctx.strokeStyle = '#ff2e63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(endX, 0);
  ctx.lineTo(endX, h);
  ctx.stroke();
}

function renderStudioSoundPool() {
  const container = $('studioSoundPool');
  if (!container) return;
  container.replaceChildren();

  const lbl = $('soundSideLabel');
  if (lbl) lbl.textContent = studioSide.toUpperCase();

  const cfg = studioDraft[studioSide];
  if (!cfg.sound) cfg.sound = { sources: [], volume: 1 };
  if (!Array.isArray(cfg.sound.sources)) {
    cfg.sound.sources = [studioSide === 'accepted' ? 'builtin:victory-rise' : 'builtin:defeat-down'];
  }
  const sources = cfg.sound.sources;

  if (sources.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'muted small-note';
    emptyMsg.textContent = 'No sound sources in pool. Add one below.';
    container.appendChild(emptyMsg);
    return;
  }

  sources.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'sound-pool-item';
    row.draggable = true;
    row.setAttribute('data-index', String(idx));

    let type = 'builtin';
    let label = '';
    let meta = '';
    const srcRef = typeof item === 'object' ? item?.src : item;

    if (typeof item === 'string') {
      if (item.startsWith('builtin:')) {
        type = 'builtin';
        const id = item.slice(8);
        const metaObj = BUILTIN_SOUND_METADATA.find((s) => s.id === id);
        label = metaObj ? metaObj.label : id;
      } else if (item.startsWith('tts:')) {
        type = 'tts';
        label = `"${item.slice(4)}"`;
      } else {
        type = 'custom';
        const cs = (settings.customSounds || []).find((s) => s.ref === item);
        label = cs ? cs.name : 'Custom Audio';
      }
    } else if (typeof item === 'object' && item !== null) {
      if (item.src?.startsWith('builtin:')) {
        type = 'builtin';
        const id = item.src.slice(8);
        const metaObj = BUILTIN_SOUND_METADATA.find((s) => s.id === id);
        label = metaObj ? metaObj.label : id;
      } else if (item.src?.startsWith('tts:')) {
        type = 'tts';
        label = `"${item.src.slice(4)}"`;
      } else {
        type = 'custom';
        const cs = (settings.customSounds || []).find((s) => s.ref === item.src);
        label = cs ? cs.name : 'Custom Audio';
      }
      const parts = [];
      if (typeof item.start === 'number' || typeof item.end === 'number') {
        const st = (item.start ?? 0).toFixed(1);
        const en = item.end != null ? `${item.end.toFixed(1)}s` : 'end';
        parts.push(`${st}s - ${en}`);
      }
      if (typeof item.volume === 'number' && item.volume !== 1) {
        parts.push(`vol: ${Math.round(item.volume * 100)}%`);
      }
      if (parts.length) meta = `[${parts.join(', ')}]`;
    }

    const left = document.createElement('div');
    left.className = 'sound-item-left';

    const handle = document.createElement('span');
    handle.className = 'drag-handle';
    handle.title = 'Drag to reorder';
    handle.textContent = '::';

    const badge = document.createElement('span');
    badge.className = `sound-type-badge badge-${type}`;
    badge.textContent = type;

    const titleEl = document.createElement('span');
    titleEl.className = 'sound-item-title';
    titleEl.textContent = label;

    left.append(handle, badge, titleEl);
    if (meta) {
      const metaEl = document.createElement('span');
      metaEl.className = 'sound-item-meta';
      metaEl.textContent = meta;
      left.appendChild(metaEl);
    }

    const actions = document.createElement('div');
    actions.className = 'sound-item-actions';

    // Preview
    const btnPlay = document.createElement('button');
    btnPlay.type = 'button';
    btnPlay.className = 'button small';
    btnPlay.textContent = 'Play';
    btnPlay.title = 'Preview this sound';
    btnPlay.addEventListener('click', () => {
      playSound({ sources: [item], volume: 1 }, settings);
    });

    // Move Up
    const btnUp = document.createElement('button');
    btnUp.type = 'button';
    btnUp.className = 'button small';
    btnUp.textContent = '▲';
    btnUp.title = 'Move up in pool';
    btnUp.disabled = idx === 0;
    btnUp.addEventListener('click', () => {
      if (idx > 0) {
        const temp = sources[idx - 1];
        sources[idx - 1] = sources[idx];
        sources[idx] = temp;
        renderStudioSoundPool();
        pushStudioHistoryDebounced();
      }
    });

    // Move Down
    const btnDown = document.createElement('button');
    btnDown.type = 'button';
    btnDown.className = 'button small';
    btnDown.textContent = '▼';
    btnDown.title = 'Move down in pool';
    btnDown.disabled = idx === sources.length - 1;
    btnDown.addEventListener('click', () => {
      if (idx < sources.length - 1) {
        const temp = sources[idx + 1];
        sources[idx + 1] = sources[idx];
        sources[idx] = temp;
        renderStudioSoundPool();
        pushStudioHistoryDebounced();
      }
    });

    // Trim / Tune button (for custom sounds)
    let btnTrim = null;
    if (type === 'custom' || (typeof item === 'object' && item.src?.startsWith('idb:'))) {
      const cs = (settings.customSounds || []).find((s) => s.ref === srcRef);
      if (cs) {
        btnTrim = document.createElement('button');
        btnTrim.type = 'button';
        btnTrim.className = 'button small';
        btnTrim.textContent = 'Trim';
        btnTrim.title = 'Trim / Tune this sound';
        btnTrim.addEventListener('click', () => {
          openTrimModal(cs, idx);
        });
      }
    }

    // Remove
    const btnRemove = document.createElement('button');
    btnRemove.type = 'button';
    btnRemove.className = 'button danger small';
    btnRemove.textContent = '✕';
    btnRemove.title = 'Remove from pool';
    btnRemove.addEventListener('click', () => {
      if (sources.length === 1) {
        if (!confirm('This is the last sound in the pool. Removing it will reset to default. Proceed?')) return;
        sources[0] = studioSide === 'accepted' ? 'builtin:victory-rise' : 'builtin:defeat-down';
      } else {
        sources.splice(idx, 1);
      }
      renderStudioSoundPool();
      pushStudioHistoryDebounced();
    });

    actions.append(btnPlay);
    if (btnTrim) actions.append(btnTrim);
    actions.append(btnUp, btnDown, btnRemove);
    row.append(left, actions);

    // Drag-and-drop reorder
    row.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', String(idx));
      e.dataTransfer.effectAllowed = 'move';
    });

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      row.classList.add('drag-over');
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('drag-over');
    });

    row.addEventListener('drop', (e) => {
      e.preventDefault();
      row.classList.remove('drag-over');
      const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
      if (!Number.isNaN(fromIdx) && fromIdx !== idx && fromIdx >= 0 && fromIdx < sources.length) {
        const [moved] = sources.splice(fromIdx, 1);
        sources.splice(idx, 0, moved);
        renderStudioSoundPool();
        pushStudioHistoryDebounced();
      }
    });

    container.appendChild(row);
  });
}

function renderCustomAudioList() {
  const list = $('customAudioList');
  const selectAdd = $('selectAddCustom');
  if (!list) return;
  list.replaceChildren();

  const customSounds = settings.customSounds || [];

  // Update select dropdown
  if (selectAdd) {
    selectAdd.replaceChildren();
    if (customSounds.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '-- No custom sounds yet --';
      selectAdd.appendChild(opt);
    } else {
      customSounds.forEach((snd) => {
        const opt = document.createElement('option');
        opt.value = snd.ref;
        opt.textContent = `${snd.name} (${(snd.duration || 0).toFixed(1)}s)`;
        selectAdd.appendChild(opt);
      });
    }
  }

  if (customSounds.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'muted small-note';
    emptyMsg.textContent = 'No custom sounds uploaded or recorded yet.';
    list.appendChild(emptyMsg);
    return;
  }

  customSounds.forEach((snd) => {
    const card = document.createElement('div');
    card.className = 'custom-sound-card';

    const info = document.createElement('div');
    info.className = 'custom-sound-info';

    const nameEl = document.createElement('span');
    nameEl.className = 'custom-sound-name';
    nameEl.textContent = snd.name;

    const btnRename = document.createElement('button');
    btnRename.type = 'button';
    btnRename.className = 'button small';
    btnRename.style.padding = '1px 5px';
    btnRename.style.fontSize = '11px';
    btnRename.textContent = 'Rename';
    btnRename.title = 'Rename this sound';
    btnRename.addEventListener('click', async () => {
      const newName = prompt('Enter new sound name:', snd.name);
      if (newName && newName.trim() && newName.trim() !== snd.name) {
        snd.name = newName.trim();
        settings = await saveSettings({ customSounds: settings.customSounds });
        renderCustomAudioList();
        renderStudioSoundPool();
      }
    });
    nameEl.appendChild(btnRename);

    const metaEl = document.createElement('div');
    metaEl.className = 'custom-sound-meta';

    const dur = document.createElement('span');
    dur.textContent = `${(snd.duration || 0).toFixed(1)}s`;
    metaEl.appendChild(dur);

    const isLoud = isLoudAudio(snd.peak);
    const badge = document.createElement('span');
    badge.className = `loudness-badge ${isLoud ? 'loud' : 'safe'}`;
    const peakPct = Math.round((snd.peak || 0) * 100);
    badge.textContent = isLoud ? `Peak ${peakPct}% (Loud)` : `Peak ${peakPct}%`;
    metaEl.appendChild(badge);

    info.append(nameEl, metaEl);

    const actions = document.createElement('div');
    actions.className = 'custom-sound-actions';

    // Play
    const btnPlay = document.createElement('button');
    btnPlay.type = 'button';
    btnPlay.className = 'button small';
    btnPlay.textContent = 'Play';
    btnPlay.title = 'Play full audio';
    btnPlay.addEventListener('click', () => {
      playSound({ sources: [snd.ref], volume: 1 }, settings);
    });

    // Trim & Tune
    const btnTrim = document.createElement('button');
    btnTrim.type = 'button';
    btnTrim.className = 'button small';
    btnTrim.textContent = 'Trim & Tune';
    btnTrim.title = 'Trim start/end, adjust volume, or auto-normalize';
    btnTrim.addEventListener('click', () => {
      openTrimModal(snd, null);
    });

    // Add to pool
    const btnAdd = document.createElement('button');
    btnAdd.type = 'button';
    btnAdd.className = 'button small';
    btnAdd.textContent = '+ Add to Pool';
    btnAdd.title = 'Add this sound to the active theme pool';
    btnAdd.addEventListener('click', () => {
      const cfg = studioDraft[studioSide];
      if (!Array.isArray(cfg.sound.sources)) cfg.sound.sources = [];
      cfg.sound.sources.push(snd.ref);
      renderStudioSoundPool();
      pushStudioHistoryDebounced();
      const statusEl = $('studioStatus');
      if (statusEl) statusEl.textContent = `Added "${snd.name}" to ${studioSide} pool.`;
    });

    // Delete
    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'button danger small';
    btnDel.textContent = 'Delete';
    btnDel.title = 'Delete sound permanently';
    btnDel.addEventListener('click', async () => {
      if (!confirm(`Delete custom sound "${snd.name}"? This removes it and cleans up theme references.`)) return;

      await deleteAsset(snd.ref);

      // Clean up references in all custom themes
      const cleanedCustomThemes = cleanThemeSoundReferences(settings.customThemes, snd.ref);
      const [cleanedDraft] = cleanThemeSoundReferences([studioDraft], snd.ref);
      studioDraft = cleanedDraft;

      // Remove from settings.customSounds
      const nextSounds = (settings.customSounds || []).filter((s) => s.id !== snd.id);
      settings = await saveSettings({
        customThemes: cleanedCustomThemes,
        customSounds: nextSounds,
      });

      renderCustomAudioList();
      renderStudioSoundPool();
      const statusEl = $('studioStatus');
      if (statusEl) statusEl.textContent = `Deleted custom sound "${snd.name}".`;
    });

    actions.append(btnPlay, btnTrim, btnAdd, btnDel);
    card.append(info, actions);
    list.appendChild(card);
  });
}

async function handleAudioUploadFile(file) {
  if (!file) return;
  const alertEl = $('audioErrorAlert');
  if (alertEl) alertEl.style.display = 'none';

  try {
    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      throw new Error(`File "${file.name}" exceeds the 5 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
    }

    const validExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.webm'];
    const hasValidExt = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    const hasValidMime = file.type?.startsWith('audio/');
    if (!hasValidExt && !hasValidMime) {
      throw new Error(`Unsupported audio format for "${file.name}". Please upload an MP3, WAV, OGG, or M4A file.`);
    }

    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let audioBuffer;
    try {
      audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    } finally {
      try { await audioCtx.close(); } catch { /* ignore */ }
    }

    const channelData = audioBuffer.getChannelData(0);
    const duration = Math.round(audioBuffer.duration * 100) / 100;
    const peak = calcPeakLoudness(channelData);
    const waveform = calcAudioPeaks(channelData, 120);

    const ref = await putAsset(file);

    const newSound = {
      id: 'snd_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: file.name.replace(/\.[^/.]+$/, '') || 'Custom Audio',
      ref,
      duration,
      peak: Math.round(peak * 100) / 100,
      waveform,
    };

    settings.customSounds = [...(settings.customSounds || []), newSound];
    settings = await saveSettings({ customSounds: settings.customSounds });

    renderCustomAudioList();
    const statusEl = $('studioStatus');
    if (statusEl) statusEl.textContent = `Custom sound "${newSound.name}" added to library!`;
  } catch (err) {
    if (alertEl) {
      alertEl.textContent = `Note: ${err.message}`;
      alertEl.style.display = 'block';
    }
  }
}

let micStream = null;
let mediaRecorder = null;
let recChunks = [];
let recTimerInterval = null;
let recStartTime = 0;

function stopRecording() {
  if (recTimerInterval) {
    clearInterval(recTimerInterval);
    recTimerInterval = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    try { mediaRecorder.stop(); } catch { /* ignore */ }
  }
}

async function startRecording() {
  const alertEl = $('audioErrorAlert');
  if (alertEl) alertEl.style.display = 'none';

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recChunks = [];
    mediaRecorder = new MediaRecorder(micStream);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recChunks.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      if (micStream) {
        micStream.getTracks().forEach((track) => {
          try { track.stop(); } catch { /* ignore */ }
        });
        micStream = null;
      }
      $('recordingIndicator').style.display = 'none';
      $('btnRecordMic').disabled = false;

      if (recChunks.length > 0) {
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const blob = new Blob(recChunks, { type: mimeType });
        const recFile = new File([blob], `mic-recording-${Date.now().toString(36)}.webm`, { type: mimeType });
        await handleAudioUploadFile(recFile);
      }
    };

    mediaRecorder.start();
    recStartTime = Date.now();
    $('recordingIndicator').style.display = 'flex';
    $('btnRecordMic').disabled = true;

    recTimerInterval = setInterval(() => {
      const elapsed = (Date.now() - recStartTime) / 1000;
      $('recordingTimer').textContent = `${elapsed.toFixed(1)}s / 6.0s`;
      if (elapsed >= 6.0) {
        stopRecording();
      }
    }, 100);
  } catch (err) {
    if (alertEl) {
      alertEl.textContent = `Microphone error: ${err.message}. Please allow microphone access to record.`;
      alertEl.style.display = 'block';
    }
    $('recordingIndicator').style.display = 'none';
    $('btnRecordMic').disabled = false;
  }
}

let activeTrimPoolIndex = null;

function openTrimModal(sound, poolIndex = null) {
  activeTrimPoolIndex = poolIndex;

  const modal = $('trimModal');
  const alertEl = $('trimModalAlert');
  if (!modal) return;
  if (alertEl) alertEl.style.display = 'none';

  $('trimModalTitle').textContent = `Trim & Tune: ${sound.name}`;

  const dur = sound.duration || 1;
  let start = 0;
  let end = dur;
  let volume = 1;

  if (poolIndex != null) {
    const item = studioDraft[studioSide]?.sound?.sources?.[poolIndex];
    if (typeof item === 'object' && item !== null) {
      if (typeof item.start === 'number') start = Math.min(dur, Math.max(0, item.start));
      if (typeof item.end === 'number') end = Math.min(dur, Math.max(start + 0.05, item.end));
      if (typeof item.volume === 'number') volume = Math.min(1.0, Math.max(0.1, item.volume));
    }
  }

  const startSlider = $('trimStartSlider');
  const endSlider = $('trimEndSlider');
  const volSlider = $('trimVolumeSlider');

  startSlider.min = '0';
  startSlider.max = String(dur);
  startSlider.step = '0.05';
  startSlider.value = String(start);

  endSlider.min = '0';
  endSlider.max = String(dur);
  endSlider.step = '0.05';
  endSlider.value = String(end);

  volSlider.min = '0.1';
  volSlider.max = '1.0';
  volSlider.step = '0.05';
  volSlider.value = String(volume);

  const updateModalUI = () => {
    let s = parseFloat(startSlider.value) || 0;
    let e = parseFloat(endSlider.value) || dur;
    if (s > e - 0.05) {
      s = Math.max(0, e - 0.05);
      startSlider.value = String(s);
    }
    const selDur = Math.max(0.05, e - s);
    const v = parseFloat(volSlider.value) || 1.0;

    $('trimStartVal').textContent = `${s.toFixed(2)}s`;
    $('trimEndVal').textContent = `${e.toFixed(2)}s`;
    $('trimDurVal').textContent = `${selDur.toFixed(2)}s`;
    $('trimTotalVal').textContent = `${dur.toFixed(2)}s`;
    $('trimVolumeVal').textContent = `${Math.round(v * 100)}%`;

    const isLoud = isLoudAudio(sound.peak);
    const statusEl = $('trimLoudnessStatus');
    if (statusEl) {
      statusEl.className = `loudness-badge ${isLoud ? 'loud' : 'safe'}`;
      statusEl.textContent = isLoud ? `Peak ${Math.round((sound.peak || 0) * 100)}% (Loud)` : `Peak ${Math.round((sound.peak || 0) * 100)}%`;
    }

    const canvas = $('waveformCanvas');
    drawWaveform(canvas, sound.waveform, s / dur, e / dur);
  };

  startSlider.oninput = updateModalUI;
  endSlider.oninput = updateModalUI;
  volSlider.oninput = updateModalUI;

  $('btnAutoNormalize').onclick = () => {
    const gain = calcNormalizedGain(sound.peak);
    const normVol = Math.min(1.0, Math.max(0.1, Math.round(gain * 100) / 100));
    volSlider.value = String(normVol);
    updateModalUI();
    if (alertEl) {
      alertEl.textContent = `Auto-normalized volume set to ${Math.round(normVol * 100)}% based on peak loudness.`;
      alertEl.style.display = 'block';
    }
  };

  $('btnTrimPreview').onclick = () => {
    const s = parseFloat(startSlider.value) || 0;
    const e = parseFloat(endSlider.value) || dur;
    const v = parseFloat(volSlider.value) || 1;
    playSound({ sources: [{ src: sound.ref, start: s, end: e, volume: v }] }, settings);
  };

  $('btnTrimApply').onclick = () => {
    const s = parseFloat(startSlider.value) || 0;
    const e = parseFloat(endSlider.value) || dur;
    const v = parseFloat(volSlider.value) || 1;

    const trimmedSource = {
      src: sound.ref,
      start: Number(s.toFixed(2)),
      end: Number(e.toFixed(2)),
      volume: Number(v.toFixed(2)),
    };

    const cfg = studioDraft[studioSide];
    if (!Array.isArray(cfg.sound.sources)) cfg.sound.sources = [];

    if (activeTrimPoolIndex != null && activeTrimPoolIndex < cfg.sound.sources.length) {
      cfg.sound.sources[activeTrimPoolIndex] = trimmedSource;
    } else {
      cfg.sound.sources.push(trimmedSource);
    }

    renderStudioSoundPool();
    pushStudioHistoryDebounced();
    modal.close();
  };

  $('btnTrimCloseX').onclick = () => modal.close();
  $('btnTrimCancel').onclick = () => modal.close();

  updateModalUI();
  modal.showModal();
}

async function handleStudioImageFile(file) {
  if (!file) return;
  const statusEl = $('studioStatus');
  try {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Image exceeds 2 MB limit.');
    }
    const valid = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!valid.includes(file.type) && !file.name.endsWith('.svg')) {
      throw new Error('Unsupported image format. Use PNG, JPG, WebP, or SVG.');
    }

    if (statusEl) statusEl.textContent = 'Uploading and processing artwork...';

    let idbRef;
    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      idbRef = await putAsset(file);
    } else {
      const bitmap = await createImageBitmap(file);
      let { width, height } = bitmap;
      const maxDim = 1024;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap, 0, 0, width, height);
        const blob = await new Promise((res) => canvas.toBlob(res, file.type || 'image/png', 0.92));
        idbRef = await putAsset(blob);
      } else {
        idbRef = await putAsset(file);
      }
    }

    studioDraft[studioSide].strip.image = {
      src: idbRef,
      position: $('studioArtPosition').value || 'right',
    };
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
    renderStudioLivePreview();
    if (statusEl) statusEl.textContent = 'Artwork uploaded successfully!';
  } catch (err) {
    if (statusEl) statusEl.textContent = `Upload error: ${err.message}`;
  }
}

function populateStudioPresetDropdown() {
  const sel = $('studioBaseThemeSelect');
  if (!sel) return;
  sel.replaceChildren();
  const defOpt = document.createElement('option');
  defOpt.value = '';
  defOpt.textContent = '-- Start from an existing theme --';
  sel.appendChild(defOpt);
  for (const t of themes) {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    sel.appendChild(opt);
  }
  sel.addEventListener('change', () => {
    if (!sel.value) return;
    const baseTheme = themes.find((item) => item.id === sel.value);
    if (!baseTheme) return;
    studioDraft = cloneTheme(baseTheme);
    studioDraft.id = generateThemeId(baseTheme.name, themes.map((t) => t.id));
    studioDraft.name = `${baseTheme.name} (Custom)`;
    studioThemeId = 'new';
    studioHistory.reset(studioDraft);
    updateStudioUI();
    renderStudioLivePreview();
  });
}

function bindStudio() {
  // Studio choice cards
  $('btnStudioChoiceTheme')?.addEventListener('click', () => {
    $('tabAccepted')?.click();
    $('studioBaseThemeWrap')?.scrollIntoView({ behavior: 'smooth' });
  });

  $('btnStudioChoiceSound')?.addEventListener('click', () => {
    const acc = $('accStudioCustomAudio');
    if (acc) {
      acc.open = true;
      acc.scrollIntoView({ behavior: 'smooth' });
    }
  });

  $('btnStudioChoiceVoice')?.addEventListener('click', () => {
    $('tabVoice')?.click();
    const acc = $('accStudioVoice');
    if (acc) {
      acc.open = true;
      $('studioVoicePanel')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  populateStudioPresetDropdown();

  // Populate built-in sounds for pool adder
  const selBuiltin = $('selectAddBuiltin');
  if (selBuiltin) {
    selBuiltin.replaceChildren();
    for (const snd of BUILTIN_SOUND_METADATA) {
      const opt = document.createElement('option');
      opt.value = `builtin:${snd.id}`;
      opt.textContent = `${snd.label} (${snd.category})`;
      selBuiltin.appendChild(opt);
    }
  }

  // Theme selection dropdown
  updateStudioThemeSelect();
  $('studioThemeSelect')?.addEventListener('change', (e) => {
    loadThemeIntoStudio(e.target.value);
  });

  $('btnStudioNew')?.addEventListener('click', () => {
    loadThemeIntoStudio('new');
    const statusEl = $('studioStatus');
    if (statusEl) statusEl.textContent = 'Started a new blank strip theme.';
  });

  // Metadata inputs
  $('studioName')?.addEventListener('input', (e) => {
    studioDraft.name = e.target.value;
    pushStudioHistoryDebounced();
  });
  $('studioDesc')?.addEventListener('input', (e) => {
    studioDraft.description = e.target.value;
    pushStudioHistoryDebounced();
  });
  $('studioTags')?.addEventListener('input', (e) => {
    studioDraft.tags = e.target.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    pushStudioHistoryDebounced();
  });

  // Tabs
  $('tabAccepted')?.addEventListener('click', () => {
    if (studioSide !== 'accepted') {
      studioSide = 'accepted';
      updateStudioUI();
    }
  });
  $('tabRejected')?.addEventListener('click', () => {
    if (studioSide !== 'rejected') {
      studioSide = 'rejected';
      updateStudioUI();
    }
  });
  $('tabVoice')?.addEventListener('click', () => {
    if (studioSide !== 'voice') {
      studioSide = 'voice';
      updateStudioUI();
    }
  });

  // Undo / Redo / Reset
  $('btnStudioUndo')?.addEventListener('click', () => {
    const prev = studioHistory.undo();
    if (prev) {
      studioDraft = prev;
      updateStudioUI();
    }
  });
  $('btnStudioRedo')?.addEventListener('click', () => {
    const next = studioHistory.redo();
    if (next) {
      studioDraft = next;
      updateStudioUI();
    }
  });
  $('btnStudioResetPreset')?.addEventListener('click', () => {
    const basePreset = themes.find((t) => t.id === 'anime-studio') || themes[0];
    if (basePreset) {
      studioDraft[studioSide] = cloneTheme(basePreset[studioSide]);
      studioHistory.push(studioDraft);
      updateStudioUI();
      const statusEl = $('studioStatus');
      if (statusEl) statusEl.textContent = `Reset ${studioSide} to preset (${basePreset.name}).`;
    }
  });

  // Background controls
  $('bgTypeGradient')?.addEventListener('change', () => {
    studioDraft[studioSide].strip.background = {
      type: 'gradient',
      angle: parseInt($('gradientAngle').value, 10) || 90,
      stops: ['#ff2e63', '#ff9a3c'],
    };
    studioHistory.push(studioDraft);
    updateStudioUI();
  });

  $('bgTypeSolid')?.addEventListener('change', () => {
    studioDraft[studioSide].strip.background = {
      type: 'solid',
      value: $('solidColorPicker').value || '#111111',
    };
    studioHistory.push(studioDraft);
    updateStudioUI();
  });

  $('gradientAngle')?.addEventListener('input', (e) => {
    const angle = parseInt(e.target.value, 10) || 90;
    $('angleValueDisplay').textContent = `${angle}°`;
    studioDraft[studioSide].strip.background.angle = angle;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  $('solidColorPicker')?.addEventListener('input', (e) => {
    $('solidColorHex').value = e.target.value;
    studioDraft[studioSide].strip.background.value = e.target.value;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  $('solidColorHex')?.addEventListener('change', (e) => {
    const val = safeColor(e.target.value.trim(), '#111111');
    $('solidColorPicker').value = val;
    $('solidColorHex').value = val;
    studioDraft[studioSide].strip.background.value = val;
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  $('btnAddStop')?.addEventListener('click', () => {
    const stops = studioDraft[studioSide].strip.background.stops;
    if (Array.isArray(stops) && stops.length < 4) {
      stops.push('#ffffff');
      renderColorStops();
      renderStudioLivePreview();
      studioHistory.push(studioDraft);
      updateStudioHistoryButtons();
    }
  });

  // Background scene dropdown
  $('studioSceneSelect')?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'none') {
      delete studioDraft.scene;
    } else {
      studioDraft.scene = { engine: val };
    }
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  // Text inputs
  $('studioMainText')?.addEventListener('input', (e) => {
    studioDraft[studioSide].strip.text.main = e.target.value;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  $('studioSubText')?.addEventListener('input', (e) => {
    studioDraft[studioSide].strip.text.sub = e.target.value;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  // Token quick-insert chips
  document.querySelectorAll('.token-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const token = btn.getAttribute('data-token');
      const input = $('studioSubText');
      if (input && token) {
        const start = input.selectionStart || input.value.length;
        const end = input.selectionEnd || input.value.length;
        const val = input.value;
        input.value = val.slice(0, start) + token + val.slice(end);
        input.focus();
        input.selectionStart = input.selectionEnd = start + token.length;
        studioDraft[studioSide].strip.text.sub = input.value;
        renderStudioLivePreview();
        pushStudioHistoryDebounced();
      }
    });
  });

  $('textColorPicker')?.addEventListener('input', (e) => {
    $('textColorHex').value = e.target.value;
    studioDraft[studioSide].strip.text.color = e.target.value;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  $('textColorHex')?.addEventListener('change', (e) => {
    const val = safeColor(e.target.value.trim(), '#ffffff');
    $('textColorPicker').value = val;
    $('textColorHex').value = val;
    studioDraft[studioSide].strip.text.color = val;
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  $('studioFont')?.addEventListener('change', (e) => {
    studioDraft[studioSide].strip.text.font = e.target.value;
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  // Accents
  $('accentColorPicker')?.addEventListener('input', (e) => {
    $('accentColorHex').value = e.target.value;
    studioDraft[studioSide].strip.accentColor = e.target.value;
    renderStudioLivePreview();
    pushStudioHistoryDebounced();
  });

  $('accentColorHex')?.addEventListener('change', (e) => {
    const val = safeColor(e.target.value.trim(), '#ffffff');
    $('accentColorPicker').value = val;
    $('accentColorHex').value = val;
    studioDraft[studioSide].strip.accentColor = val;
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  $('studioSpeedLines')?.addEventListener('change', (e) => {
    studioDraft[studioSide].strip.speedLines = e.target.checked;
    renderStudioLivePreview();
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
  });

  // Tint
  const updateTint = () => {
    const hex = $('tintColorPicker').value || '#ff2e63';
    const opacity = parseFloat($('tintOpacitySlider').value) || 0.22;
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    studioDraft[studioSide].overlay.tint = `rgba(${r}, ${g}, ${b}, ${opacity})`;
    pushStudioHistoryDebounced();
  };
  $('tintColorPicker')?.addEventListener('input', updateTint);
  $('tintOpacitySlider')?.addEventListener('input', updateTint);

  // Artwork
  const dropzone = $('studioDropzone');
  const fileInput = $('studioFileInput');

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) await handleStudioImageFile(file);
      fileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });

    dropzone.addEventListener('drop', async (e) => {
      const file = e.dataTransfer.files[0];
      if (file) await handleStudioImageFile(file);
    });
  }

  $('studioArtPosition')?.addEventListener('change', (e) => {
    if (studioDraft[studioSide].strip.image) {
      studioDraft[studioSide].strip.image.position = e.target.value;
      renderStudioLivePreview();
      studioHistory.push(studioDraft);
      updateStudioHistoryButtons();
    }
  });

  $('btnStudioRemoveArt')?.addEventListener('click', () => {
    studioDraft[studioSide].strip.image = null;
    studioHistory.push(studioDraft);
    updateStudioHistoryButtons();
    renderStudioLivePreview();
  });

  // Sound Pool & Custom Audio Handlers (Prompt 08)
  $('btnAddBuiltin')?.addEventListener('click', () => {
    const val = $('selectAddBuiltin')?.value;
    if (val) {
      const cfg = studioDraft[studioSide];
      if (!Array.isArray(cfg.sound.sources)) cfg.sound.sources = [];
      cfg.sound.sources.push(val);
      renderStudioSoundPool();
      pushStudioHistoryDebounced();
    }
  });

  $('btnAddTts')?.addEventListener('click', () => {
    const input = $('inputAddTts');
    const val = input?.value?.trim();
    if (val) {
      const cfg = studioDraft[studioSide];
      if (!Array.isArray(cfg.sound.sources)) cfg.sound.sources = [];
      cfg.sound.sources.push(`tts:${val}`);
      input.value = '';
      renderStudioSoundPool();
      pushStudioHistoryDebounced();
    }
  });

  $('btnAddCustomToPool')?.addEventListener('click', () => {
    const val = $('selectAddCustom')?.value;
    if (val) {
      const cfg = studioDraft[studioSide];
      if (!Array.isArray(cfg.sound.sources)) cfg.sound.sources = [];
      cfg.sound.sources.push(val);
      renderStudioSoundPool();
      pushStudioHistoryDebounced();
    }
  });

  $('btnPlaySoundPool')?.addEventListener('click', () => {
    const cfg = studioDraft[studioSide];
    playSound(cfg.sound, settings);
  });

  // Custom audio file dropzone & input
  const audioDrop = $('audioDropzone');
  const audioInput = $('audioFileInput');
  if (audioDrop && audioInput) {
    audioDrop.addEventListener('click', () => audioInput.click());
    audioDrop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        audioInput.click();
      }
    });

    audioInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) await handleAudioUploadFile(file);
      audioInput.value = '';
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
      audioDrop.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        audioDrop.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      audioDrop.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        audioDrop.classList.remove('dragover');
      });
    });

    audioDrop.addEventListener('drop', async (e) => {
      const file = e.dataTransfer.files[0];
      if (file) await handleAudioUploadFile(file);
    });
  }

  // Voice recording
  $('btnRecordMic')?.addEventListener('click', () => startRecording());
  $('btnStopRecord')?.addEventListener('click', () => stopRecording());

  // Play Full Live Animation (Task 6)
  $('btnStudioPlay')?.addEventListener('click', async () => {
    const cfg = studioDraft[studioSide];
    playSound(cfg.sound, settings);
    const view = {
      ...SAMPLE,
      verdict: studioSide === 'accepted' ? 'accepted' : 'wrong_answer',
      verdictLabel: studioSide === 'accepted' ? 'ACCEPTED' : 'WRONG ANSWER',
    };
    await play(studioSide, cfg, view, { settings, effects: [], theme: studioDraft });
  });

  // Save Theme (Task 5)
  $('btnStudioSave')?.addEventListener('click', async () => {
    const statusEl = $('studioStatus');
    const name = $('studioName').value.trim() || 'Custom Strip';
    const desc = $('studioDesc').value.trim() || 'Custom user theme';
    const tagsRaw = $('studioTags').value;
    const tags = tagsRaw.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (!tags.includes('custom')) tags.unshift('custom');

    const allThemes = await loadAllThemes(settings);
    const existingIds = allThemes.map((t) => t.id);

    let id = studioDraft.id;
    if (studioThemeId === 'new') {
      id = generateThemeId(name, existingIds);
    }

    studioDraft.id = id;
    studioDraft.name = name;
    studioDraft.description = desc;
    studioDraft.tags = tags;

    const validation = validateTheme(studioDraft);
    if (!validation.ok) {
      if (statusEl) statusEl.textContent = `Cannot save: ${validation.errors.join('; ')}`;
      return;
    }

    const customList = [...(settings.customThemes || [])];
    const idx = customList.findIndex((t) => t.id === id);
    if (idx >= 0) {
      customList[idx] = cloneTheme(studioDraft);
    } else {
      customList.push(cloneTheme(studioDraft));
    }

    settings = await saveSettings({ customThemes: customList });
    studioThemeId = id;
    themes = await loadAllThemes(settings);
    updateStudioThemeSelect();
    updateThemesSummary();
    renderGallery();
    renderVerdictOverrides();
    updateStickyBar();

    if (statusEl) statusEl.textContent = `Theme "${name}" saved successfully!`;
    const saveBanner = $('studioSaveBanner');
    if (saveBanner) {
      saveBanner.style.display = 'flex';
      const titleEl = $('saveBannerTitle');
      if (titleEl) titleEl.textContent = `Theme "${name}" saved!`;
    }
    const btnUseNow = $('btnUseCustomThemeNow');
    if (btnUseNow) {
      btnUseNow.onclick = async () => {
        settings = await saveSettings({
          acceptedThemeId: id,
          rejectedThemeId: id,
          themeMode: 'fixed',
        });
        updateStickyBar();
        updateThemesSummary();
        renderGallery();
        if (saveBanner) saveBanner.style.display = 'none';
      };
    }
  });

  // Duplicate Theme
  $('btnStudioDuplicate')?.addEventListener('click', async () => {
    const allThemes = await loadAllThemes(settings);
    const existingIds = allThemes.map((t) => t.id);
    const newName = `${studioDraft.name} (Copy)`;
    const newId = generateThemeId(newName, existingIds);

    const dup = cloneTheme(studioDraft);
    dup.id = newId;
    dup.name = newName;

    const customList = [...(settings.customThemes || []), dup];
    settings = await saveSettings({ customThemes: customList });
    studioThemeId = newId;
    studioDraft = cloneTheme(dup);
    studioHistory.reset(studioDraft);

    themes = await loadAllThemes(settings);
    updateStudioThemeSelect();
    updateStudioUI();
    updateThemesSummary();
    renderGallery();
    renderVerdictOverrides();
    updateStickyBar();

    const statusEl = $('studioStatus');
    if (statusEl) statusEl.textContent = `Duplicated as "${newName}"!`;
  });

  // Delete Theme
  $('btnStudioDelete')?.addEventListener('click', async () => {
    if (studioThemeId === 'new') {
      studioDraft = createBlankTheme();
      studioHistory.reset(studioDraft);
      updateStudioUI();
      return;
    }

    if (!confirm(`Are you sure you want to delete custom theme "${studioDraft.name}"?`)) return;

    const customList = settings.customThemes || [];
    const remaining = customList.filter((t) => t.id !== studioDraft.id);

    // Clean up orphaned IndexedDB assets (preserving user library sounds)
    const preservedRefs = (settings.customSounds || []).map((s) => s.ref);
    const orphaned = findOrphanedAssets(studioDraft, remaining, preservedRefs);
    for (const ref of orphaned) {
      await deleteAsset(ref);
    }

    const patch = { customThemes: remaining };
    if (settings.acceptedThemeId === studioDraft.id) patch.acceptedThemeId = 'anime-studio';
    if (settings.rejectedThemeId === studioDraft.id) patch.rejectedThemeId = 'anime-studio';

    settings = await saveSettings(patch);
    studioThemeId = 'new';
    studioDraft = createBlankTheme();
    studioHistory.reset(studioDraft);

    themes = await loadAllThemes(settings);
    updateStudioThemeSelect();
    updateStudioUI();
    updateThemesSummary();
    renderGallery();
    renderVerdictOverrides();
    updateStickyBar();

    const statusEl = $('studioStatus');
    if (statusEl) statusEl.textContent = 'Custom theme deleted.';
  });

  // Export Single Theme
  const exportModal = $('exportThemeModal');
  $('btnStudioExport')?.addEventListener('click', () => {
    if (!exportModal) return;
    $('exportThemeDescText').textContent = `Exporting theme: "${studioDraft.name}" (${studioDraft.id || 'new'})`;
    $('chkExportIncludeMedia').checked = true;
    $('exportModalAlert').style.display = 'none';
    exportModal.showModal();
  });

  $('btnCloseExportModal')?.addEventListener('click', () => exportModal?.close());
  $('btnCancelExport')?.addEventListener('click', () => exportModal?.close());

  $('btnConfirmExport')?.addEventListener('click', async () => {
    try {
      const includeMedia = $('chkExportIncludeMedia').checked;
      const res = await exportTheme(studioDraft, { includeMedia });
      const blob = new Blob([res.json], { type: 'application/json' });
      downloadBlob(blob, res.filename);
      exportModal?.close();
    } catch (err) {
      const alertEl = $('exportModalAlert');
      if (alertEl) {
        alertEl.textContent = `Export failed: ${err.message}`;
        alertEl.style.display = 'block';
      }
    }
  });

  // Export Theme Pack
  $('btnStudioExportPack')?.addEventListener('click', async () => {
    const customList = settings.customThemes || [];
    if (customList.length === 0) {
      alert('No custom themes available to export. Create at least one custom theme first!');
      return;
    }
    try {
      const res = await exportThemePack(customList, { includeMedia: true, packName: 'My LeetCode Effects Themes' });
      const blob = new Blob([res.json], { type: 'application/json' });
      downloadBlob(blob, res.filename);
    } catch (err) {
      alert(`Export pack failed: ${err.message}`);
    }
  });

  // Import button trigger
  $('btnStudioImport')?.addEventListener('click', () => {
    const fileInput = $('fileThemeImport');
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  });

  $('fileThemeImport')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await handleThemeImport(text);
    e.target.value = '';
  });

  // Drag and Drop support
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('dropzone-active');
  });
  window.addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) {
      document.body.classList.remove('dropzone-active');
    }
  });
  window.addEventListener('drop', async (e) => {
    e.preventDefault();
    document.body.classList.remove('dropzone-active');
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      const text = await file.text();
      await handleThemeImport(text);
    }
  });

  // Voice Studio Bindings
  updateStudioVoiceSelect();
  $('studioVoiceSelect')?.addEventListener('change', (e) => {
    loadVoiceIntoStudio(e.target.value);
  });

  $('btnVoiceNew')?.addEventListener('click', () => {
    loadVoiceIntoStudio('new');
    const statusEl = $('studioVoiceStatus');
    if (statusEl) statusEl.textContent = 'Started a new blank voice persona.';
  });

  $('btnVoiceSave')?.addEventListener('click', async () => {
    const name = $('voiceName').value.trim() || 'Custom Voice';
    const desc = $('voiceDesc').value.trim() || 'User custom voice persona';
    const gender = $('voiceGender').value;
    let lang = $('voiceLanguage').value;
    if (lang === 'custom') {
      lang = $('voiceCustomLang').value.trim() || 'en-US';
    }
    const style = $('voiceStyle').value;
    const tags = $('voiceTags').value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!tags.includes('custom')) tags.unshift('custom');

    const pitch = parseFloat($('voicePitchSlider').value) || 1.0;
    const rate = parseFloat($('voiceRateSlider').value) || 1.0;

    studioVoiceDraft.name = name;
    studioVoiceDraft.description = desc;
    studioVoiceDraft.gender = gender;
    studioVoiceDraft.language = lang.split('-')[0];
    studioVoiceDraft.style = style;
    studioVoiceDraft.tags = tags;
    studioVoiceDraft.tts = {
      lang,
      gender,
      pitch,
      rate,
    };

    if (studioVoiceId === 'new') {
      const existingIds = (settings.customPersonas || []).map((p) => p.id).concat(personas.map((p) => p.id));
      studioVoiceDraft.id = generatePersonaId(studioVoiceDraft.name, existingIds);
    }

    if (!studioVoiceDraft.lines) studioVoiceDraft.lines = {};
    if (!studioVoiceDraft.lines.accepted || studioVoiceDraft.lines.accepted.length === 0) {
      studioVoiceDraft.lines.accepted = [{ id: `${studioVoiceDraft.id}-acc-1`, text: 'Nice solve!' }];
    }
    if (!studioVoiceDraft.lines.wrong_answer && (!studioVoiceDraft.lines.rejected || studioVoiceDraft.lines.rejected.length === 0)) {
      studioVoiceDraft.lines.wrong_answer = [{ id: `${studioVoiceDraft.id}-wa-1`, text: 'Try again!' }];
    }

    const vRes = validatePersona(studioVoiceDraft);
    if (!vRes.ok) {
      alert(`Validation failed:\n${vRes.errors.join('\n')}`);
      return;
    }

    const custom = [...(settings.customPersonas || [])];
    const idx = custom.findIndex((p) => p.id === studioVoiceDraft.id);
    if (idx >= 0) {
      custom[idx] = JSON.parse(JSON.stringify(studioVoiceDraft));
    } else {
      custom.push(JSON.parse(JSON.stringify(studioVoiceDraft)));
    }

    studioVoiceId = studioVoiceDraft.id;
    settings = await saveSettings({ customPersonas: custom });
    personas = await loadPersonas(settings);
    updateVoicesSummary();
    renderVoiceTagFilters();
    await renderVoices();
    updateStudioVoiceSelect();
    updateStudioVoiceUI();

    const statusEl = $('studioVoiceStatus');
    if (statusEl) statusEl.textContent = `Persona "${studioVoiceDraft.name}" saved successfully!`;
  });

  $('btnVoiceDuplicate')?.addEventListener('click', async () => {
    const clone = JSON.parse(JSON.stringify(studioVoiceDraft));
    clone.name = `${clone.name} (Copy)`;
    const existingIds = (settings.customPersonas || []).map((p) => p.id).concat(personas.map((p) => p.id));
    clone.id = generatePersonaId(clone.name, existingIds);

    const custom = [...(settings.customPersonas || []), clone];
    studioVoiceId = clone.id;
    studioVoiceDraft = clone;

    settings = await saveSettings({ customPersonas: custom });
    personas = await loadPersonas(settings);
    updateVoicesSummary();
    renderVoiceTagFilters();
    await renderVoices();
    updateStudioVoiceSelect();
    updateStudioVoiceUI();

    const statusEl = $('studioVoiceStatus');
    if (statusEl) statusEl.textContent = `Duplicated as "${clone.name}"!`;
  });

  $('btnVoiceDelete')?.addEventListener('click', async () => {
    if (studioVoiceId === 'new') {
      loadVoiceIntoStudio('new');
      return;
    }
    if (!confirm(`Are you sure you want to delete "${studioVoiceDraft.name}"?`)) return;

    const custom = (settings.customPersonas || []).filter((p) => p.id !== studioVoiceId);
    const patch = { customPersonas: custom };

    if (settings.voiceIds.includes(studioVoiceId)) {
      patch.voiceIds = settings.voiceIds.filter((id) => id !== studioVoiceId);
    }
    if (settings.voiceOverrides?.accepted === studioVoiceId) {
      patch.voiceOverrides = { ...(settings.voiceOverrides || {}), accepted: null };
    }
    if (settings.voiceOverrides?.rejected === studioVoiceId) {
      patch.voiceOverrides = { ...(settings.voiceOverrides || {}), rejected: null };
    }

    settings = await saveSettings(patch);
    personas = await loadPersonas(settings);
    updateVoicesSummary();
    renderVoiceTagFilters();
    await renderVoices();
    loadVoiceIntoStudio('new');

    const statusEl = $('studioVoiceStatus');
    if (statusEl) statusEl.textContent = 'Persona deleted.';
  });

  $('btnVoiceExport')?.addEventListener('click', () => {
    try {
      const res = exportPersona(studioVoiceDraft);
      const blob = new Blob([res.json], { type: 'application/json' });
      downloadBlob(blob, res.filename);
    } catch (err) {
      alert(`Export failed: ${err.message}`);
    }
  });

  $('btnVoiceImport')?.addEventListener('click', () => {
    const fileInput = $('fileVoiceImport');
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  });

  $('fileVoiceImport')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const imported = await importPersonaFile(file);
      const hasCollision = (settings.customPersonas || []).some((p) => p.id === imported.id);
      let collisionOption = 'replace';
      if (hasCollision) {
        const chooseReplace = confirm(`A persona with ID "${imported.id}" already exists.\nClick OK to replace it, or Cancel to keep both (save as a copy).`);
        collisionOption = chooseReplace ? 'replace' : 'keep-both';
      }

      settings = await installImportedPersona(settings, imported, collisionOption);
      personas = await loadPersonas(settings);
      renderVoiceTagFilters();
      await renderVoices();
      loadVoiceIntoStudio(imported.id);
      alert(`Persona "${imported.name}" imported successfully!`);
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    }
  });

  $('btnVoiceHearSample')?.addEventListener('click', () => {
    let lang = $('voiceLanguage').value;
    if (lang === 'custom') lang = $('voiceCustomLang').value.trim() || 'en-US';
    const pitch = parseFloat($('voicePitchSlider').value) || 1.0;
    const rate = parseFloat($('voiceRateSlider').value) || 1.0;
    const gender = $('voiceGender').value;

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sampleSentences = {
        ja: '準備完了！今日も最高のコードを書こう！',
        ko: '준비 완료! 멋지게 해결해 보자!',
        es: '¡Todo listo! ¡Vamos a programar con pasión!',
        fr: 'Parfait! Montrons notre talent!',
        hi: 'तैयारी पूरी! आज नया रिकॉर्ड बनाएंगे!',
        ta: 'தயாராகிவிட்டது! கலக்குவோம்!',
        kn: 'ಸಿದ್ಧವಾಗಿದೆ! ಅದ್ಭುತವಾಗಿ ಕೋಡ್ ಮಾಡೋಣ!',
        de: 'Bereit! Lass uns großartigen Code schreiben!',
        zh: '准备就绪！开始编写优秀的代码！',
        en: 'System ready! Let us write some exceptional code today!',
      };
      const langPrefix = lang.split('-')[0].toLowerCase();
      const sampleText = sampleSentences[langPrefix] || sampleSentences.en;

      const u = new SpeechSynthesisUtterance(sampleText);
      u.lang = lang;
      u.pitch = pitch;
      u.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const v = pickVoice(voices, { lang, gender, localOnly: settings.voiceLocalOnly });
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    }
  });

  $('voicePitchSlider')?.addEventListener('input', (e) => {
    $('voicePitchDisplay').textContent = Number(e.target.value).toFixed(2);
  });
  $('voiceRateSlider')?.addEventListener('input', (e) => {
    $('voiceRateDisplay').textContent = Number(e.target.value).toFixed(2);
  });
  $('voiceLanguage')?.addEventListener('change', (e) => {
    $('voiceCustomLangWrap').style.display = e.target.value === 'custom' ? 'block' : 'none';
    const ttsLang = e.target.value === 'custom' ? ($('voiceCustomLang').value || 'en-US') : e.target.value;
    matchedVoiceName({ lang: ttsLang, gender: $('voiceGender').value, localOnly: settings.voiceLocalOnly }).then((vName) => {
      $('voiceSampleStatus').textContent = vName ? `Matched: ${vName}` : 'Note: No local voice found for this language';
    });
  });
  $('voiceGender')?.addEventListener('change', (e) => {
    let ttsLang = $('voiceLanguage').value;
    if (ttsLang === 'custom') ttsLang = $('voiceCustomLang').value || 'en-US';
    matchedVoiceName({ lang: ttsLang, gender: e.target.value, localOnly: settings.voiceLocalOnly }).then((vName) => {
      $('voiceSampleStatus').textContent = vName ? `Matched: ${vName}` : 'Note: No local voice found for this language';
    });
  });

  // Audio upload for category lines
  $('fileLineAudio')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeLineTarget) return;

    const maxBytes = 3 * 1024 * 1024; // 3 MB cap
    if (file.size > maxBytes) {
      alert(`Audio file exceeds the 3 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      let audioBuffer;
      try {
        audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      } finally {
        try { await audioCtx.close(); } catch { /* ignore */ }
      }

      let finalBlob = file;
      if (audioBuffer.duration > 6.0) {
        finalBlob = audioBufferToWavBlob(audioBuffer, 6.0);
      }

      const ref = await putAsset(finalBlob);
      const line = studioVoiceDraft.lines[activeLineTarget.category]?.[activeLineTarget.index];
      if (line) {
        line.src = ref;
        if (!line.text) line.text = file.name.replace(/\.[^/.]+$/, '');
        renderVoiceCategories();
      }
    } catch (err) {
      alert(`Failed to process audio file: ${err.message}`);
    }
  });

  updateStudioUI();
}

let pendingImportData = null;

async function handleThemeImport(jsonString) {
  const parsed = importThemeFile(jsonString);
  if (!parsed.ok) {
    alert(`Import failed:\n${parsed.errors.join('\n')}`);
    return;
  }

  const importModal = $('importThemeModal');
  if (!importModal) return;

  pendingImportData = parsed;
  const summaryBox = $('importSummaryBox');
  const alertBox = $('importModalAlert');
  if (alertBox) alertBox.style.display = 'none';

  if (parsed.type === 'single') {
    const t = parsed.theme;
    $('importModalTitle').textContent = `Import Theme: ${t.name}`;
    if (summaryBox) {
      summaryBox.replaceChildren();
      const h = document.createElement('strong');
      h.textContent = `${t.name} (id: ${t.id})`;
      const desc = document.createElement('p');
      desc.textContent = t.description || 'Community custom theme';
      desc.className = 'muted';
      const tags = document.createElement('p');
      tags.textContent = `Tags: ${(t.tags || []).join(', ') || 'none'}`;
      tags.className = 'small-note';

      let imgCount = 0;
      let sndCount = 0;
      for (const side of ['accepted', 'rejected']) {
        if (t[side]?.strip?.image?.src?.startsWith('data:image/')) imgCount++;
        const snds = t[side]?.sound?.sources || [];
        for (const s of snds) {
          const src = typeof s === 'string' ? s : s?.src;
          if (src?.startsWith('data:audio/')) sndCount++;
        }
      }
      const media = document.createElement('p');
      media.className = 'small-note';
      media.textContent = `Embedded media: ${imgCount} artwork image(s), ${sndCount} audio sound(s).`;
      summaryBox.append(h, desc, tags, media);
    }

    // Previews
    const winPrev = $('importWinPreview');
    const lossPrev = $('importLossPreview');
    if (winPrev) {
      winPrev.replaceChildren(buildMiniaturePreview(t, 'accepted'));
    }
    if (lossPrev) {
      lossPrev.replaceChildren(buildMiniaturePreview(t, 'rejected'));
    }

    $('btnImportPlayWin').onclick = async () => {
      playSound(t.accepted?.sound, settings);
      await play('accepted', t.accepted, SAMPLE, { settings });
    };
    $('btnImportPlayLoss').onclick = async () => {
      playSound(t.rejected?.sound, settings);
      await play('rejected', t.rejected, SAMPLE, { settings });
    };

    const existing = settings.customThemes || [];
    const hasCollision = existing.some((ex) => ex.id === t.id);
    const colBox = $('importCollisionBox');
    if (colBox) {
      colBox.style.display = hasCollision ? 'block' : 'none';
      const msg = $('importCollisionMsg');
      if (msg) msg.textContent = `Note: ID Collision: Theme ID '${t.id}' already exists in your library.`;
    }
  } else if (parsed.type === 'pack') {
    $('importModalTitle').textContent = `Import Theme Pack: ${parsed.name}`;
    if (summaryBox) {
      summaryBox.replaceChildren();
      const h = document.createElement('strong');
      h.textContent = `${parsed.name} (${parsed.themes.length} themes)`;
      const list = document.createElement('ul');
      list.style.cssText = 'margin:6px 0 0 16px;padding:0;font-size:12px;';
      for (const th of parsed.themes) {
        const li = document.createElement('li');
        li.textContent = `${th.name} (${th.id})`;
        list.appendChild(li);
      }
      summaryBox.append(h, list);
    }
    const firstTheme = parsed.themes[0];
    if (firstTheme) {
      const winPrev = $('importWinPreview');
      const lossPrev = $('importLossPreview');
      if (winPrev) winPrev.replaceChildren(buildMiniaturePreview(firstTheme, 'accepted'));
      if (lossPrev) lossPrev.replaceChildren(buildMiniaturePreview(firstTheme, 'rejected'));
      $('btnImportPlayWin').onclick = async () => {
        playSound(firstTheme.accepted?.sound, settings);
        await play('accepted', firstTheme.accepted, SAMPLE, { settings });
      };
      $('btnImportPlayLoss').onclick = async () => {
        playSound(firstTheme.rejected?.sound, settings);
        await play('rejected', firstTheme.rejected, SAMPLE, { settings });
      };
    }
    const colBox = $('importCollisionBox');
    if (colBox) colBox.style.display = 'none';
  }

  importModal.showModal();
}

$('btnCloseImportModal')?.addEventListener('click', () => $('importThemeModal')?.close());
$('btnCancelImport')?.addEventListener('click', () => $('importThemeModal')?.close());

$('btnConfirmImport')?.addEventListener('click', async () => {
  if (!pendingImportData) return;
  const btn = $('btnConfirmImport');
  btn.disabled = true;

  try {
    const colOption = document.querySelector('input[name="collisionOption"]:checked')?.value || 'replace';
    if (pendingImportData.type === 'single') {
      await installImportedTheme(pendingImportData.theme, { collisionStrategy: colOption });
      alert(`Theme "${pendingImportData.theme.name}" imported successfully!`);
    } else if (pendingImportData.type === 'pack') {
      for (const t of pendingImportData.themes) {
        await installImportedTheme(t, { collisionStrategy: 'keep-both' });
      }
      alert(`Successfully installed ${pendingImportData.themes.length} themes from "${pendingImportData.name}"!`);
    }

    settings = await getSettings();
    themes = await loadAllThemes(settings);
    updateStudioThemeSelect();
    updateStickyBar();
    renderTagFilters();
    renderGallery();
    renderVerdictOverrides();
    $('importThemeModal')?.close();
  } catch (err) {
    const alertEl = $('importModalAlert');
    if (alertEl) {
      alertEl.textContent = `Installation failed: ${err.message}`;
      alertEl.style.display = 'block';
    }
  } finally {
    btn.disabled = false;
  }
});

function renderSounds() {
  const g = $('soundGallery');
  if (!g) return;
  g.replaceChildren();

  const isThemeSound = !settings.soundChoice || settings.soundChoice === 'theme';

  // 1. Theme's own sound card (default option)
  const themeCard = document.createElement('div');
  themeCard.className = 'card' + (isThemeSound ? ' active-win' : '');
  const themeBody = document.createElement('div');
  themeBody.className = 'card-body';
  const themeH = document.createElement('h3');
  themeH.textContent = "Theme's own sound";
  const themeDesc = document.createElement('p');
  themeDesc.className = 'desc';
  themeDesc.textContent = 'Each theme plays its own signature sound effect.';
  const themeTags = document.createElement('p');
  themeTags.className = 'tags';
  themeTags.textContent = 'default, adaptive';
  const themeActions = document.createElement('div');
  themeActions.className = 'actions';
  const btnUseTheme = document.createElement('button');
  btnUseTheme.type = 'button';
  btnUseTheme.textContent = isThemeSound ? "In use: Theme sound" : "Use theme's own sound";
  btnUseTheme.setAttribute('aria-pressed', String(isThemeSound));
  btnUseTheme.addEventListener('click', async () => {
    settings = await saveSettings({ soundChoice: 'theme' });
    updateStickyBar();
    updateSoundsSummary();
    renderSounds();
  });
  themeActions.appendChild(btnUseTheme);
  themeBody.append(themeH, themeDesc, themeTags, themeActions);
  themeCard.appendChild(themeBody);
  g.appendChild(themeCard);

  // 2. Builtin sound choices
  for (const snd of BUILTIN_SOUND_METADATA) {
    const isChosen = settings.soundChoice === snd.id || settings.soundChoice === `builtin:${snd.id}`;
    const card = document.createElement('div');
    card.className = 'card' + (isChosen ? ' active-win' : '');
    const body = document.createElement('div');
    body.className = 'card-body';
    const h = document.createElement('h3');
    h.textContent = snd.label;
    const cat = document.createElement('p');
    cat.className = 'tags';
    cat.textContent = snd.category;
    const actions = document.createElement('div');
    actions.className = 'actions';

    const btnPrev = document.createElement('button');
    btnPrev.type = 'button';
    btnPrev.textContent = 'Preview';
    btnPrev.addEventListener('click', () => {
      playSound({ sources: [`builtin:${snd.id}`], volume: 1 }, settings);
    });
    actions.appendChild(btnPrev);

    const btnUse = document.createElement('button');
    btnUse.type = 'button';
    btnUse.textContent = isChosen ? 'In use' : 'Use this sound';
    btnUse.setAttribute('aria-pressed', String(isChosen));
    btnUse.addEventListener('click', async () => {
      settings = await saveSettings({ soundChoice: snd.id });
      updateStickyBar();
      updateSoundsSummary();
      renderSounds();
    });
    actions.appendChild(btnUse);

    body.append(h, cat, actions);
    card.appendChild(body);
    g.appendChild(card);
  }
}

function bindNav() {
  if (typeof history !== 'undefined' && 'scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const navLinks = Array.from(document.querySelectorAll('.settings-nav a[href^="#"]'));
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  if (!navLinks.length) return;

  function updateActiveNavLink(activeId) {
    for (const link of navLinks) {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      if (isMatch) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'true');
        const navInner = link.closest('.settings-nav-inner');
        if (navInner) {
          const linkLeft = link.offsetLeft;
          const linkRight = linkLeft + link.offsetWidth;
          const scrollLeft = navInner.scrollLeft;
          const visibleWidth = navInner.clientWidth;
          if (linkLeft < scrollLeft) {
            navInner.scrollLeft = linkLeft - 8;
          } else if (linkRight > scrollLeft + visibleWidth) {
            navInner.scrollLeft = linkRight - visibleWidth + 8;
          }
        }
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        openAccordionForHash(targetId);
        const prefersReduced = settings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        history.pushState(null, '', `#${targetId}`);
        updateActiveNavLink(targetId);
      }
    });
  });

  document.querySelectorAll('.back-to-top-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const prefersReduced = settings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      history.pushState(null, '', ' ');
      updateActiveNavLink('themes');
    });
  });

  const getStickyOffset = () => {
    const nav = document.querySelector('.settings-nav');
    return (nav ? nav.offsetHeight : 52) + 16;
  };

  const calculateActiveSection = () => {
    // If at or near the top, Themes is active
    if (typeof window === 'undefined' || window.scrollY <= 15) {
      return 'themes';
    }

    // If scrolled to bottom, active is the last section
    const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 15;
    if (isAtBottom && sections.length) {
      return sections[sections.length - 1].id;
    }

    const stickyOffset = getStickyOffset();
    let currentId = 'general';

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= stickyOffset) {
        currentId = section.id;
      } else {
        break;
      }
    }

    return currentId;
  };

  let scrollTicking = false;
  const onScroll = () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        const activeSection = calculateActiveSection();
        updateActiveNavLink(activeSection);
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#general') {
      window.scrollTo(0, 0);
      updateActiveNavLink('general');
    } else {
      const hashId = window.location.hash.slice(1);
      const targetEl = document.getElementById(hashId);
      if (targetEl) {
        setTimeout(() => {
          openAccordionForHash(hashId);
          updateActiveNavLink(hashId);
          const prefersReduced = settings?.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        }, 120);
      }
    }
  }
}

function initAccordions() {
  const accordions = document.querySelectorAll('.settings-accordion, .studio-accordion');
  accordions.forEach((acc) => {
    acc.open = false; // Every dropdown starts strictly closed on every page load
  });

  // Expand all / Collapse all buttons
  $('btnStudioExpandAll')?.addEventListener('click', () => {
    document.querySelectorAll('.studio-accordion').forEach((acc) => {
      acc.open = true;
    });
  });

  $('btnStudioCollapseAll')?.addEventListener('click', () => {
    document.querySelectorAll('.studio-accordion').forEach((acc) => {
      acc.open = false;
    });
  });
}

function openAccordionForHash(hash) {
  if (!hash) return;
  const targetId = hash.replace(/^#/, '');
  const targetEl = document.getElementById(targetId);
  if (!targetEl) return;

  // Auto-expand themes if hash points to #themes or an element inside it
  if (targetId === 'themes' || targetEl.closest?.('#themes')) {
    themesDisclosure?.setExpanded(true);
  }

  // Auto-expand voices if hash points to #voices or an element inside it
  if (targetId === 'voices' || targetEl.closest?.('#voices')) {
    voicesDisclosure?.setExpanded(true);
  }

  // Auto-expand sounds if hash points to #sounds or an element inside it
  if (targetId === 'sounds' || targetEl.closest?.('#sounds')) {
    soundsDisclosure?.setExpanded(true);
  }

  // Open any ancestor <details>
  let el = targetEl;
  while (el && el !== document.body) {
    if (el.tagName === 'DETAILS' && !el.open) {
      el.open = true;
    }
    el = el.parentElement;
  }

  // Also expand any child accordion inside the target element (e.g. #verdictOverrides section)
  const childAcc = targetEl.querySelector?.('.settings-accordion, .studio-accordion');
  if (childAcc && !childAcc.open) {
    childAcc.open = true;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    openAccordionForHash(window.location.hash);
  });
}

(async function init() {
  await cleanupLegacyData();
  settings = await getSettings();
  themes = await loadAllThemes(settings);
  personas = await loadPersonas();
  bindFirstRunNotice();
  bindNav();
  bindGeneral();
  bindSimulator();
  bindSearch();
  bindVoice();
  bindVoiceSearch();
  populateVoiceSelectorDropdowns();
  initDisclosures();
  updateThemesSummary();
  updateVoicesSummary();
  updateSoundsSummary();
  updateStickyBar();
  renderVerdictOverrides();
  bindStudio();
  initAccordions();
  openAccordionForHash(window.location.hash);

  onStorageChanged(async () => {
    settings = await getSettings();
    themes = await loadAllThemes(settings);
    personas = await loadPersonas(settings);
    populateVoiceSelectorDropdowns();
    updateStickyBar();
    updateThemesSummary();
    updateVoicesSummary();
    updateSoundsSummary();
    if (hasRenderedThemes) {
      renderTagFilters();
      renderGallery();
    }
    if (hasRenderedVoices) {
      renderVoiceTagFilters();
      renderVoices();
    }
    if (hasRenderedSounds) {
      renderSounds();
    }
  });
})();

