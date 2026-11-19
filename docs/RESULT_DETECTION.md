# Result Detection, Strict Verdicts, and Outcome Routing

This document details the submission tracking architecture, strict verdict verification, DOM fallback restrictions, outcome routing (`resolveOutcome`), sound/voice polarity systems, and runtime guards.

---

## 1. The Golden Rule

> **When the extension is not 100% sure what the result is, it plays NOTHING.**  
> A missing effect is acceptable; an incorrect effect is NOT. Success and failure effects must never mix.

---

## 2. Submission Tracking from the Source

To prevent old historical submissions (from the "All Submissions" tab, prefetching, or past submission reviews) from ever triggering animations or share prompts:

1. **Source Observation (`page-hook.js`)**:
   - The MAIN world hook monitors LeetCode's `POST /problems/<slug>/submit/` (and GraphQL submit calls).
   - On successful submit initiation, the returned `submission_id` is registered in an internal session map (`ourSubmissions.set(id, { createdAt })`).
   - A `submission-created` message is posted to notify the content script.
2. **Session Guard**:
   - When LeetCode polls `GET /submissions/detail/<id>/check/`, the hook verifies that `<id>` exists in `ourSubmissions`.
   - If `<id>` was NOT created by a user submit action in this tab session (e.g. historical submission list click or background prefetch), it is **silently ignored**.
   - Any check ID starting with `runcode_` (the Run button) is also ignored.
3. **One Verdict Per Submission (Locked)**:
   - The first confirmed verdict for a submission ID is locked in `submissionStates`.
   - Late or conflicting duplicate checks for the same ID are dropped with a debug warning.

---

## 3. Strict Verdict Verification (`src/content/verdict.js`)

The pure function `resolveStrictVerdict(payload)` takes the raw check JSON and produces a verified verdict or `'unknown'`:

| Result | Strict Requirements |
|---|---|
| **Accepted** | `status_code === 10`, `status_msg === 'Accepted'`, `state === 'SUCCESS'`, **no** `compile_error`, **no** `runtime_error`, **no** `full_compile_error`, and `total_correct === total_testcases` (when both are numbers). |
| **Compile Error** | `status_code === 20` or `status_msg === 'Compile Error'` or `compile_error`/`full_compile_error` present, AND `status_code !== 10`. |
| **Wrong Answer** | `status_code === 11` or `status_msg === 'Wrong Answer'`. |
| **Memory Limit** | `status_code === 12` or `status_msg === 'Memory Limit Exceeded'`. |
| **Output Limit** | `status_code === 13` or `status_msg === 'Output Limit Exceeded'`. |
| **Time Limit** | `status_code === 14` or `status_msg === 'Time Limit Exceeded'`. |
| **Runtime Error** | `status_code === 15` or `status_msg === 'Runtime Error'` or `runtime_error` present. |
| **Unknown** | Disagreement between fields (e.g. `status_code === 10` with compile error), unexpected codes (e.g. `99`, `500`), empty payload, or missing fields. |

**No Default Verdict**: There is no `else wrong_answer` or `else accepted` fallback. If a payload does not meet strict requirements, it resolves to `'unknown'`, which halts playback immediately.

---

## 4. Single Outcome Resolver (`resolveOutcome`)

The central function `resolveOutcome(verdict)` is the **single source of truth** for deciding the visual side, sound polarity, voice polarity, and share prompt eligibility:

```javascript
const outcome = resolveOutcome(verdict);
// Returns:
// {
//   verdict: 'accepted' | 'compile_error' | ... | 'unknown',
//   side: 'accepted' | 'rejected' | null,
//   themeSide: 'accepted' | 'rejected' | null,
//   soundPolarity: 'success' | 'failure' | null,
//   voicePolarity: 'success' | 'failure' | null,
//   allowSharePrompt: boolean,
//   play: boolean,
//   verdictLabel: string,
// }
```

- If `outcome.play` is `false`, nothing is rendered, no sound is played, and no voice speaks.
- The visual side, sound set, and voice lines are guaranteed to match identically.

---

## 5. DOM Fallback Restrictions (`src/content/dom-fallback.js`)

The DOM fallback is strictly a safety net and **cannot invent a success**:

1. **Window Constraint**: Only arms when a Submit button is clicked within the last 60 seconds.
2. **Timeout**: Waits at least 5 seconds without a network check response before attempting inspection.
3. **Container Scoping**: Inspects only dedicated active submission result elements (`[data-e2e-locator="submission-result"]` or `.submission-result-container`). Elements inside tables, history rows, tabs, navigation links, or past submission cards are strictly excluded.
4. **Exact Whole-String Matching**: Text must match known labels exactly (`Accepted`, `Compile Error`, etc.); substring matches are rejected.
5. **Accepted Requirement**: For "Accepted", it **must** find both the runtime and memory metrics blocks inside the same active result panel.
6. **Cancellation**: Pending fallback timers are immediately cancelled when:
   - A network check result arrives.
   - A new Submit button click occurs.
   - SPA navigation occurs.
   - The user skips or navigates away.

---

## 6. Sound & Voice Polarity System and Runtime Guards

### Polarity Mapping
- **Success Polarity**:
  - Sounds: `victory-rise`, `victory-chime`, `fanfare`, `power-up`, `magic-sparkle`, `applause-burst`, `stadium-crowd-cheer`, `fantasy-choir-chime`, `level-up`, `chiptune-arpeggio`, `samurai-blade-ring`, `boss-ko`, `city-neon-sunset`, `space-orbital-sunrise`, `coin-cascade`, `pixel-jump`, `laser-blast`, `katana-slash`, `speed-whoosh`, `combo-ping`, `airhorn-burst`.
  - Voices: `accepted`, `accepted_first_try`, `accepted_hard`.
- **Failure Polarity**:
  - Sounds: `defeat-down`, `defeat-buzz`, `buzzer-deny`, `sad-trombone`, `record-scratch`, `retro-game-over`, `dramatic-sting`, `glitch`, `cyber-glitch`, `heartbeat`, `sub-drop`.
  - Voices: `rejected`, `rejected_<verdict>`, `mercy`.
- **Neutral Polarity**:
  - Ambient weather, impacts, and background noise (`weather-*`, `space-*`, `ambience-*`, `zen-*`). Allowed on a side only if declared in the theme preset for that side.

### Runtime Guards
- `playSound(sound, settings, { side, explicit })`:
  Refuses to play and logs a debug warning if `side` is missing or unknown, if a failure sound is called on an Accepted result, or if a success sound is called on a Rejected result.
- `playVoiceLine(pick, settings, { side, category, explicitPreview })`:
  Refuses to speak and logs a debug warning if `side` is missing, or if category polarity conflicts with `side`.
- **Cross-Side Fallbacks Disallowed**:
  If a persona has no failure lines for a rejection, it stays completely silent; it never borrows from `accepted`.
  If a theme has no failure sound, it plays no sound; it never reuses the win sound.

---

## 7. Share Prompt Lifecycle (`src/content/share-toast.js`)

- Appears **only** for verified Accepted submissions from real submissions (`allowSharePrompt: true`).
- Bound to `submissionId`.
- Auto-dismisses after at most 10 seconds.
- **Immediately removed from DOM** when:
  - Any subsequent result arrives (especially compile error or wrong answer).
  - A new Submit click occurs.
  - The problem URL changes (SPA navigation).
  - The overlay animation is skipped by clicking.

---

## 8. Debugging & Verification Guide (What to Copy from DevTools)

If result detection behaves unexpectedly on live LeetCode:
1. Open Chrome DevTools (`F12`) on `leetcode.com/problems/<slug>/`.
2. Go to the **Network** tab.
3. In the filter box, enter: `submit|check`.
4. Submit your solution.
5. Inspect the following:
   - **Submit POST**: Check the response for `submission_id` (e.g. `{"submission_id": 123456789}`).
   - **Check GET**: Check the response for `status_code`, `status_msg`, `compile_error`, and `state`.
6. Go to the **Console** tab and filter by `[LeetCode Effects]`:
   - Verify `[LeetCode Effects Hook] Registered session submission: <id>`
   - Verify `[LeetCode Effects] Confirmed <verdict> for submission <id>`
   - Check if any `Refused` or `Strict verdict: Conflicting signals` warnings were logged.
