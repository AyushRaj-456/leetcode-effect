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
LeetCode polls `GET /submissions/detail/<id>/check/` until `state === "SUCCESS"`. That JSON has `status_code`, `status_runtime`, `runtime_percentile`, `memory_percentile`. Content scripts live in an isolated world, so `page-hook.js` runs with `"world": "MAIN"` and posts the JSON to the content script with `window.postMessage`. IDs starting with `runcode` (the Run button) are ignored.

Status codes: 10 Accepted, 11 Wrong Answer, 12 Memory Limit, 13 Output Limit, 14 Time Limit, 15 Runtime Error, 20 Compile Error.

> LeetCode can change these internals. If detection breaks, see `prompts/02-detector-hardening.md` (DOM fallback).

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

## Known limits
- Audio may be blocked if the browser sees no recent user gesture. Submitting counts as one in practice.
