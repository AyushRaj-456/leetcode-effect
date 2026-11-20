# Comprehensive Extension Audit & Reliability Report

## 1. Executive Summary

A full adversarial architectural audit of the LeetCode Effects extension was conducted to identify any potential false triggers, missed triggers, race conditions, and edge cases across normal and unusual user interaction patterns.

The audit discovered six potential failure modes that were not visible in single-submission testing, implemented structural fixes across the pipeline, and validated the system against an expanded test suite of 228 automated tests (including dedicated adversarial test scenarios).

---

## 2. Vulnerabilities & Edge Cases Discovered

### Vulnerability 1: "Submit → Click Old Submission Before Result Arrives" Race Condition
- **Root Cause**: When a user submits code, `lastUserSubmitTime` is set. If the user clicks an older submission row in the history list while the new submission is still judging (within 45 seconds), GraphQL queries `submissionDetails` for the older submission. Because a user submit action had occurred recently, the handler previously treated the older submission as the result of the new submit action and fired the effect for the historical submission.
- **Fix**: In `page-hook.js`, `handleGraphqlDetailsData` now strictly requires `ourSubmissions.has(sId)`. Only submission IDs returned by a submit POST request (`POST .../submit/` or GraphQL `submitQuestion`/`submitCode`) can ever be registered. An unprompted historical query can never adopt a pending submission. In `detector.js`, `signalC` is guarded so an ID-assigned pending submission cannot match an unrelated historical ID.

### Vulnerability 2: Multi-Submission Race Condition (Rapid Consecutive Submissions)
- **Root Cause**: Previously, `activePendingSubmission` was a single object. If a user submitted code, realized an error, and clicked Submit again 2 seconds later, the second submission overwrote the first. When the first submission finished, it cleared `activePendingSubmission = null` and cancelled DOM fallback, dropping or corrupting the second submission's lifecycle.
- **Fix**: Refactored `detector.js` to manage an `activePendingSubmissions` Map (`id -> { initiatedAt, resolved }`) and an unassigned submit actions FIFO queue. Each submission maintains an isolated lifecycle; resolving one submission does not cancel or drop in-flight sibling submissions.

### Vulnerability 3: SPA Cross-Navigation State Bleed
- **Root Cause**: When navigating from Problem A to Problem B, `detector.js` reset its tracking. However, `page-hook.js` retained Problem A's submission IDs in `ourSubmissions` for up to 10 minutes. If the user navigated back to Problem A and clicked an old submission from 3 minutes ago, `page-hook.js` emitted `inSession: true`, which satisfied `signalA` in `detector.js` and re-triggered the effect.
- **Fix**: When SPA navigation occurs, `detector.js` dispatches a `reset-tracking` synchronization message to `page-hook.js`, immediately flushing `ourSubmissions` in the MAIN world so past problem state never bleeds across SPA navigations.

### Vulnerability 4: DOM Fallback Matching Archived Detail Views
- **Root Cause**: If DOM fallback was armed and the user clicked an old submission in the history panel, LeetCode rendered the historical detail view (which contains "Accepted" or "Compile Error"). DOM fallback's observer could inspect that view and trigger prematurely.
- **Fix**:
  1. Updated `hasActiveSubmissionCues` to reject any container containing the `All Submissions` back navigation cue (which exclusively appears in archived detail views).
  2. In `dom-fallback.js`, added a click listener on history rows and tables: clicking any historical item immediately cancels pending DOM fallback.

### Vulnerability 5: BFCache (Back/Forward Cache) Stale State
- **Root Cause**: When a user leaves a problem page and uses browser Back/Forward navigation, Chrome can restore the page from BFCache (`pageshow` with `persisted: true`). Old in-memory variables could attempt to process stale events.
- **Fix**: Added a `pageshow` event listener in `startDetector` that calls `resetSubmissionTracking()` whenever `e.persisted === true`.

### Vulnerability 6: High Traffic Contest Judging Queue Timeout
- **Root Cause**: During LeetCode contests, backend judging queues can take 30 to 60 seconds before returning a verdict. A 45-second timeout window was too narrow.
- **Fix**: Extended the active submission pending window from 45 seconds to 90 seconds, aligning with LeetCode's backend worker timeout.

---

## 3. Comprehensive Verification Matrix

| Scenario | Expected Behavior | Automated Test Status |
| :--- | :--- | :--- |
| **Page reload on Accepted** | No effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Page reload on Compile Error** | No effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Click historical Accepted row** | No effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Click historical Error row** | No effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Live submit via mouse button** | Exactly one effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Live submit via Ctrl+Enter** | Exactly one effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Live submit via Cmd+Enter** | Exactly one effect plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Already-solved problem submit** | Reliable effect on new attempt | Verified (`tests/submission-lifecycle.test.js`) |
| **Repeated submits on same problem** | Each submit plays independently | Verified (`tests/submission-lifecycle.test.js`) |
| **Submit → click old history item** | History dropped; live submit plays | Verified (`tests/submission-lifecycle.test.js`) |
| **Fast consecutive submits (2 in flight)**| Both play independently | Verified (`tests/submission-lifecycle.test.js`) |
| **BFCache page restoration** | Tracking reset; no phantom effects | Verified (`tests/submission-lifecycle.test.js`) |
| **SPA problem navigation** | State flushed; zero cross-bleed | Verified (`tests/submission-lifecycle.test.js`) |
| **Run Code execution** | Completely ignored | Verified (`tests/pipeline-triangulation.test.js`) |
| **Duplicate result messages** | Deduplicated and locked | Verified (`tests/detector.test.js`) |

---

## 4. Manual Verification Checklist for Real Browser

While all logic is covered by automated unit tests in Node.js, the following interactions should be manually verified on `leetcode.com`:

1. **Monaco Editor Focus & Keyboard Submission**:
   - Focus inside the code editor on LeetCode. Press `Ctrl + Enter` (Windows/Linux) or `Cmd + Enter` (macOS). Verify the strip animation and sound trigger once the verdict arrives.
2. **Multiple Browser Tabs**:
   - Open Two Sum in Tab 1 and Add Two Numbers in Tab 2.
   - Submit in Tab 1, switch immediately to Tab 2, and submit in Tab 2. Verify each tab only plays its own problem's effect.
3. **History Tab Interaction**:
   - Open the "Submissions" tab on a problem with 10+ past submissions. Rapidly click through 5 different past submissions. Verify zero animations or sounds play.
