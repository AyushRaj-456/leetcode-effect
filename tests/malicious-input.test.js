import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTheme,
  validateThemePack,
  safeSanitizeTheme,
  safeParseThemeFile,
  isSafeColor,
  hasMarkup,
  MAX_IMAGE_BYTES,
  MAX_AUDIO_BYTES,
} from '../src/themes/validate.js';

function createBaseValidTheme(overrides = {}) {
  return {
    schema: 1,
    id: 'valid-theme',
    name: 'Valid Theme',
    description: 'A completely clean theme for testing',
    author: 'Tester',
    version: '1.0.0',
    tags: ['clean', 'test'],
    accepted: {
      strip: {
        background: { type: 'solid', value: '#14141a' },
        accentColor: '#1f4bff',
        text: { main: 'ACCEPTED', sub: 'Beats 100%', color: '#ffffff', font: 'impact' },
        speedLines: true,
        image: null,
      },
      overlay: { tint: 'rgba(0,0,0,0.3)' },
      sound: { sources: ['builtin:victory-rise'], volume: 1 },
    },
    rejected: {
      strip: {
        background: { type: 'solid', value: '#14141a' },
        accentColor: '#b71c1c',
        text: { main: 'WRONG ANSWER', sub: 'Try again', color: '#ffffff', font: 'impact' },
        speedLines: false,
        image: null,
      },
      overlay: { tint: 'rgba(0,0,0,0.3)' },
      sound: { sources: ['builtin:defeat-down'], volume: 1 },
    },
    ...overrides,
  };
}

test('prototype pollution keys are completely neutralized and dropped', () => {
  const evilJson = JSON.stringify({
    schema: 1,
    id: 'evil-theme',
    name: 'Evil Theme',
    __proto__: { pollutedKey: 'pwned' },
    constructor: { prototype: { constructorPolluted: 'pwned' } },
    accepted: {
      strip: {
        background: { type: 'solid', value: '#000000' },
        text: { main: 'WIN' },
      },
    },
    rejected: {
      strip: {
        background: { type: 'solid', value: '#000000' },
        text: { main: 'LOSE' },
      },
    },
  });

  const res = safeParseThemeFile(evilJson);
  assert.equal(res.ok, true);

  // Global prototypes must NOT be polluted
  assert.equal(Object.prototype.pollutedKey, undefined);
  assert.equal(Object.prototype.constructorPolluted, undefined);
  assert.equal({}.pollutedKey, undefined);

  // Sanitized theme object must NOT have prototype pollution keys
  assert.equal(Object.prototype.hasOwnProperty.call(res.theme, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(res.theme, 'constructor'), false);
});

test('safeSanitizeTheme copies ONLY known whitelist schema properties', () => {
  const rogueObject = {
    schema: 1,
    id: 'rogue-theme',
    name: 'Rogue',
    evilProperty: 'secret_leak',
    randomPayload: [1, 2, 3],
    accepted: {
      strip: {
        background: { type: 'solid', value: '#111' },
        text: { main: 'WIN' },
        unauthorizedCss: 'display:none',
      },
    },
    rejected: {
      strip: {
        background: { type: 'solid', value: '#222' },
        text: { main: 'FAIL' },
      },
    },
  };

  const clean = safeSanitizeTheme(rogueObject);
  assert.equal(clean.id, 'rogue-theme');
  assert.equal(clean.evilProperty, undefined);
  assert.equal(clean.randomPayload, undefined);
  assert.equal(clean.accepted.strip.unauthorizedCss, undefined);
});

test('script tags and HTML markup are rejected across all text fields', () => {
  // Script tag in name
  const t1 = createBaseValidTheme({ name: '<script>alert(1)</script>' });
  const r1 = validateTheme(t1);
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.includes('markup')));

  // Img onerror in description
  const t2 = createBaseValidTheme({ description: 'Normal start <img src=x onerror=alert(1)>' });
  const r2 = validateTheme(t2);
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.includes('markup')));

  // Tags containing HTML
  const t3 = createBaseValidTheme({ tags: ['safe', '<b style="color:red">hack</b>'] });
  const r3 = validateTheme(t3);
  assert.equal(r3.ok, false);
  assert.ok(r3.errors.some((e) => e.includes('markup')));

  // Main text containing script
  const t4 = createBaseValidTheme();
  t4.accepted.strip.text.main = '<script>fetch("http://evil")</script>';
  const r4 = validateTheme(t4);
  assert.equal(r4.ok, false);
  assert.ok(r4.errors.some((e) => e.includes('markup')));

  // Sub text containing iframe
  const t5 = createBaseValidTheme();
  t5.rejected.strip.text.sub = '<iframe src="//evil.com"></iframe>';
  const r5 = validateTheme(t5);
  assert.equal(r5.ok, false);
  assert.ok(r5.errors.some((e) => e.includes('markup')));

  assert.equal(hasMarkup('<svg onload=alert(1)>'), true);
  assert.equal(hasMarkup('Clean normal text 100%'), false);
});

test('huge strings and length caps are strictly enforced', () => {
  // Name > 40 chars
  const t1 = createBaseValidTheme({ name: 'A'.repeat(45) });
  assert.equal(validateTheme(t1).ok, false);

  // Description > 200 chars
  const t2 = createBaseValidTheme({ description: 'B'.repeat(210) });
  assert.equal(validateTheme(t2).ok, false);

  // Main text > 60 chars
  const t3 = createBaseValidTheme();
  t3.accepted.strip.text.main = 'C'.repeat(65);
  assert.equal(validateTheme(t3).ok, false);

  // Sub text > 100 chars
  const t4 = createBaseValidTheme();
  t4.accepted.strip.text.sub = 'D'.repeat(105);
  assert.equal(validateTheme(t4).ok, false);

  // Tags > 20 items
  const t5 = createBaseValidTheme({ tags: Array.from({ length: 25 }, (_, i) => `tag${i}`) });
  assert.equal(validateTheme(t5).ok, false);

  // Tag length > 30 chars
  const t6 = createBaseValidTheme({ tags: ['E'.repeat(35)] });
  assert.equal(validateTheme(t6).ok, false);
});

test('malicious, dangerous, or unparseable colors are rejected', () => {
  assert.equal(isSafeColor('javascript:alert(1)'), false);
  assert.equal(isSafeColor('url("http://evil.com/leak")'), false);
  assert.equal(isSafeColor('expression(alert(1))'), false);
  assert.equal(isSafeColor('<style>body{color:red}</style>'), false);
  assert.equal(isSafeColor('#xyz123'), false);
  assert.equal(isSafeColor('not-a-color-at-all'), false);
  assert.equal(isSafeColor('rgb(255, 0)'), false); // incomplete params

  // Safe colors must pass
  assert.equal(isSafeColor('#ffffff'), true);
  assert.equal(isSafeColor('#00e5ff'), true);
  assert.equal(isSafeColor('rgba(255, 46, 99, 0.22)'), true);
  assert.equal(isSafeColor('hsl(120, 100%, 50%)'), true);
  assert.equal(isSafeColor('transparent'), true);
  assert.equal(isSafeColor('black'), true);

  const tBad = createBaseValidTheme();
  tBad.accepted.strip.accentColor = 'javascript:alert(1)';
  assert.equal(validateTheme(tBad).ok, false);

  const tBadBg = createBaseValidTheme();
  tBadBg.accepted.strip.background = { type: 'solid', value: 'url(http://evil.com)' };
  assert.equal(validateTheme(tBadBg).ok, false);
});

test('remote HTTP/HTTPS and script URLs in image and audio are rejected', () => {
  // Remote image
  const tImgHttp = createBaseValidTheme();
  tImgHttp.accepted.strip.image = { src: 'http://evil.com/image.png', position: 'right' };
  assert.equal(validateTheme(tImgHttp).ok, false);

  const tImgHttps = createBaseValidTheme();
  tImgHttps.accepted.strip.image = { src: 'https://evil.com/image.png', position: 'right' };
  assert.equal(validateTheme(tImgHttps).ok, false);

  const tImgProtoRel = createBaseValidTheme();
  tImgProtoRel.accepted.strip.image = { src: '//evil.com/image.png', position: 'right' };
  assert.equal(validateTheme(tImgProtoRel).ok, false);

  // Remote audio
  const tSndHttp = createBaseValidTheme();
  tSndHttp.accepted.sound.sources = ['http://evil.com/sound.mp3'];
  assert.equal(validateTheme(tSndHttp).ok, false);

  const tSndJs = createBaseValidTheme();
  tSndJs.accepted.sound.sources = ['javascript:alert(1)'];
  assert.equal(validateTheme(tSndJs).ok, false);
});

test('giant media payloads exceeding individual caps are rejected', () => {
  // Giant image > 2 MB
  const giantImageBytes = MAX_IMAGE_BYTES + 50000;
  const giantBase64 = 'A'.repeat(Math.ceil((giantImageBytes * 4) / 3));
  const tGiantImg = createBaseValidTheme();
  tGiantImg.accepted.strip.image = {
    src: `data:image/png;base64,${giantBase64}`,
    position: 'right',
  };
  const resImg = validateTheme(tGiantImg);
  assert.equal(resImg.ok, false);
  assert.ok(resImg.errors.some((e) => e.includes('exceeds 2 MB limit')));

  // Giant audio > 5 MB
  const giantAudioBytes = MAX_AUDIO_BYTES + 50000;
  const giantAudioB64 = 'B'.repeat(Math.ceil((giantAudioBytes * 4) / 3));
  const tGiantSnd = createBaseValidTheme();
  tGiantSnd.accepted.sound.sources = [`data:audio/mp3;base64,${giantAudioB64}`];
  const resSnd = validateTheme(tGiantSnd);
  assert.equal(resSnd.ok, false);
  assert.ok(resSnd.errors.some((e) => e.includes('exceeds 5 MB limit')));
});

test('SVG images with embedded scripts or event handlers are rejected', () => {
  const maliciousSvg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
  const b64 = Buffer.from(maliciousSvg).toString('base64');
  const t = createBaseValidTheme();
  t.accepted.strip.image = {
    src: `data:image/svg+xml;base64,${b64}`,
    position: 'right',
  };
  const res = validateTheme(t);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('executable scripts')));
});

test('validateThemePack rejects corrupted packs and duplicate theme IDs', () => {
  const t1 = createBaseValidTheme({ id: 'theme-alpha', name: 'Alpha' });
  const t2 = createBaseValidTheme({ id: 'theme-alpha', name: 'Duplicate Alpha' });

  // Duplicate ID pack
  const dupPack = {
    schema: 1,
    type: 'theme-pack',
    name: 'Duplicate Pack',
    themes: [t1, t2],
  };
  const resDup = validateThemePack(dupPack);
  assert.equal(resDup.ok, false);
  assert.ok(resDup.errors.some((e) => e.includes("Duplicate theme id 'theme-alpha'")));

  // Pack with script injection in pack name
  const evilPackName = {
    schema: 1,
    type: 'theme-pack',
    name: '<script>alert(1)</script>',
    themes: [t1],
  };
  assert.equal(validateThemePack(evilPackName).ok, false);

  // Valid pack
  const validPack = {
    schema: 1,
    type: 'theme-pack',
    name: 'Clean Community Pack',
    themes: [t1, createBaseValidTheme({ id: 'theme-beta', name: 'Beta' })],
  };
  assert.equal(validateThemePack(validPack).ok, true);
});
