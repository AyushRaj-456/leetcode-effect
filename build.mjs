// Bundles src/ into dist/ (load dist/ as an unpacked extension).
import { context, build } from 'esbuild';
import { cp, mkdir, rm } from 'node:fs/promises';

const watch = process.argv.includes('--watch');
const common = {
  bundle: true,
  format: 'iife',
  target: 'chrome111',
  minify: !watch,
  sourcemap: watch ? 'inline' : false,
  logLevel: 'info',
};

const entryPoints = {
  content: 'src/content/index.js',
  'page-hook': 'src/content/page-hook.js',
  background: 'src/background/service-worker.js',
  options: 'src/options/options.js',
  popup: 'src/popup/popup.js',
};

const statics = [
  ['manifest.json', 'manifest.json'],
  ['src/options/options.html', 'options.html'],
  ['src/options/options.css', 'options.css'],
  ['src/popup/popup.html', 'popup.html'],
  ['src/popup/popup.css', 'popup.css'],
  ['themes', 'themes'],
  ['voices', 'voices'],
  ['assets', 'assets'],
  ['icons', 'icons'],
];

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const [from, to] of statics) await cp(from, `dist/${to}`, { recursive: true });

if (watch) {
  const ctx = await context({ ...common, entryPoints, outdir: 'dist' });
  await ctx.watch();
  console.log('Watching for changes. Reload the extension in chrome://extensions after edits.');
} else {
  await build({ ...common, entryPoints, outdir: 'dist' });
  console.log('Built to dist/');
}
