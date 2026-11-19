# Architecture

```
LeetCode page (MAIN world)          Extension content script (isolated world)
┌────────────────────────┐          ┌─────────────────────────────────────────────┐
│ page-hook.js           │ message  │ detector.js  -> event                       │
│ patches fetch/XHR,     ├─────────►│ session.js   -> (in-memory attempt & mercy) │
│ forwards /check/ JSON  │          │ loader.js    -> pick theme                  │
└────────────────────────┘          │ renderer.js + audio.js -> play              │
                                    └─────────────────────────────────────────────┘
```

## Why a page hook
LeetCode polls `GET /submissions/detail/<id>/check/` until `state === "SUCCESS"`. That JSON has `status_code`, `status_runtime`, `runtime_percentile`, `memory_percentile`. Content scripts live in an isolated world, so `page-hook.js` runs with `"world": "MAIN"` and posts the JSON to the content script with `window.postMessage`.

`page-hook.js` tracks submissions created by the user from `POST /problems/<slug>/submit/` in the active session. Check results for untracked submission IDs (historical submissions or prefetch) and IDs starting with `runcode` (the Run button) are ignored.

Status codes: 10 Accepted, 11 Wrong Answer, 12 Memory Limit, 13 Output Limit, 14 Time Limit, 15 Runtime Error, 20 Compile Error.

## Strict Verdict & Single Outcome Resolver
Verdict evaluation is pure and strictly validated in `src/content/verdict.js`:
- `resolveStrictVerdict(d)` enforces all conditions (e.g. Accepted requires status_code 10, status_msg Accepted, state SUCCESS, and no error fields). Conflicting or unconfirmed signals resolve to `'unknown'`.
- `resolveOutcome(verdict)` is the **single source of truth** that decides the visual side, sound polarity, voice polarity, and share prompt eligibility. When a verdict is unknown, nothing is rendered or spoken.
- See `docs/RESULT_DETECTION.md` for complete detection specifications.

## Submission event
```js
{
  submissionId, slug, difficulty,        // 'Easy' | 'Medium' | 'Hard'
  verdict,                               // accepted | wrong_answer | time_limit | memory_limit | output_limit | runtime_error | compile_error
  verdictLabel, runtime,                 // 'ACCEPTED', '3 ms'
  runtimePercentile, memoryPercentile,   // number | null
  isDaily, isContest, timestamp
}
```

## Session tracking (in-memory)
`src/content/session.js` maintains ephemeral in-memory counters for the active page:
- `attemptsPerProblem`: Map of slug -> attempt count (determines `accepted_first_try` on attempt 1).
- `failuresInARow`: count of consecutive rejections (triggers `mercy` effect when count >= 5).
These are kept strictly in JavaScript memory during the tab session. They are never saved to storage and never displayed in the UI.

## Voice selection
`src/voice/selector.js` (pure, tested) chooses persona + line from `(selectedIds, mode, side, view, effects, overrides, lastKey)`. `src/voice/tts-match.js` scores browser voices by language, gender hints and locality. `src/content/audio.js` plays a clip (`src`) or speaks the text. Personas live in `voices/personas/*.json` (listed in `voices/index.json`). See `VOICE_PACKS.md`.

## Rendering
Closed Shadow DOM host on `document.documentElement`. Animation is CSS keyframes only. Theme strings go in with `textContent`; colors pass through `safeColor`.

## View data available to theme text templates
`{problem} {difficulty} {verdict} {verdictLabel} {runtime} {runtimePercentile} {memoryPercentile}`. Missing values render as an em dash. If `sub` uses `{runtimePercentile}` and it is null, `subFallback` is used.

## Storage
| Data | Where |
|---|---|
| settings, lastWin, custom theme & persona JSON | `chrome.storage.local` |
| uploaded images and audio | IndexedDB `leetcode-effects/assets`, referenced as `idb:<uuid>` |
| presets and bundled assets | extension files, referenced as `assets/...` |

## Settings & Progressive Disclosure
The settings page (`options.html`) and popup (`popup.html`) follow strict progressive disclosure:
- **Level 1 (Directly Visible Essentials):** Top navigation (strictly 5 links: Themes, Voices, Sounds, Create your own, Settings), 3-step onboarding row, "Currently using" active summary with instant Play button, selected theme/voice/sound overview cards, closed-by-default galleries opened via "Browse all N" buttons, and 4 core settings (Play effects on submit, Mute sounds, Master sound volume, Calmer animations).
- **Level 2 (Unified Advanced Dropdown):** Rarely needed options consolidated under `#accAdvanced` (Animation duration scale, separate win/loss theme toggle, voice layering, device-local voice filter, per-voice tuning, per-result overrides, share card privacy mode, submission simulator, and scenario category tester).
- **Level 3 (Create your own Studio):** 3 choice cards ("Make a theme", "Add my own sound", "Record my voice") with "Start from an existing theme" presets, live interactive stage preview, and save confirmation with "Use it now".

### Merged Settings & Backward Compatibility
- **Calmer animations (`calmAnimations`):** Merges `safeMode`, `reducedMotion`, and inverted `screenShake` into a single, intuitive toggle while automatically respecting the OS `prefers-reduced-motion` media query.
- **Unified Theme Selection (`separateWinLossThemes`):** Default single "Use this theme" sets both `acceptedThemeId` and `rejectedThemeId`. When `separateWinLossThemes` is enabled in Advanced, separate win and loss buttons are displayed.
- **Voice Selection (`voiceIds`):** Ticking 1 voice sets fixed mode; ticking multiple voices enables random pick among the selection.
- **UI Language:** All visible UI strings adhere to plain language (no jargon: verdict $\rightarrow$ result, persona $\rightarrow$ voice, strip $\rightarrow$ animation, TTS $\rightarrow$ voice speed and pitch, SFX $\rightarrow$ sound).

## Known limits
- Audio may be blocked if the browser sees no recent user gesture. Submitting counts as one in practice.
