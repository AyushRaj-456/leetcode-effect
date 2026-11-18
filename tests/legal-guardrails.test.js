import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BANNED_PATTERNS = [
  /\bWasted\b/i,
  /\bBusted\b/i,
  /\bMission Passed\b/i,
  /\bMission Complete\b/i,
  /\bYou Died\b/i,
  /\bGrand Theft Auto\b/i,
  /\bRockstar Games\b/i,
  /\bCyberpunk 2077\b/i,
  /\bDark Souls\b/i,
  /\bFromSoftware\b/i,
];

test('no theme, persona, or doc contains banned catchphrases or trademarked game/studio names', () => {
  const targetDirs = ['themes', 'voices', 'docs'];
  const violations = [];

  function scan(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (['.json', '.md', '.js', '.html'].some((ext) => entry.name.endsWith(ext))) {
        // Skip THEME_SOUND_DESIGN.md audit mention or test files if they document what was removed
        if (entry.name === 'THEME_SOUND_DESIGN.md' || entry.name === 'MANUAL_TESTS.md') continue;
        const content = readFileSync(fullPath, 'utf8');
        const lines = content.split('\n');
        lines.forEach((line, index) => {
          for (const pattern of BANNED_PATTERNS) {
            if (pattern.test(line)) {
              violations.push({
                file: fullPath,
                line: index + 1,
                content: line.trim(),
                match: pattern.toString(),
              });
            }
          }
        });
      }
    }
  }

  for (const dir of targetDirs) {
    scan(dir);
  }

  assert.equal(
    violations.length,
    0,
    `Found legal guardrail violations:\n${violations.map((v) => `${v.file}:${v.line} [${v.match}]: "${v.content}"`).join('\n')}`
  );
});
