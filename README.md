<div align="center">
  <img src="icons/icon128.png" alt="LeetCode Effects icon" width="80" height="80">
  <h1>LeetCode Effects</h1>
  <p>A Manifest V3 Chrome extension that plays themed screen overlays, synthesized sound effects, and voice reactions when your LeetCode submissions finish.</p>

  <p>
    <a href="https://chromewebstore.google.com/detail/lgonggjmpogbdhchdjlojdnhaialbnbj?utm_source=item-share-cb">
      <img src="https://img.shields.io/badge/Chrome%20Web%20Store-Install-4285F4?logo=googlechrome&logoColor=white" alt="Install from Chrome Web Store">
    </a>
    <a href="https://github.com/AyushRaj-456/leetcode-effect/actions/workflows/ci.yml">
      <img src="https://github.com/AyushRaj-456/leetcode-effect/actions/workflows/ci.yml/badge.svg" alt="CI">
    </a>
    <img src="https://img.shields.io/badge/Chrome-MV3%20(%E2%89%A5111)-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Manifest V3 (111+)">
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT">
    </a>
  </p>
</div>

---

## Overview

LeetCode Effects adds immediate audio-visual feedback to LeetCode problem and contest submissions without modifying LeetCode's page theme or adding an external progression system.

- **Pure effects extension:** No XP, levels, ranks, achievements, or stored streak counters. LeetCode already tracks your progress.
- **Everything unlocked by default:** All 60 preset themes, 64 synthesized sound effects, 25 voice personas, and studio creation tools are available from installation.
- **No page restyling:** Leaves LeetCode's native light/dark UI intact and renders effects inside an isolated, closed Shadow DOM overlay that automatically cleans up after playback.
- **Strict submission detection:** Distinguishes real `Submit` results from `Run` tests and historical submission views so effects never misfire.

---

## Features

### Visuals & Themes
- **60 built-in preset themes:** Covers anime, arcade, cyberpunk, retro terminal, minimalist, cosmic, weather, and seasonal styles, plus a **Surprise me** mode (enabled by default) that picks a random theme on each result.
- **21 procedural background scenes:** Canvas 2D, SVG, and CSS scene engines (such as `rocket`, `thunderstorm`, `aurora-night`, `hyperspace-jump`, `volcanic-eruption`, and `neon-coast-sunset`) with adaptive frame-rate scaling.
- **Verdict-specific visual personalities:** Distinct animations for specific outcomes, including a desaturated slam on `Wrong Answer`, pulsing banner on `Time Limit Exceeded`, glitched text on `Compile Error`, and scanline overlay on `Runtime Error`.
- **Template tokens:** Dynamic strip text using `{problem}`, `{difficulty}`, `{verdict}`, `{verdictLabel}`, `{runtime}`, `{runtimePercentile}`, and `{memoryPercentile}`.

### Audio & Sound Library
- **64 built-in Web Audio sound effects:** Original synthesized audio across 13 categories (`Victory`, `Arcade`, `Sci-Fi`, `Action`, `Dramatic`, `Zen`, `Defeat`, `Comedy`, `Weather`, `Space`, `City`, `Ambience`, `Impacts`).
- **Master audio safety:** Routed through a Web Audio `DynamicsCompressorNode` and `WaveShaperNode` ceiling limiter (`-1.0 dBFS`), with automatic ambient audio ducking while voice lines play.
- **Custom audio support:** Upload `MP3`, `WAV`, `OGG`, or `M4A` files (up to 5 MB) or record up to 6 seconds directly from your microphone, complete with a waveform **Trim & Tune** editor and loudness auto-normalization.

### Voice Personas
- **25 built-in voice personas:** Multi-language personas (including English, Japanese, Korean, and French) powered by the browser's Web Speech API (`speechSynthesis`), with strict language-lock voice matching (`src/voice/tts-match.js`) so a persona never speaks in the wrong language.
- **Context-aware lines:** Selects lines based on submission context:
  - **Wins:** `accepted_first_try` (attempt 1 in session) -> `accepted_hard` (Hard problems) -> `accepted`.
  - **Losses:** `mercy` (after 5 consecutive failures in the current session) -> verdict-specific line (e.g., `rejected_time_limit`) -> `rejected`.
- **Multi-voice shuffle:** Select one voice for consistent playback, or tick multiple voices to pick one at random without back-to-back repeats.

### Create Your Own (Studio)
- **Theme Builder:** Start from scratch or any preset to customize Accepted and Rejected sides independently—background scenes, solid or multi-stop gradients, 5 font families (`impact`, `brush`, `serif`, `mono`, `clean`), accent/tint colors, conic speed lines, sound pools, and optional cut-out artwork (`PNG`, `JPG`, `WebP`, `SVG` up to 2 MB, rendered strictly in `<img>`). Includes undo/redo history and a live interactive preview.
- **Guided Voice Recorder & Voice Studio:** 5-step recording wizard (8-line Quick set or ~30-line Full set) with a 3-2-1 countdown, 6-second auto-stop, live input level meter, quality feedback, keyboard shortcuts (`Space` to record/stop, `Enter` to keep, `R` to retry), and IndexedDB draft autosave.
- **Automated audio cleanup & 12 voice effects:** Recorded clips pass through DC offset removal, silence trimming, `-16 LUFS` loudness normalization, 5 ms edge fades, and 24 kHz mono WAV encoding. Apply 12 reversible effect presets (`Natural`, `Deeper`, `Higher`, `Warm`, `Bright`, `Radio`, `Telephone`, `Megaphone`, `Big hall`, `Small room`, `Robot`, `Announcer`) or 6 fine-tune sliders (`Pitch`, `Speed`, `Depth`, `Brightness`, `Room`, `Volume`) plus noise reduction.
- **Portable `.lcfx` import/export:** Export and import single themes (`.lcfx.json`), theme packs (`.lcfx-pack.json`), and custom voices (`.lcfx-voice.json`) with optional embedded base64 media (up to 8 MB), strict schema sanitization, and ID collision handling (`replace` or `keep both`).

### Shareable Victory Cards
- **1200×630 PNG Victory Card:** After an `Accepted` submission, a dismissible `Solved! Share Win` pill appears for 10 seconds to open a locally rendered Canvas card showing the problem title, difficulty badge, runtime/memory percentiles, and active theme visuals—without usernames or source code. Includes clipboard copy, PNG download, and a **Hide problem name (Privacy Mode)** toggle.

### Accessibility & Safety
- **Calmer animations mode:** A single toggle disables screen shake, bright flashes, and speed lines, and respects the OS `prefers-reduced-motion` setting.
- **Photosensitivity flash budget:** Caps viewport flashes at a maximum of 3 per second and 0.5 peak opacity (0 flashes in calmer/safe mode).
- **WCAG AA contrast & keyboard navigation:** All 60 preset themes are verified by CI for WCAG AA large-text contrast (`>= 3.0:1`), and all controls are keyboard accessible and responsive down to 360px.

---

## How Verdict Detection Works

LeetCode Effects uses a two-world detection pipeline designed to avoid false triggers:

1. **Page Hook (`MAIN` world):** `src/content/page-hook.js` loads at `document_start`, wraps `window.fetch` and `XMLHttpRequest`, and registers submission IDs created by actual `POST` submit actions (`/submit/`, `submitQuestion`, `submitCode`). When polling responses (`/submissions/detail/<id>/check/` or GraphQL `submissionDetails`) arrive, it ignores `runcode` test runs and untracked historical submissions, posting verified payloads to the content script.
2. **Scoped DOM Fallback (`content.js`):** `src/content/dom-fallback.js` arms only after a user clicks `Submit` or presses `Ctrl+Enter` / `Cmd+Enter` (ignoring `Run` buttons and submission history tables) in case a network response is missed.
3. **Strict Outcome Resolution:** `src/content/verdict.js` validates `status_code`, `status_msg`, `state`, testcase counts, and error fields across all 7 supported LeetCode verdicts:
   - `Accepted` (`10`)
   - `Wrong Answer` (`11`)
   - `Memory Limit Exceeded` (`12`)
   - `Output Limit Exceeded` (`13`)
   - `Time Limit Exceeded` (`14`)
   - `Runtime Error` (`15`)
   - `Compile Error` (`20`)

   If signals conflict or cannot be confirmed, the evaluator returns `'unknown'` and plays nothing.

---

## Installation

### Chrome Web Store (Recommended)
Install directly from the **[Chrome Web Store](https://chromewebstore.google.com/detail/lgonggjmpogbdhchdjlojdnhaialbnbj?utm_source=item-share-cb)** in Google Chrome `111+` (or a compatible Chromium-based browser), then open or refresh any problem page on `https://leetcode.com`.

### Build from Source (Developer Mode)

#### Prerequisites
- **Google Chrome** `111` or newer (or a Chromium-based browser supporting Manifest V3 `"world": "MAIN"` content scripts).
- **Node.js** `>= 20` and **npm**.

#### Steps
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/AyushRaj-456/leetcode-effect.git
   cd leetcode-effect
   npm install
   ```
2. Build the extension into `dist/`:
   ```bash
   npm run build
   ```
3. Open `chrome://extensions` in Chrome and enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the generated `dist/` directory.
5. Open a problem on `https://leetcode.com` (refresh any already-open LeetCode tabs after installing or reloading).

---

## Usage

1. **Quick Controls (Toolbar Popup):** Click the **LeetCode Effects** icon in Chrome's toolbar to toggle **Effects on**, **Mute sounds**, or **Mute voice**, view your active Theme/Voice/Sound summary, trigger **Play a win** / **Play a loss** previews, or open the full customization page.
2. **Picking Themes, Voices & Sounds:** Open **Open customization** (the extension options page) to browse galleries with live previews, tag filters, and search:
   - **Themes:** Keep **Surprise me** active for a random theme each submission, or select a specific preset or custom theme.
   - **Voices:** Voice is muted by default on fresh install (`Mute voice` checked) with **British Woman** preselected. Uncheck **Mute voice** to enable spoken lines, and tick one or more personas to fix or shuffle voices.
   - **Sounds:** Defaults to **Theme's own sound**, or override globally with any of the 64 built-in sounds.
3. **Per-Result & Verdict Overrides:** Under **Settings -> Advanced settings**:
   - Enable **Use different themes for wins and losses** to assign separate win and loss themes.
   - Open **Use a different theme or sound for specific results** to assign dedicated themes or sounds for `Wrong Answer`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Output Limit Exceeded`, `Runtime Error`, or `Compile Error`.
   - Open **Use a different voice for wins vs losses** to assign distinct personas for accepted vs. rejected results.
4. **Testing & Troubleshooting:** Use the **Submission simulator** and **Voice line scenario tester** under **Advanced settings** to audition any difficulty, verdict, or scenario (including `First try`, `Hard`, and `Mercy`). If an effect doesn't play on LeetCode, open **Troubleshooting** to inspect the last 20 pipeline stages (`S0`–`S12`) and copy a diagnostic report.

---

## Configuration

Key settings persisted in `chrome.storage.local` (defined in `src/shared/storage.js`):

| Setting | Default | Description |
|---|---|---|
| `effectsOn` | `true` | Master toggle for animations, sounds, and voice lines |
| `soundMuted` | `false` | Mutes sound effects without affecting animations or voice |
| `voiceMuted` | `true` | Mutes spoken voice lines (muted by default on fresh install) |
| `volume` | `0.8` | Master sound volume (`0` to `1`) |
| `calmAnimations` | `false` | Disables screen shake, bright flashes, and speed lines |
| `durationScale` | `1` | Animation duration multiplier (`0.6` to `1.6`) |
| `themeMode` | `'random'` | `'random'` (Surprise me) or `'fixed'` |
| `separateWinLossThemes` | `false` | Enables separate theme choices for accepted vs. rejected |
| `verdictThemes` / `verdictSounds` | `{}` | Per-verdict theme and sound overrides for failure results |
| `voiceIds` | `['british-female-natural']` | Ticked voice persona IDs (1 = fixed, 2+ = random shuffle) |
| `voiceLayering` | `'both'` | `'both'`, `'voice-only'`, or `'sfx-only'` |
| `voiceVolume` | `1` | Voice playback volume multiplier (`0` to `1`) |
| `voiceLocalOnly` | `false` | Restricts Web Speech TTS to voices that run locally on your device |
| `voiceOverrides` | `{}` | Optional dedicated persona overrides for wins (`accepted`) or losses (`rejected`) |
| `personaTuning` | `{}` | Per-persona pitch and speed overrides (`0.5` to `2.0`) |
| `hideProblemName` | `false` | Hides the problem title on generated Share Victory Cards |

---

## Permissions

Declared in [`manifest.json`](manifest.json):

| Permission | Purpose |
|---|---|
| `storage` | Persists user preferences, custom theme/persona JSON, `lastWin`, and recent troubleshooting pipeline events locally in `chrome.storage.local`. |
| `unlimitedStorage` | Prevents quota failures when saving custom themes, uploaded audio clips, and locally recorded voice lines. |
| `https://leetcode.com/*` (`host_permissions`) | Required to inject the `MAIN`-world network observer (`page-hook.js`) and isolated content script (`content.js`) on LeetCode pages to detect verdicts and render the overlay. |

*Note: `content_scripts` and `web_accessible_resources` also list `http://localhost/*` and `http://127.0.0.1/*` to support running the local Playwright E2E test server (`tests/e2e/`).*

---

## Privacy

Based on the extension source code and [`docs/PRIVACY.md`](docs/PRIVACY.md):

- **No external servers or telemetry:** The extension contains no analytics SDKs, tracking scripts, or remote API calls to third-party servers.
- **No source code collection:** Submission hooks only read verdict metadata (`status_code`, `status_msg`, runtime/memory percentiles, and problem slug/difficulty). Your submitted code is never read, logged, or stored.
- **Local-only storage:** Settings and JSON definitions live in `chrome.storage.local`; uploaded images, custom sounds, and voice recordings are stored locally in IndexedDB (`leetcode-effects/assets`). Session attempt and consecutive-failure counters (`src/content/session.js`) stay strictly in tab memory and are never written to disk.
- **Strict input validation:** Theme and persona validators (`src/themes/validate.js`, `src/voice/validate.js`) reject remote `http:`/`https:`/`file:`/`blob:`/`javascript:` URLs and HTML markup, and render SVG artwork strictly via static `<img>` tags.
- **Offline voice & share controls:** Enable **Only use voices that run on this device** (`voiceLocalOnly`) to avoid cloud-backed browser TTS voices, and **Hide problem name** (`hideProblemName`) when sharing Victory Cards.

---

## Project Structure

```text
manifest.json              Chrome Extension Manifest V3 configuration
build.mjs                  esbuild bundler (bundles src/ and copies statics to dist/)
src/
  background/              Service worker (install defaults, NEW badge, settings migration)
  content/                 page-hook.js, detector, DOM fallback, strict verdict engine,
                           overlay renderer, 21 scene engines, Web Audio synth, session tracker
  options/                 Full customization page, galleries, Custom Studio, diagnostics
  popup/                   Toolbar popup (quick toggles, active summary, win/loss previews)
  share/                   1200x630 Canvas Victory Card generator and share modal
  shared/                  Constants, chrome.storage.local wrapper, IndexedDB asset manager,
                           selection resolver, S0-S12 pipeline logger
  themes/                  Preset/custom theme loader, schema/security validator, studio & pack I/O
  voice/                   Persona loader, context selector, TTS voice matcher, DSP cleanup & FX
themes/                    60 preset theme JSON files (themes/presets/) and index.json
voices/                    25 voice persona JSON files (voices/personas/) and index.json
assets/                    15 original SVG cut-outs, logos, and asset licensing log (LICENSING.md)
scripts/                   CLI validators (themes, contrast, voices, sound levels) and packager
tests/                     Node test runner unit tests and Playwright E2E suite (tests/e2e/)
docs/                      Architecture, detection spec, theme/voice formats, privacy & accessibility docs
```

---

## Technologies Used

- **Platform & Packaging:** Chrome Extensions Manifest V3, JavaScript (ES Modules), `esbuild`
- **Browser APIs:** Web Audio API (`AudioContext`, `OfflineAudioContext`, `DynamicsCompressorNode`, `WaveShaperNode`, `BiquadFilterNode`, `ConvolverNode`), Web Speech API (`speechSynthesis`), `MediaRecorder` / `getUserMedia` (on-demand for custom recordings), Shadow DOM (`closed`), HTML5 Canvas 2D, IndexedDB, `chrome.storage.local`
- **Tooling & Testing:** Node.js (`node:test`), ESLint, `jsdom`, Playwright, GitHub Actions

---

## Development

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Runs `esbuild` in watch mode (`build.mjs --watch`) with inline sourcemaps |
| `npm run build` | Builds production extension bundle into `dist/` |
| `npm run lint` | Runs ESLint across the repository |
| `npm test` | Runs the unit test suite via `node --test` |
| `npm run test:coverage` | Runs unit tests with coverage reporting |
| `npm run test:e2e` | Runs Playwright end-to-end tests against a local mock LeetCode server |
| `npm run themes:check` | Validates all preset themes and asset references |
| `npm run themes:contrast` | Verifies WCAG AA large-text contrast (`>= 3.0:1`) across all presets |
| `npm run voices:check` | Validates all voice persona JSON files and clip references |
| `npm run sounds:measure` | Measures peak/loudness levels of synthesized sounds |
| `npm run package` | Builds `dist/` and archives `leetcode-effects-<version>.zip` |

When developing locally with `npm run dev`, click the reload icon on the extension card in `chrome://extensions` and refresh your LeetCode tab after edits.

---

## Contributing

Contributions are welcome. Before opening a pull request:

1. **Run the verification suite** locally before submitting (matching [`.github/workflows/ci.yml`](.github/workflows/ci.yml), plus voice checks):
   ```bash
   npm run lint
   npm run build
   npm run themes:check
   npm run themes:contrast
   npm run voices:check
   npm run test:coverage
   npm run test:e2e
   ```
2. **Asset licensing:** Only submit original, CC0, or properly redistributable assets, and document every bundled asset in [`assets/LICENSING.md`](assets/LICENSING.md). Never include copyrighted audio or clips from games, anime, movies, or music.
3. **UI & schema rules:** Keep visible UI copy in plain language with zero emojis (verified by `tests/emoji.test.js`), and ensure any new themes or voice personas pass `themes:check`, `themes:contrast`, and `voices:check`.

For deeper technical context, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/RESULT_DETECTION.md`](docs/RESULT_DETECTION.md), [`docs/THEME_FORMAT.md`](docs/THEME_FORMAT.md), and [`docs/CUSTOM_VOICE.md`](docs/CUSTOM_VOICE.md).

---

## License

This project is licensed under the [MIT License](LICENSE).
