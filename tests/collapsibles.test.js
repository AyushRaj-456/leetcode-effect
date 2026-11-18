import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const htmlPath = resolve('src/options/options.html');
const html = readFileSync(htmlPath, 'utf8');

test('all details elements start strictly closed without the open attribute', () => {
  // Regex to detect any <details ... open ...> tag
  const openDetailsMatch = html.match(/<details\b[^>]*\bopen\b[^>]*>/gi);
  assert.equal(
    openDetailsMatch,
    null,
    `Found details tags with open attribute on initial load: ${openDetailsMatch?.join(', ')}`
  );

  // Assert expected details elements exist
  assert.ok(html.includes('id="accAdvanced"'), 'accAdvanced must exist');
  assert.ok(html.includes('id="accVoiceOverrides"'), 'accVoiceOverrides must exist');
  assert.ok(html.includes('id="accCategoryTester"'), 'accCategoryTester must exist');
  assert.ok(html.includes('id="accStudioBg"'), 'accStudioBg must exist');
  assert.ok(html.includes('id="accStudioText"'), 'accStudioText must exist');
  assert.ok(html.includes('id="accStudioAccents"'), 'accStudioAccents must exist');
  assert.ok(html.includes('id="accStudioArt"'), 'accStudioArt must exist');
  assert.ok(html.includes('id="accStudioSoundPool"'), 'accStudioSoundPool must exist');
  assert.ok(html.includes('id="accStudioCustomAudio"'), 'accStudioCustomAudio must exist');
  assert.ok(html.includes('id="accStudioVoice"'), 'accStudioVoice must exist');
  assert.ok(html.includes('id="accVerdictOverrides"'), 'accVerdictOverrides must exist');
});

test('Themes gallery disclosure starts collapsed with hidden container and Show button', () => {
  assert.ok(html.includes('id="btnToggleThemes"'), 'btnToggleThemes button must exist');
  assert.ok(html.includes('id="themesSummary"'), 'themesSummary container must exist');
  assert.ok(
    html.includes('id="themesGalleryContent" class="disclosure-content" hidden'),
    'themesGalleryContent must start with hidden attribute'
  );
  assert.ok(
    html.includes('aria-controls="themesGalleryContent"'),
    'btnToggleThemes must have aria-controls="themesGalleryContent"'
  );
  assert.ok(
    html.includes('aria-expanded="false"'),
    'btnToggleThemes must have aria-expanded="false" by default'
  );
});

test('Voices gallery disclosure starts collapsed with hidden container and Show button', () => {
  assert.ok(html.includes('id="btnToggleVoices"'), 'btnToggleVoices button must exist');
  assert.ok(html.includes('id="voicesSummary"'), 'voicesSummary container must exist');
  assert.ok(html.includes('id="btnFeaturedVoicesBadge"'), 'btnFeaturedVoicesBadge button must exist');
  assert.ok(html.includes('id="featuredVoicesCountText"'), 'featuredVoicesCountText element must exist');
  assert.ok(
    html.includes('id="voicesGalleryContent" class="disclosure-content" hidden'),
    'voicesGalleryContent must start with hidden attribute'
  );
  assert.ok(
    html.includes('aria-controls="voicesGalleryContent"'),
    'btnToggleVoices must have aria-controls="voicesGalleryContent"'
  );
});

test('Sounds gallery disclosure starts collapsed with hidden container and Show button', () => {
  assert.ok(html.includes('id="btnToggleSounds"'), 'btnToggleSounds button must exist');
  assert.ok(html.includes('id="soundsSummary"'), 'soundsSummary container must exist');
  assert.ok(
    html.includes('id="soundsGalleryContent" class="disclosure-content" hidden'),
    'soundsGalleryContent must start with hidden attribute'
  );
  assert.ok(
    html.includes('aria-controls="soundsGalleryContent"'),
    'btnToggleSounds must have aria-controls="soundsGalleryContent"'
  );
  assert.ok(
    html.includes('aria-expanded="false"'),
    'btnToggleSounds must have aria-expanded="false" by default'
  );
});

test('Create your own nav link has yellow text only, no icon, and exact label', () => {
  assert.ok(
    html.includes('class="nav-link nav-link-custom" id="navStudio">Create your own</a>') ||
    html.includes('class="nav-link nav-link-custom">Create your own</a>'),
    'Nav link must contain exact text "Create your own" with nav-link-custom class'
  );
  assert.equal(
    html.includes('nav-sparkle-icon'),
    false,
    'Nav link must NOT contain sparkle icon'
  );
});

test('CSS includes thick accent underline and yellow text contrast', () => {
  const cssPath = resolve('src/options/options.css');
  const css = readFileSync(cssPath, 'utf8');

  // Disclosure button thick underline
  assert.ok(css.includes('.disclosure-btn'), 'CSS must define .disclosure-btn');
  assert.ok(css.includes('border-bottom: 3px solid var(--cobalt)'), 'Disclosure button must have 3px accent underline');

  // Custom nav yellow text styling
  assert.ok(css.includes('.nav-link-custom'), 'CSS must define .nav-link-custom');
  assert.ok(css.includes('#92400e'), 'CSS must define amber color in light mode');
  assert.ok(css.includes('#fbbf24'), 'CSS must define amber color in dark mode');
  assert.equal(css.includes('.nav-sparkle-icon'), false, 'CSS must not have .nav-sparkle-icon');
});
