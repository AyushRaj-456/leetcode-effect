// Creates leetcode-effects-<version>.zip from dist/ (for the Chrome Web Store).
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import process from 'node:process';
import path from 'node:path';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const outName = `leetcode-effects-${version}.zip`;
const outPath = path.resolve(outName);

try {
  execSync('node build.mjs', { stdio: 'inherit' });
  if (existsSync(outPath)) {
    rmSync(outPath, { force: true });
  }

  if (process.platform === 'win32') {
    try {
      execSync(`tar -a -c -f "${outPath}" *`, { cwd: 'dist', stdio: 'inherit' });
    } catch {
      execSync(`powershell -NoProfile -Command "Compress-Archive -Path dist\\* -DestinationPath '${outPath}' -Force"`, { stdio: 'inherit' });
    }
  } else {
    execSync(`zip -r "${outPath}" . -x "*.map"`, { cwd: 'dist', stdio: 'inherit' });
  }
  console.log(`Created ${outName}`);
} catch (err) {
  console.error('Failed to create package:', err.message);
}
