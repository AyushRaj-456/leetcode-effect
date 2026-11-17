# 17 Firefox and Edge support

Read `CLAUDE.md`, `manifest.json`, `build.mjs`.

## Goal
Ship to Edge (near-identical) and Firefox.

## Tasks
1. Edge: confirm the Chrome build works unchanged and document Edge Add-ons submission.
2. Firefox: create a build target (`npm run build:firefox`) with a generated manifest: `browser_specific_settings.gecko`, `background.scripts` instead of a service worker if needed, and replace `"world": "MAIN"` handling with a Firefox-compatible injection (injecting `page-hook.js` via a `<script src>` element from the content script using `web_accessible_resources`, or `wrappedJSObject` approach). Explain the choice.
3. Use a tiny `src/shared/browser.js` wrapper (`globalThis.browser ?? globalThis.chrome`) and remove direct `chrome.*` usage elsewhere.
4. Verify audio, IndexedDB, Shadow DOM and `structuredClone` behave the same. Report differences.
5. Add the Firefox build to CI and the release script.

## Acceptance
The Firefox build loads via `about:debugging`, detects a mock submission and plays the animation.
