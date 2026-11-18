import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Unicode property escape matching emojis, pictographs, and variation selector U+FE0F
const emojiRegex = /[\p{Extended_Pictographic}\uFE0F]/u;

test('emoji detector differentiates emojis from standard international text and plain arrows', () => {
  // Test common languages used in the extension
  assert.equal(emojiRegex.test('English text with numbers 1234, symbols () - /'), false);
  assert.equal(emojiRegex.test('日本語テキスト 完了! 素晴らしい'), false);
  assert.equal(emojiRegex.test('한국어 텍스트 완료! 대단해요'), false);
  assert.equal(emojiRegex.test('हिन्दी पाठ शाबाश बहुत बढ़िया'), false);
  assert.equal(emojiRegex.test('ಕನ್ನಡ ಪಠ್ಯ ಸೂಪರ್'), false);
  assert.equal(emojiRegex.test('தமிழ் உரை அருமை'), false);

  // Plain directional arrows used in UI and navigation
  assert.equal(emojiRegex.test('←'), false);
  assert.equal(emojiRegex.test('↑'), false);
  assert.equal(emojiRegex.test('→'), false);
  assert.equal(emojiRegex.test('↓'), false);
  assert.equal(emojiRegex.test('▸'), false);
  assert.equal(emojiRegex.test('▾'), false);
  assert.equal(emojiRegex.test('▲'), false);
  assert.equal(emojiRegex.test('▼'), false);
  assert.equal(emojiRegex.test('↑ Back to top'), false);
  assert.equal(emojiRegex.test('Show ▸'), false);
  assert.equal(emojiRegex.test('Hide ▾'), false);

  // Emojis must be properly caught
  assert.equal(emojiRegex.test('🎲'), true);
  assert.equal(emojiRegex.test('⚠️'), true);
  assert.equal(emojiRegex.test('✨'), true);
  assert.equal(emojiRegex.test('🛡️'), true);
  assert.equal(emojiRegex.test('🎉'), true);
  assert.equal(emojiRegex.test('🔊'), true);
  assert.equal(emojiRegex.test('🔇'), true);
});

test('zero emojis present in src/, themes/, voices/, and HTML files', () => {
  const targetDirs = ['src', 'themes', 'voices'];
  const violations = [];

  function scan(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (['.js', '.mjs', '.html', '.css', '.json'].some((ext) => entry.name.endsWith(ext))) {
        const content = readFileSync(fullPath, 'utf8');
        const lines = content.split('\n');
        lines.forEach((line, index) => {
          if (emojiRegex.test(line)) {
            violations.push({
              file: fullPath,
              line: index + 1,
              content: line.trim(),
            });
          }
        });
      }
    }
  }

  targetDirs.forEach((d) => scan(join(process.cwd(), d)));

  assert.equal(
    violations.length,
    0,
    `Found ${violations.length} emoji violations:\n` +
      violations.map((v) => `  ${v.file}:${v.line} -> ${v.content}`).join('\n')
  );
});
