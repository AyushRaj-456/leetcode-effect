import test from 'node:test';
import assert from 'node:assert/strict';

// Set up mock chrome storage before importing storage-dependent modules
const mockLocalStorage = {
  settings: {
    customPersonas: [],
    voiceIds: ['deep-commander'],
  },
};

globalThis.chrome = {
  storage: {
    local: {
      get: (keys, cb) => {
        if (typeof keys === 'string') {
          cb({ [keys]: mockLocalStorage[keys] });
        } else {
          const res = {};
          const list = Array.isArray(keys) ? keys : Object.keys(keys);
          for (const k of list) {
            res[k] = mockLocalStorage[k];
          }
          cb(res);
        }
      },
      set: (items, cb) => {
        Object.assign(mockLocalStorage, items);
        if (cb) cb();
      },
      _store: mockLocalStorage,
    },
    sync: {
      get: (keys, cb) => cb({}),
      set: (items, cb) => { if (cb) cb(); },
    },
    onChanged: {
      addListener: () => {},
    },
  },
};

const {
  exportPersona,
  importPersonaFile,
  installImportedPersona,
  generatePersonaId,
  createBlankPersona,
} = await import('../src/voice/package.js');
const { getVoiceInstallHelp } = await import('../src/voice/tts-match.js');

test('generatePersonaId generates clean, unique slugs', () => {
  assert.equal(generatePersonaId('Heroic Knight'), 'heroic-knight');
  assert.equal(generatePersonaId('!@#$%^'), 'custom-voice');
  assert.equal(generatePersonaId('Heroic Knight', ['heroic-knight']), 'heroic-knight-2');
  assert.equal(generatePersonaId('Heroic Knight', ['heroic-knight', 'heroic-knight-2']), 'heroic-knight-3');
});

test('createBlankPersona creates valid schema persona', () => {
  const p = createBlankPersona('test-voice', 'Test Voice');
  assert.equal(p.schema, 1);
  assert.equal(p.id, 'test-voice');
  assert.equal(p.name, 'Test Voice');
  assert.ok(Array.isArray(p.lines.accepted));
  assert.ok(Array.isArray(p.lines.rejected));
});

test('exportPersona prepares persona for download as .lcfx-voice.json', async () => {
  const p = createBlankPersona('exported-voice', 'Exported Voice');
  const res = await exportPersona(p, { includeMedia: false });
  assert.equal(res.ok, true);
  assert.equal(res.filename, 'exported-voice.lcfx-voice.json');
  assert.equal(typeof res.json, 'string');

  const parsed = JSON.parse(res.json);
  assert.equal(parsed.id, 'exported-voice');
  assert.equal(parsed.name, 'Exported Voice');
});

test('exportPersona rejects invalid input', async () => {
  await assert.rejects(async () => {
    await exportPersona(null);
  }, /Invalid persona object/);

  await assert.rejects(async () => {
    await exportPersona('not-a-persona');
  }, /Invalid persona object/);
});

test('importPersonaFile safely parses valid JSON', () => {
  const p = createBlankPersona('valid-voice', 'Valid Voice');
  const res = importPersonaFile(JSON.stringify(p));
  assert.equal(res.ok, true);
  assert.equal(res.persona.id, 'valid-voice');
});

test('importPersonaFile rejects invalid, malicious, or malformed inputs', () => {
  // Empty
  assert.equal(importPersonaFile('').ok, false);
  assert.equal(importPersonaFile('   ').ok, false);
  assert.equal(importPersonaFile(null).ok, false);

  // Invalid JSON
  const invalidJson = importPersonaFile('{ broken');
  assert.equal(invalidJson.ok, false);
  assert.ok(invalidJson.errors?.length > 0);

  // Non-object
  assert.equal(importPersonaFile('123').ok, false);
  assert.equal(importPersonaFile('"string"').ok, false);

  // Script tags in name or text
  const xssPersona = createBlankPersona('xss', '<script>alert(1)</script>');
  assert.equal(importPersonaFile(JSON.stringify(xssPersona)).ok, false);

  const xssLinePersona = createBlankPersona('xss-line', 'Safe Name');
  xssLinePersona.lines.accepted.push({ text: 'Hello <img src=x onerror=alert(1)>' });
  assert.equal(importPersonaFile(JSON.stringify(xssLinePersona)).ok, false);

  // Disallowed remote URL in src
  const remotePersona = createBlankPersona('remote-voice', 'Remote Voice');
  remotePersona.lines.accepted[0].src = 'https://malicious.com/audio.mp3';
  assert.equal(importPersonaFile(JSON.stringify(remotePersona)).ok, false);

  // Prototype pollution keys neutralized
  const pollutionStr = '{"schema":1,"id":"pollute","name":"Pollute","tts":{"lang":"en-US"},"lines":{"accepted":[{"text":"ok"}],"rejected":[{"text":"no"}]},"__proto__":{"polluted":true}}';
  const pollRes = importPersonaFile(pollutionStr);
  assert.equal(pollRes.ok, true);
  assert.equal(Object.prototype.polluted, undefined);
});

test('installImportedPersona resolves ID collisions with replace and keep-both', async () => {
  mockLocalStorage.settings.customPersonas = [];
  mockLocalStorage.settings.voiceIds = [];

  const p1 = createBlankPersona('voice-a', 'Voice A');

  // 1. Initial install
  const ins1 = await installImportedPersona(p1);
  assert.equal(ins1.ok, true);
  assert.equal(mockLocalStorage.settings.customPersonas.length, 1);
  assert.equal(mockLocalStorage.settings.customPersonas[0].id, 'voice-a');
  assert.ok(mockLocalStorage.settings.voiceIds.includes('voice-a'));

  // 2. Collision replace
  const p1Updated = createBlankPersona('voice-a', 'Voice A Updated');
  const ins2 = await installImportedPersona(p1Updated, { collisionStrategy: 'replace' });
  assert.equal(ins2.ok, true);
  assert.equal(mockLocalStorage.settings.customPersonas.length, 1);
  assert.equal(mockLocalStorage.settings.customPersonas[0].name, 'Voice A Updated');

  // 3. Collision keep-both
  const p1Duplicate = createBlankPersona('voice-a', 'Voice A');
  const ins3 = await installImportedPersona(p1Duplicate, { collisionStrategy: 'keep-both' });
  assert.equal(ins3.ok, true);
  assert.equal(mockLocalStorage.settings.customPersonas.length, 2);
  assert.equal(mockLocalStorage.settings.customPersonas[1].id, 'voice-a-copy');
  assert.ok(mockLocalStorage.settings.customPersonas[1].name.includes('(Imported)'));
});

test('getVoiceInstallHelp provides platform-specific guidance without remote calls', () => {
  const winHelp = getVoiceInstallHelp('en', 'win32');
  assert.ok(winHelp.includes('Windows'));
  assert.ok(winHelp.includes('Settings'));

  const macHelp = getVoiceInstallHelp('ja', 'macintosh');
  assert.ok(macHelp.includes('macOS'));

  const chromeHelp = getVoiceInstallHelp('fr', 'cros');
  assert.ok(chromeHelp.includes('ChromeOS'));

  const androidHelp = getVoiceInstallHelp('es', 'android');
  assert.ok(androidHelp.includes('Android'));
});
