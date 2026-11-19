# Result Detection Bug Report: Compile Error Triggering Success Effect

**Date:** 2026-11-19  
**Component:** Submission Detection, DOM Fallback, and Result Routing  
**Severity:** High (Integrity Violation — Success effects playing on failure results)

---

## 1. Executive Summary & Root Cause in Plain Words

### The Symptom
When submitting code with a compile error (0 / 0 test cases passed), the extension intermittently played the full victory animation (including strip text "HOLD UP... IT WORKED?!", "COMEBACK VICTORY"), played the win sound, spoke a victory voice line, and displayed the "Share win" prompt on the first two attempts. On the third and fourth attempts, it correctly displayed the compile error effect.

### The Root Cause in Plain Words
The root cause was a combination of an unconstrained DOM fallback scanner and untracked network check requests:
1. **Unconstrained DOM Scavenging**: When a compile error took longer than 3 seconds to compile on LeetCode's servers, the extension's DOM fallback timer triggered. The DOM scanner queried all text elements across the entire page (`div, span, h4, p`). Because the user had the "All Submissions" tab open with an older Accepted submission from a previous run, the scanner grabbed the text `"Accepted"` from that historical table row, manufactured a false "Accepted" result event, played the win theme (`record-scratch-comedy`), and displayed the "Share Win" prompt.
2. **Untracked Check Requests**: The page hook (`page-hook.js`) blindly intercepted every `/submissions/detail/<id>/check/` response without verifying if the submission ID originated from an active user click in the current session. Opening old submissions or prefetching from the history list forwarded old Accepted payloads as if they were new submissions.
3. **Racing & Dead-Locking**: On faster runs (< 2–3 seconds), the real network Compile Error arrived first, locking out the fallback. On slower runs (> 3 seconds), the false DOM fallback fired first, and its 2000ms suppression window actively blocked the real Compile Error response from ever being processed.

---

## 2. Detailed Findings Across the Seven Detection Paths

### a) The DOM Fallback (`src/content/dom-fallback.js`)
- **Vulnerability**: `findDomVerdict(root)` executed `root.querySelectorAll('div, span, h4, p')` and matched any leaf element against `VERDICT_PATTERN = /^(Accepted|Wrong Answer|Time Limit Exceeded|...)$/i`.
- **Finding**: In LeetCode's problem interface, the "All Submissions" tab or side panel displays historical submission results in a table. Leaf spans containing `"Accepted"` exist persistently in the DOM.
- **Timing Flaw**: The fallback armed a 3-second timer on Submit button click. If compilation or server polling took > 3050ms, `tryTriggerFallback()` executed before the network check finished.
- **Cancellation Missing**: When a network result arrived, `detector.js` did not cancel `pendingSubmission.timer` or disconnect the fallback observer.

### b) Stale or Foreign Submission IDs (`src/content/page-hook.js` & `detector.js`)
- **Vulnerability**: `page-hook.js` intercepted all URLs matching `/\/submissions\/detail\/([^/]+)\/check\/?/`.
- **Finding**: It never monitored `POST /problems/<slug>/submit/`. When a user clicked on an old submission in the Submissions tab to review previous code, LeetCode queried `/check/`. Because `seenSubmissionIds` in `detector.js` only held IDs seen during that session, the old ID was treated as a fresh submission.

### c) Verdict Mapping (`src/content/parse.js`)
- **Vulnerability**: `resolveVerdict(statusCodeOrMsg)` had an unvalidated mapping table and ended with:
  ```javascript
  return {
    verdict: 'wrong_answer',
    verdictLabel: VERDICTS.wrong_answer.label,
  };
  ```
- **Finding**: If unexpected data arrived, it defaulted to `wrong_answer`. Furthermore, `normalizeSubmission` did not cross-check `state === 'SUCCESS'` with absence of `compile_error` or `full_compile_error`. A payload with `status_code: 10` but containing error details would be blindly classified as Accepted.

### d) Two Sources Racing
- **Sequence**:
  1. User submits code with compile error at $t = 0$.
  2. LeetCode compilation is slow ($t = 3.1\text{ s}$).
  3. At $t = 3.05\text{ s}$, DOM fallback timer fires. `findDomVerdict` matches historical `<span>Accepted</span>`.
  4. Fallback emits `submissionId: 'dom-0'`, verdict `'accepted'`. `markHandled('dom-0')` sets `lastHandledTimestamp = 3050`.
  5. At $t = 3.15\text{ s}$, real network check arrives with `id: '12345678'`, status_code 20 (`compile_error`).
  6. `isHandled('12345678')` checks `Math.abs(Date.now() - lastHandledTimestamp) < 2000`. Because $3150 - 3050 = 100 < 2000$, the real Compile Error is dropped as a duplicate!
  7. The false Accepted wins completely.

### e) Theme Data
- **Finding**: Search confirmed that preset `record-scratch-comedy.json` contains:
  - `accepted.strip.text.main`: `"HOLD UP... IT WORKED?!"`
  - `accepted.strip.text.sub`: `"COMEBACK VICTORY · {difficulty}"`
- Because the outcome was misclassified as Accepted, the accepted side of this theme was legitimately picked by `getActiveSelection` and rendered.
- **Audit**: None of the presets contained victory text on the `rejected` side, confirming the bug was purely in outcome misclassification.

### f) Share Prompt Lifecycle (`src/content/share-toast.js`)
- **Finding**: `showShareToast` created a `#leetcode-effects-share-host` container with an 8-second auto-dismiss timeout.
- **Flaws**:
  1. It was never removed when a subsequent submission arrived.
  2. It was never removed when the user clicked the Submit button.
  3. It was not bound to a specific submission ID.
  4. If a user submitted new code within 8 seconds of an Accepted result, the "Share Win" prompt remained on screen during the subsequent Compile Error.

### g) Voice Selection (`src/voice/selector.js`)
- **Finding**: `categoriesFor(side, view, effects)` generates accepted categories (`accepted_first_try`, `accepted_hard`, `accepted`) strictly when `side === 'accepted'`.
- Because `side` was set to `'accepted'` by the false detector, the voice selector picked victory lines.

---

## 3. Investigation of Audio & Sound Polarity

### A.a Voice Lines
- The selector had no polarity verification between the result's confirmed verdict and the category.
- If an erroneous side was passed into `playVoiceLine`, it spoke whatever line was provided.

### A.b Persona Data
- Audited all persona JSON files across all languages (English, Japanese, Spanish, French, German, Hindi, etc.).
- Verified that lines under `accepted*` contain only celebration/relief, and lines under `rejected*` and `mercy` contain only consolation/encouragement.
- Confirmed `warm-mommy` mercy line ("rest your eyes for a moment. you are capable of amazing things") is supportive consolation, not victory celebration.

### A.c Sound Data
- Identified 9 presets where the `accepted` and `rejected` sides re-used the exact same sound source:
  1. `beachfront-cruise.json` (`city-beachfront-cruise` on both sides)
  2. `deep-sea-trench.json` (`ambience-deep-sea` on both sides)
  3. `earthquake-fault.json` (`impact-earthquake` on both sides)
  4. `mountain-sunrise.json` (`ambience-mountain-breeze` on both sides)
  5. `ocean-sunset-scene.json` (`ambience-ocean-waves` on both sides)
  6. `sandstorm-dunes.json` (`weather-sandstorm` on both sides)
  7. `skyline-searchlights.json` (`city-skyline-searchlight` on both sides)
  8. `tsunami-wave.json` (`impact-tsunami` on both sides)
  9. `volcanic-eruption.json` (`impact-volcano` on both sides)
- Repaired each theme so `rejected` uses an appropriate defeat/stinger sound.

### A.d "Use this sound" Single Sound Choice
- In `selection.js`, `soundChoice` previously overrode both win and loss sounds.
- If a user selected a Victory sound (e.g. `fanfare`), it would play on a Compile Error.
- Required: Per-side sound choices (`soundChoiceWin`, `soundChoiceLoss`) with polarity warnings and safe migration.

---

## 4. Console Debug Evidence from Reproduction Script

```text
--- REPRODUCING BUG 1: DOM Fallback picks up old Accepted row during Compile Error ---
[LeetCode Effects] findDomVerdict found: {
  verdict: 'accepted',
  verdictLabel: 'ACCEPTED',
  runtime: '5 ms',
  runtimePercentile: 89.4,
  memoryPercentile: null
}
[LeetCode Effects] BUG CONFIRMED: False Accepted detected from historical submission row!

--- REPRODUCING BUG 2: Status code fallback default ---
[LeetCode Effects] resolveVerdict("SomeUnexpectedStatus") returned: { verdict: 'wrong_answer', verdictLabel: 'WRONG ANSWER' }
```

---

## 5. Architectural Fix Plan

1. **Submission Tracking**:
   - `page-hook.js` intercepts `POST /problems/<slug>/submit/`, records the returned `submission_id` into an internal session registry.
   - Only check responses matching a session-registered submission ID are forwarded.
2. **Strict Verdict Engine (`src/content/verdict.js`)**:
   - Pure function `resolveStrictVerdict(payload)`.
   - Accepted requires: `status_code === 10`, `status_msg === 'Accepted'`, `state === 'SUCCESS'`, no compile/runtime error fields, `total_correct === total_testcases`.
   - Compile Error requires: `status_code === 20`, or `status_msg === 'Compile Error'`, or error fields present.
   - Any conflicting or unexpected fields return `'unknown'`. No default verdict exists.
3. **One Verdict Per Submission (Locked)**:
   - State machine locks submission once resolved. Conflicting signals are rejected.
4. **Restricted DOM Fallback**:
   - Allowed only if Submit was clicked within 60s and >5s have passed without network check.
   - Scopes specifically to the active submission result container, never history tables.
   - For Accepted, requires presence of matching runtime and memory blocks.
   - Cancelled on new submit, network arrival, or navigation.
5. **Single Outcome Resolver (`resolveOutcome`)**:
   - Central function returning `{ side, themeSide, soundPolarity, voicePolarity, allowSharePrompt, play }`.
   - Side cannot be decided anywhere else.
6. **Polarity Guards & Per-Side Settings**:
   - Runtime guards in `playSound` and `playVoiceLine`.
   - Per-side sound choices with migration.
   - Repaired all 9 duplicate-sound themes.
