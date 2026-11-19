# Bug Report: No Effect on LeetCode Submissions

## 1. Executive Summary
Following the recent strict detection changes, the extension stopped playing any animations, sounds, or voice lines for all submissions (Accepted, Wrong Answer, Compile Error, etc.) on `leetcode.com`, despite "Effects on" being enabled and previews functioning in the options and popup pages.

This document identifies the root causes, presents reproducible evidence, and details the architectural solutions implemented to guarantee bulletproof detection without compromising the Golden Rule (no false positives on foreign or unconfirmed results).

---

## 2. Root Cause Analysis

### Root Cause 1: Single-Point-of-Failure Gate in `page-hook.js`
In commit `0323df1`, an in-memory session map `ourSubmissions` was introduced into `src/content/page-hook.js`:
```javascript
// src/content/page-hook.js (previous version)
if (!ourSubmissions.has(id)) {
  console.debug('[LeetCode Effects Hook] Ignoring check for untracked/foreign submission:', id);
  return;
}
```
`ourSubmissions` was populated exclusively if `SUBMIT_RE = /\/problems\/[^/]+\/submit\/?/` matched a fetch or XHR call and `r.clone().json()` successfully returned `{ submission_id }`.

On real LeetCode:
1. **GraphQL and Alternate Endpoints**: LeetCode frequently routes submissions through `POST /graphql` (with mutations `submitQuestion` or `submitCode`) or API routes that bypassed `SUBMIT_RE`.
2. **Response Stream Consumption**: Modern client frameworks or service workers consuming or locking response streams can cause `r.clone().json()` to throw or fail silently.
3. **Total Pipeline Blackout**: Once `ourSubmissions.has(id)` was false, `page-hook.js` immediately returned on line 66, dropping **every** subsequent check poll—even when LeetCode repeatedly polled `/check/` through `PENDING`, `STARTED`, and `SUCCESS` right in front of the user.

### Root Cause 2: Failure to Observe Pre-Final Polling States (`PENDING` / `STARTED`)
LeetCode's polling architecture always queries `/submissions/detail/<id>/check/` in multiple iterations for fresh submissions:
- Poll 1: `{ state: "PENDING" }`
- Poll 2: `{ state: "STARTED" }`
- Poll 3: `{ state: "SUCCESS", status_code: ... }`

In contrast, viewing an old historical submission from the "Submissions" tab returns `{ state: "SUCCESS" }` on the very first poll.

Because `page-hook.js` previously only forwarded `if (d.state === 'SUCCESS')`, the content script was completely blind to pre-final states and could not use this natural discriminator.

### Root Cause 3: DOM Fallback Blind Spots and Keyboard Submissions
1. Coders frequently submit solutions using the **`Ctrl + Enter`** (or `Cmd + Enter`) keyboard shortcut inside Monaco Editor. `dom-fallback.js` previously only listened to `click` events on submit buttons, completely ignoring keyboard submissions.
2. The DOM fallback enforced a strict 5-second delay (`armedAt = now + 5000`) and required specific container classes (`.submission-result-container`, `[class*="result-pane"]`) and metric nodes that do not match all LeetCode UI variations.

---

## 3. Architecture of the Fix

### 1. Multi-Signal Submission Triangulation
Rather than relying on a single HTTP interception, a check result is classified as **fresh and ours** if **ANY** of three independent signals is observed:
- **Signal A (Network Submit Intercept)**: The submission ID was captured from a submit POST or GraphQL mutation response in this page session.
- **Signal B (Polling Progression)**: Polling observed a non-final state (`PENDING` or `STARTED`) before `SUCCESS`. (History clicks never poll pending states).
- **Signal C (Recent Submit Interaction)**: The user clicked the Submit button or pressed `Ctrl+Enter` / `Cmd+Enter` within the last 20 seconds.

If **none** of these signals are met, the check is confirmed to be an old history item and is safely dropped.

### 2. Page Hook Hardening (`src/content/page-hook.js`)
- Supports string URLs, `Request` objects (`args[0].url`), `URL` objects, and relative paths.
- Intercepts both REST submit endpoints (`/problems/<slug>/submit/`, `/api/problems/...`) and GraphQL submit mutations (`submitQuestion`, `submitCode`).
- Intercepts user gestures in the MAIN world (click on Submit, `Ctrl+Enter` / `Cmd+Enter`) and forwards `user-submit-action`.
- Forwards **all** polling checks (`PENDING`, `STARTED`, `SUCCESS`) to the content script so multi-signal verification has full visibility.
- Performs bidirectional handshake (`page-hook-installed` and ping/pong).

### 3. Strict Verdict Function Resilience (`src/content/verdict.js`)
- Trims and normalizes strings case-insensitively (`status_msg.toLowerCase()`).
- Parses stringified numeric status codes (`"10"` -> `10`).
- Evaluates `total_correct === total_testcases` strictly when both exist, are valid finite numbers, and `total > 0` (preventing drops on SQL or concurrency problems with zero or absent testcase counts).
- Retains the Golden Rule: returns `unknown` on genuine signal conflicts (e.g. status 10 with a compile error string).

### 4. Shared Always-On Pipeline Logger (`S0` - `S12`)
Tracks submission flow across 13 stages:
- **S0**: Content script loaded on page
- **S1**: Page hook handshake
- **S2**: Submit action seen (gesture or submit POST)
- **S3**: Check poll seen (recording state: PENDING, STARTED, SUCCESS)
- **S4**: Message received by content script
- **S5**: Submission tracking decision (triangulation decision)
- **S6**: Strict verdict evaluation
- **S7**: Settings check (`effectsOn`, mutes)
- **S8**: Outcome resolved (`resolveOutcome`)
- **S9**: Theme and voice loaders (resilient fallback)
- **S10**: Polarity guard verification
- **S11**: Renderer overlay attached
- **S12**: Audio and voice played

Maintains a circular buffer of the last 20 events in memory (`window.__lcEffectsPipelineHistory`) and persists to `chrome.storage.local` for diagnostic reporting.

### 5. Troubleshooting UI
- **Options Page**: Added a closed accordion "Troubleshooting" displaying the last 10 pipeline events with stage, status, timestamp, details, and a "Copy report" button (sanitized, zero user code).
- **Popup**: Added a real-time tab status line:
  - "Active on this page" (when on a LeetCode problem page with active content script)
  - "Open a LeetCode problem page to use effects" (when on other pages)
  - "Refresh this page to turn effects on" (if extension was reloaded)

---

## 4. Verification

1. **Unit and Integration Tests**:
   - `npm test` runs **218 tests; all 218 pass**.
   - Added `tests/pipeline-triangulation.test.js` validating Signal A, Signal B, Signal C, history rejection, runcode rejection, one-verdict locking, and circular buffer capping.
2. **Linter and Build**:
   - `eslint .` passed with 0 errors and 0 warnings.
   - `npm run build` compiled cleanly in 65ms.
