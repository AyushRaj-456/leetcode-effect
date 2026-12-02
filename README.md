<div align="center">
  <img src="icons/icon128.png" alt="LeetCode Effects icon" width="96" height="96">
  <h1>LeetCode Effects</h1>
  <p><strong>Every LeetCode submit gets a finishing move.</strong></p>
  <p>A Chrome extension that plays a themed animation, a sound and an optional voice line when your LeetCode submission finishes, for wins and misses alike.</p>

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

  <img src="docs/images/hero-ko.jpg" alt="The Boss Fight theme: a red diagonal animation reading K.O., Boss defeated, beats 97.4%, across a code editor after an Accepted Hard problem" width="100%">
  <p><sub>The Boss Fight theme after an Accepted Hard problem. Every screenshot here comes from the extension's real code. The problem page behind the animations is a local demo page.</sub></p>
</div>

---

LeetCode marks a solved problem with a small line of green text. LeetCode Effects turns that result into a moment: a full-screen animation in the style you pick, a sound to match and, if you want one, a voice that reacts. Then it gets out of your way.

- **Nothing to unlock.** All 60 themes, 64 sounds and 25 voices work from the moment you install. There are no XP, levels, ranks, achievements or streaks. LeetCode already tracks your progress.
- **Leaves LeetCode alone.** The extension never restyles the page. Animations draw in their own isolated layer and remove themselves when they finish.
- **Only real submissions.** Clicking Run, reloading the page or opening an old submission never sets it off.
- **Private by design.** No accounts, no analytics and no servers. Your code is never read.

## Contents

- [Install](#install)
- [Using it](#using-it)
- [What's included](#whats-included)
- [Troubleshooting](#troubleshooting)
- [Privacy and permissions](#privacy-and-permissions)
- [How it works](#how-it-works)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## Install

### From the Chrome Web Store (recommended)

1. Install **[LeetCode Effects](https://chromewebstore.google.com/detail/lgonggjmpogbdhchdjlojdnhaialbnbj?utm_source=item-share-cb)**.
2. Refresh any LeetCode tabs you already have open.
3. Open a problem on `https://leetcode.com` and submit a solution.

This needs Google Chrome 111 or newer, or another Chromium-based browser with Manifest V3 support. Only `leetcode.com` is supported.

### From source

You need Node.js 20 or newer and npm.

```bash
git clone https://github.com/AyushRaj-456/leetcode-effect.git
cd leetcode-effect
npm install
npm run build
```

Then load it into Chrome:

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the generated `dist/` folder.
3. Refresh any open LeetCode tabs.

---

## Using it

### Quick controls

<table>
  <tr>
    <td width="270">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/popup-dark.png">
        <img src="docs/images/popup-light.png" alt="The toolbar popup with Effects on, Mute sounds and Mute voice switches, the current theme, voice and sound, Play a win and Play a loss buttons, and an Open customization button" width="250">
      </picture>
    </td>
    <td>
      Click the <strong>LeetCode Effects</strong> icon in the Chrome toolbar to:
      <ul>
        <li>Turn <strong>Effects on</strong> or off, or use <strong>Mute sounds</strong> and <strong>Mute voice</strong>.</li>
        <li>See which theme, voice and sound are active.</li>
        <li>Preview with <strong>Play a win</strong> and <strong>Play a loss</strong>.</li>
        <li>Go to the full settings with <strong>Open customization</strong>.</li>
      </ul>
    </td>
  </tr>
</table>

### Choosing themes, sounds and voices

Open **Open customization** to browse every gallery with live previews, tags and search.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/gallery-dark.jpg">
  <img src="docs/images/gallery-light.jpg" alt="The settings page theme gallery with a search box, style filters such as Anime, Cyberpunk, Arcade and Space, and theme cards with Preview win, Preview loss and Use this theme buttons" width="100%">
</picture>

| Setting | Default | What you can change |
|---|---|---|
| Theme | **Surprise me**: a random theme for each result | Pin one theme, or pick one of your own |
| Sound | **Theme's own sound** | Use any of the 64 built-in sounds everywhere, or your own audio |
| Voice | Muted, with **British Woman** selected | Uncheck **Mute voice**. Tick one voice to always hear it, or several to shuffle between them |

### Different effects for different results

Under **Settings -> Advanced settings**:

- **Use different themes for wins and losses** sets one theme for solved problems and another for misses.
- **Use a different theme or sound for specific results** sets them separately for Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, Output Limit Exceeded, Runtime Error and Compile Error.
- **Use a different voice for wins vs losses** sets a different voice for each.

### While an animation plays

Click anywhere or press `Esc` to skip it. Focus goes back to your code editor.

---

## What's included

### 60 themes

Anime, arcade, cyberpunk, retro terminal, minimal, space, weather, seasonal and more.

<img src="docs/images/themes.jpg" alt="Twelve of the 60 themes, including Boss Fight, Rocket Launch, Samurai Edge, Matrix Green, Sakura Breeze, Retro Arcade, Synthwave, Dragon Slayer, Neon Coast Sunset, Stadium Glory, Halloween and Hyperspace Jump" width="100%">

- **21 animated backgrounds**, including a rocket launch, a thunderstorm, aurora, hyperspace, a volcano and a neon coast sunset. They lower their quality automatically on slower machines.
- **Every theme has a separate look for misses.** On Wrong Answer, the page behind the animation is dimmed and turned gray.
- **Live text.** Animation text can show the problem name, difficulty, result, runtime and how many solutions you beat.

<table>
  <tr>
    <td width="50%"><img src="docs/images/wrong-answer.jpg" alt="The Boss Fight theme after a Wrong Answer: a dark red animation reading Fallen in battle over a grayed-out page"></td>
    <td width="50%"><img src="docs/images/scene-rocket.jpg" alt="The Rocket Launch theme: an animated launch pad background behind an animation reading Orbit achieved, all systems nominal"></td>
  </tr>
  <tr>
    <td align="center"><sub>A miss: Boss Fight on Wrong Answer</sub></td>
    <td align="center"><sub>An animated background: Rocket Launch</sub></td>
  </tr>
</table>

### 64 sounds

Every sound is synthesized in the browser, so no copyrighted audio is used. They come in 13 groups: Victory, Arcade, Sci-Fi, Action, Dramatic, Zen, Defeat, Comedy, Weather, Space, City, Ambience and Impacts.

- All sounds pass through a limiter so nothing clips or blasts. Background sound gets quieter while a voice is speaking.
- You can upload your own MP3, WAV, OGG or M4A file (up to 5 MB), or record up to 6 seconds from your microphone. **Trim & Tune** lets you cut the clip, and its volume is evened out for you.

### 25 voices

Voices speak in English, Japanese, Korean and French, using your browser's built-in speech.

- **Lines fit the moment:** a first-try solve, a Hard problem, or a specific result such as a time limit. After five misses in a row, you get encouragement instead.
- **A voice only speaks in its own language.** If your system has no matching voice, it stays silent rather than using the wrong one.
- **Pitch and speed** can be tuned for each voice.

### Make your own

- **Theme Builder:** start from scratch or from any preset. Set the win and miss sides separately:
  - background scene
  - solid or gradient colors
  - text and font (Impact, Brush, Serif, Mono or Clean)
  - accent color, speed lines and sounds
  - your own artwork: PNG, JPG, WebP or SVG, up to 2 MB

  Undo, redo and a live preview are built in.

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/builder-dark.jpg">
    <img src="docs/images/builder-light.jpg" alt="The Theme Builder with When you win, When you lose and Voice Studio tabs, a live animation preview, and sections for background scene, colors, text and font, and visual effects" width="100%">
  </picture>

- **Voice recorder:** a guided, 5-step recorder for your own voice. Record a quick set of 8 lines or a full set of about 30. It has a countdown, a level meter, quality hints and keyboard shortcuts: `Space` to record or stop, `Enter` to keep, `R` to retry. Drafts are saved as you go.
- **Voice effects:** recordings are cleaned up and leveled automatically. You can then apply one of 12 presets, such as Deeper, Radio, Telephone, Megaphone or Robot, or fine-tune pitch, speed, depth, brightness, room and volume.
- **Share packs:** export and import single themes (`.lcfx.json`), theme packs (`.lcfx-pack.json`) and voices (`.lcfx-voice.json`). Images and audio can be included, up to 8 MB in total.

### Share your win

After a solve, a **Solved! Share Win** button shows for 10 seconds. It makes a 1200x630 image card with:

- the problem, difficulty and your runtime and memory results
- your theme's look

You can copy it to the clipboard or download it as a PNG. The card never includes your username or code, and **Hide problem name** removes the title too.

<img src="docs/images/victory-card.jpg" alt="A share card for Median of Two Sorted Arrays, Hard, with the Boss Fight K.O. animation, 3 ms runtime and memory beats 88.1%" width="640">

### Comfort and accessibility

- **Calmer animations** turns off screen shake, bright flashes and speed lines. Your operating system's reduce-motion setting is also respected.
- Flashes are capped at 3 per second at half brightness, and switched off completely in calmer mode.
- **Animation length scale** makes animations shorter or longer, from 0.6x to 1.6x.
- Every preset theme is checked in CI for readable text contrast: at least 3:1, the WCAG AA level for large text.
- All controls work with the keyboard and fit screens down to 360px wide.

---

## Troubleshooting

**Nothing happens when I submit.**

1. Refresh the LeetCode tab. This is needed after installing or updating the extension.
2. Check that **Effects on** is turned on in the toolbar popup.
3. Use **Submit**, or `Ctrl+Enter` / `Cmd+Enter`. **Run** and opening old submissions are ignored on purpose.
4. Make sure the address is `leetcode.com`.
5. Open **Settings -> Advanced settings -> Troubleshooting**. It lists the last 20 steps of the detection process and can copy a report to attach to an issue.

**I see the animation but hear nothing.**

- Check that **Mute sounds** is off and the volume is above zero.
- Browsers block sound until you click or press a key on the page once. Pressing Submit counts.

**I don't hear a voice.**

- Voices are muted when you first install. Uncheck **Mute voice**.
- Voices use the speech voices built into your browser and operating system. If none match a voice's language, that voice stays silent.
- **Only use voices that run on this device** limits the choice further. Turn it off to allow online voices.

**I want to test without solving a problem.**

Use **Play a win** and **Play a loss** in the popup. Under **Advanced settings** you can also use the **Submission simulator** and the **Voice line scenario tester**. These let you try any difficulty or result, and situations like a first-try solve, a Hard problem, or encouragement after several misses.

---

## Privacy and permissions

Everything stays on your computer. The full policy is in [`docs/PRIVACY.md`](docs/PRIVACY.md).

- **No servers and no analytics.** The extension makes no calls to third-party services.
- **Your code is never read.** Only result details are used: the result itself, runtime and memory results, and the problem name and difficulty.
- **Local storage only.** Settings and your themes and voices are saved in `chrome.storage.local`. Uploaded images, sounds and recordings are saved in IndexedDB. Attempt and miss counts live only in the open tab's memory and are never saved.
- **Imports are checked.** Imported themes and voices are cleaned up: web links, scripts and HTML are rejected. Artwork is shown only as a plain image.
- **Online voices can be turned off.** Use **Only use voices that run on this device**.

| Permission | Why it's needed |
|---|---|
| `storage` | Saves your settings, your own themes and voices, your latest win for the share card, and recent troubleshooting steps. |
| `unlimitedStorage` | Stops saves from failing when you add your own images, sounds and voice recordings. |
| `https://leetcode.com/*` | Lets the extension notice submission results on LeetCode and show the animation there. |

The manifest also lists `http://localhost/*` and `http://127.0.0.1/*` for local testing during development.

---

## How it works

**Spotting a real submission.** Detection runs in two layers so that effects never fire by mistake.

1. **Page hook.** `src/content/page-hook.js` runs in the page's main world and watches `fetch` and `XMLHttpRequest`. It only follows submission IDs created by a real submit request. When a result comes back, from `/submissions/detail/<id>/check/` or the GraphQL `submissionDetails` query, it passes the details to the content script. Test runs and old submissions are ignored.
2. **Fallback.** `src/content/dom-fallback.js` only arms after you click **Submit** or press `Ctrl+Enter` / `Cmd+Enter`. It reads the result from the page in case the network response was missed.
3. **Strict result check.** `src/content/verdict.js` cross-checks the status code, message, state, test counts and error fields for all 7 LeetCode results:

   | Result | Status code |
   |---|---|
   | Accepted | 10 |
   | Wrong Answer | 11 |
   | Memory Limit Exceeded | 12 |
   | Output Limit Exceeded | 13 |
   | Time Limit Exceeded | 14 |
   | Runtime Error | 15 |
   | Compile Error | 20 |

   If the signals disagree, the result is treated as unknown and nothing plays.

**Showing the effect.** The result picks a theme, a sound and a voice line. Each is resolved separately, and the voice line choice is pure logic in `src/voice/selector.js`. The animation renders inside a closed Shadow DOM, so LeetCode's styles can't break it and it can't leak styles onto the page. Everything is removed when it finishes.

**Themes and voices are plain JSON.** Presets, your own creations and imported packs all use the same formats: [`docs/THEME_FORMAT.md`](docs/THEME_FORMAT.md) and [`docs/VOICE_PACKS.md`](docs/VOICE_PACKS.md).

More detail: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/RESULT_DETECTION.md`](docs/RESULT_DETECTION.md), [`docs/RENDERER.md`](docs/RENDERER.md), [`docs/CUSTOM_VOICE.md`](docs/CUSTOM_VOICE.md) and [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md).

<details>
<summary><strong>Stored settings reference</strong></summary>

Saved in `chrome.storage.local` and defined in `src/shared/storage.js`.

| Setting | Default | Description |
|---|---|---|
| `effectsOn` | `true` | Turns animations, sounds and voice lines on or off |
| `soundMuted` | `false` | Mutes sounds without affecting animations or voice |
| `voiceMuted` | `true` | Mutes voice lines (muted on a fresh install) |
| `volume` | `0.8` | Main sound volume, `0` to `1` |
| `calmAnimations` | `false` | Turns off screen shake, bright flashes and speed lines |
| `durationScale` | `1` | Animation length, `0.6` to `1.6` |
| `themeMode` | `'random'` | `'random'` (Surprise me) or `'fixed'` |
| `separateWinLossThemes` | `false` | Uses separate themes for wins and misses |
| `verdictThemes` / `verdictSounds` | `{}` | Theme and sound choices for specific miss results |
| `voiceIds` | `['british-female-natural']` | Ticked voices: one means always that voice, two or more means shuffle |
| `voiceLayering` | `'both'` | `'both'`, `'voice-only'` or `'sfx-only'` |
| `voiceVolume` | `1` | Voice volume, `0` to `1` |
| `voiceLocalOnly` | `false` | Only uses speech voices that run on this device |
| `voiceOverrides` | `{}` | A separate voice for wins (`accepted`) or misses (`rejected`) |
| `personaTuning` | `{}` | Pitch and speed for each voice, `0.5` to `2.0` |
| `hideProblemName` | `false` | Hides the problem name on share cards |

</details>

---

## Development

```bash
npm install
npm run dev     # rebuild into dist/ on every change
```

After a change, click the reload icon on the extension's card in `chrome://extensions`, then refresh your LeetCode tab.

| Command | What it does |
|---|---|
| `npm run dev` | Watches and rebuilds with `esbuild`, with inline source maps |
| `npm run build` | Builds the production extension into `dist/` |
| `npm run lint` | Runs ESLint on the whole repository |
| `npm run themes:check` | Checks every preset theme and the files it uses |
| `npm run themes:contrast` | Checks WCAG AA large-text contrast (3:1 or higher) for every preset |
| `npm run voices:check` | Checks every voice file and the clips it uses |
| `npm run sounds:measure` | Measures the peak and loudness of the built-in sounds |
| `npm run package` | Builds `dist/` and zips it as `leetcode-effects-<version>.zip` |

### Project structure

```text
manifest.json       Chrome extension (Manifest V3) configuration
build.mjs           esbuild bundler: builds src/ and copies static files to dist/
src/
  background/       Service worker: install defaults, NEW badge, settings migration
  content/          Page hook, detection, DOM fallback, result check, animation renderer,
                    21 background scenes, sound synthesis, per-tab session counts
  options/          Settings page: galleries, Theme Builder, voice studio, troubleshooting
  popup/            Toolbar popup: quick toggles, current choices, win and loss previews
  share/            1200x630 share card and its dialog
  shared/           Constants, storage, IndexedDB file store, selection, pipeline log
  themes/           Theme loading, validation, Theme Builder and pack import/export
  voice/            Voice loading, line selection, speech voice matching, cleanup and effects
themes/             60 preset themes (themes/presets/) and index.json
voices/             25 voices (voices/personas/) and index.json
assets/             15 original SVG artworks, logos and the asset licensing log
scripts/            Theme, contrast, voice and sound checks, plus the packager
docs/               Architecture, detection, formats, privacy and accessibility
```

**Built with:**

- Chrome Manifest V3 and plain JavaScript (ES modules), bundled with `esbuild`.
- Web Audio, Web Speech (`speechSynthesis`) and `MediaRecorder`. The microphone is only used when you choose to record.
- Shadow DOM, Canvas 2D, IndexedDB and `chrome.storage.local`.
- ESLint and GitHub Actions.

---

## Contributing

Contributions are welcome. Before opening a pull request:

1. **Run the same checks as CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):
   ```bash
   npm run lint
   npm run build
   npm run themes:check
   npm run themes:contrast
   npm run voices:check
   ```
2. **Only add assets you are allowed to share.** Use original, CC0 or otherwise redistributable files, and record every bundled file in [`assets/LICENSING.md`](assets/LICENSING.md). Never add audio or clips from games, anime, films or music.
3. **Keep the product rules.**
   - No progress systems: no XP, levels, streaks or ranks.
   - Plain-language text in the interface, and no emojis.
   - New themes and voices must pass `themes:check`, `themes:contrast` and `voices:check`.

   See [`CLAUDE.md`](CLAUDE.md) and [`docs/SPEC.md`](docs/SPEC.md) for the full rules.

---

## License

Released under the [MIT License](LICENSE).
