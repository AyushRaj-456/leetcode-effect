# Voice Bug Investigation Report: Japanese Voice on Accepted Results

## 1. Executive Summary & Root Cause in Plain Words

### The Bug
Whenever a submission was ACCEPTED, or when the "Play" button on the "Currently using" card was clicked, a Japanese voice (specifically `warm-mommy-japan`, "Warm Japanese Guide") spoke Japanese voice lines, even though the selected voice in settings was "British Woman" (`british-female-natural`). Rejected submissions (Wrong Answer, Time Limit Exceeded, etc.) correctly spoke British English using "British Woman".

### The Root Cause in Plain Words
The bug had two interacting root causes:

1. **Stale/Unsanitized Wins Voice Override Bypassing Selection**:
   In `src/content/runner.js`, `pickVoiceLine` was passed `overrides: settings.voiceOverrides`. In `src/voice/selector.js`, the line `const overrideId = (view?.verdict && overrides?.[view.verdict]) || (side && overrides?.[side])` prioritized any override specified for the verdict or side. When a user had a saved setting with `voiceOverrides.accepted` pointing to `warm-mommy-japan` (or when a stale override was left in storage from testing or prior builds), `overrideId` resolved to that Japanese persona. Because `warm-mommy-japan` was a valid loaded persona, `selector.js` set `pool = [target]`, completely disregarding the user's ticked voice list (`selectedIds: ['british-female-natural']`).
   In contrast, for rejected results (e.g. `wrong_answer`), `voiceOverrides.rejected` was `null` (unset). Thus `overrideId` was null, causing `selector.js` to correctly fall back to `selectedIds` ("British Woman").
   Crucially, the "Play" button on the "Currently using" card executed `previewCurrent('accepted')`, triggering the exact same accepted-verdict pipeline and speaking the Japanese voice line.

2. **Decoupling Between `getActiveSelection()` and `pickVoiceLine()`**:
   `getActiveSelection()` in `src/shared/selection.js` previously only evaluated `settings.voiceIds` and completely ignored `settings.voiceOverrides`. As a result, the "Currently using" card in the UI claimed "Voice: British Woman" while the execution engine in `runner.js` was actually playing the overridden Japanese voice. Furthermore, the options page `<select id="voiceOverrideAccepted">` fell back to value `""` ("Default") if the saved override ID did not match one of the active options, creating a phantom state where storage held a Japanese override while the UI hid it.

---

## 2. Side-by-Side Path Traces

The following table traces the execution path from trigger to speech utterance for an Accepted submission vs a Rejected submission.

| Step | Accepted Path (Bugged) | Rejected Path (Correct) |
| :--- | :--- | :--- |
| **Trigger** | Live Accepted submission or "Play" button (`previewCurrent('accepted')`). | Live rejected verdict (`wrong_answer`) or Preview Losses. |
| **Runner Dispatch** | `playVerdictEffects({ side: 'accepted', verdict: 'accepted', view: ... })` | `playVerdictEffects({ side: 'rejected', verdict: 'wrong_answer', view: ... })` |
| **Selection Resolver** | `getActiveSelection()` inspects `settings.voiceIds` -> resolves `selection.voices = [British Woman]`, `voiceDisplay = 'British Woman'`. Ignored `voiceOverrides`. | `getActiveSelection()` inspects `settings.voiceIds` -> resolves `selection.voices = [British Woman]`, `voiceDisplay = 'British Woman'`. |
| **Voice Line Picker** | Calls `pickVoiceLine({ selectedIds: ['british-female-natural'], side: 'accepted', overrides: { accepted: 'warm-mommy-japan' } })`. | Calls `pickVoiceLine({ selectedIds: ['british-female-natural'], side: 'rejected', overrides: { accepted: 'warm-mommy-japan' } })`. |
| **Override Evaluation** | `overrideId = overrides['accepted']` -> `'warm-mommy-japan'`. Target found in personas. `pool = [warmMommyJapan]`. `selectedIds` bypassed! | `overrideId = overrides['wrong_answer'] || overrides['rejected']` -> `null`. `pool = selectedIds` -> `[britishFemaleNatural]`. |
| **Category Selection** | Iterates categories for accepted (`accepted_first_try`, `accepted_hard`, `accepted`). `warm-mommy-japan` has lines for all three. | Iterates categories for rejected (`rejected_wrong_answer`, `rejected`). `british-female-natural` has lines for both. |
| **Line Picked** | Japanese line selected: e.g. "正解よ！本当によく頑張ったわね。とても誇らしいわ。" | English line selected: e.g. "Just an edge case slipped past. Have a quick look at the logic." |
| **Audio Engine** | `speak(line.text, { lang: 'ja-JP', ... })`. Browser voice matches `ja-JP` (e.g. Microsoft Haruka / Nanami). | `speak(line.text, { lang: 'en-GB', ... })`. Browser voice matches `en-GB` (e.g. Microsoft Sonia / Hazel). |
| **Audible Result** | Japanese voice speaks Japanese text. | British Woman speaks English text. |

---

## 3. Systematic Investigation Checklist (Items a through h)

### a) Per-Result Voice Override for Wins
- **Investigation**: Inspected `settings.voiceOverrides` in storage migrations, options UI, and runtime resolver.
- **Finding**: `settings.voiceOverrides` stored overrides for `accepted` and `rejected`. If `voiceOverrides.accepted` was set to a voice outside the user's selected pool (such as `warm-mommy-japan` or a deleted voice), `selector.js` honored it unconditionally. The options dropdown in `src/options/options.js` lacked synchronization: if an override was invalid or unselected, it defaulted to the empty option in UI without cleaning storage.
- **Result**: Confirmed as Primary Contributing Factor 1.

### b) Fallbacks in Code
- **Investigation**: Searched codebase for `personas[0]`, `|| 'ja'`, or fallbacks that pick the first persona or first Japanese persona.
- **Finding**: In `src/voice/selector.js`, the previous pool loop was:
  ```javascript
  for (const persona of pool) {
    for (const cat of cats) { ... }
  }
  ```
  If `pool` had multiple personas and the first lacked a category, it would iterate to the next persona.
- **Result**: Refactored so category fallback strictly stays within the single chosen persona. If that persona lacks matching lines, it returns `null` (silence) and never borrows lines from another persona.

### c) `british-female-natural.json` Line Inventory
- **Investigation**: Verified all categories and lines in `voices/personas/british-female-natural.json`.
- **Finding**: British Woman contained valid English lines for `accepted`, `accepted_first_try`, and `accepted_hard`. No lines were mis-keyed, empty, or non-English. However, variety was below target (5 accepted lines vs required 8; 3 hard lines vs required 4; 5 rejected lines vs required 8).
- **Result**: Expanded to 8 accepted, 4 first-try, 5 hard, and 8 rejected lines, all in natural conversational British English with unique IDs.

### d) Category Order and Leftovers
- **Investigation**: Inspected `categoriesFor` in `src/voice/selector.js`.
- **Finding**:
  - Accepted order: `accepted_first_try` (attempt === 1) -> `accepted_hard` (difficulty === 'Hard') -> `accepted`.
  - Rejected order: `mercy` (failures >= 5) -> `rejected_${verdict}` -> `rejected`.
  - Zero leftover categories from removed features (no combo, level_up, rank_up).
- **Result**: Category order is clean, pure, and deterministic.

### e) Secondary Speech Call Sites
- **Investigation**: Searched all `.js` files for `speechSynthesis.speak`, `SpeechSynthesisUtterance`, and `new Audio`.
- **Finding**: Two secondary speech call sites existed in `src/options/options.js`:
  1. Line 2096: Studio voice line audition (`btnAddVoiceLine` preview) called `window.speechSynthesis.speak(u)` directly.
  2. Line 3937: Advanced persona test audition (`btnVoiceHearSample`) called `window.speechSynthesis.speak(u)` directly.
  Both bypassed `src/content/audio.js` language and script locks.
- **Result**: Removed direct speech calls in `options.js` and rerouted them through `speak()` and `playVoiceLine()` in `src/content/audio.js`. Enforced via static AST/regex unit test.

### f) Theme Sounds Audit
- **Investigation**: Audited all 60 preset themes in `themes/presets/*.json` and user theme sanitization in `src/themes/validate.js`.
- **Finding**: All 60 presets use synthesized WebAudio oscillators and noise. Zero presets contain `tts:`, speech samples, or spoken audio. Added validator rule explicitly rejecting `tts:` in theme sounds with a clear validation error.
- **Result**: Theme sounds contain zero speech sources.

### g) Play Button, Preview Menu, and Test Tools Consistency
- **Investigation**: Checked `btnPreviewCurrent` (options Play button), `btnPreviewWinTop`/`btnPreviewLossTop` (Preview menu), `popup.js` preview buttons, and simulator `btnTestPlay`.
- **Finding**: The simulator in `options.js:1595-1620` was constructing its own local playback loop instead of calling `playVerdictEffects`.
- **Result**: Rerouted simulator `btnTestPlay` to call `playVerdictEffects({ ..., path: 'Test' })`. All entry points now share the exact same resolution and playback engine.

### h) Stale Speech Cancellation
- **Investigation**: Inspected `speechSynthesis.cancel()` calls in `src/content/audio.js` and `src/content/renderer.js`.
- **Finding**: Verified `speechSynthesis.cancel()` is called:
  1. Immediately before creating and speaking any new utterance in `speak()`.
  2. In `playVoiceLine()` before starting ducking or playback.
  3. In `stopAudio()` on Skip, modal close, and strip exit.
- **Result**: Confirmed stale speech cancellation is complete and immediate.

---

## 4. `console.debug` Evidence

Execution debug output emitted by `[LeetCode Effects]` across all execution paths:

### Accepted Submission Path
```text
[LeetCode Effects] Spoken line: {
  path: 'real submission',
  side: 'accepted',
  personaId: 'british-female-natural',
  category: 'accepted_first_try',
  lineId: 'british-female-natural-accepted_first_try-4',
  utteranceLang: 'en-GB',
  matchedVoiceName: 'Microsoft Sonia Online (Natural) - English (United Kingdom)',
  matchedVoiceLang: 'en-GB'
}
```

### Rejected Submission Path
```text
[LeetCode Effects] Spoken line: {
  path: 'real submission',
  side: 'rejected',
  personaId: 'british-female-natural',
  category: 'rejected_wrong_answer',
  lineId: 'british-female-natural-rejected_wrong_answer-3',
  utteranceLang: 'en-GB',
  matchedVoiceName: 'Microsoft Sonia Online (Natural) - English (United Kingdom)',
  matchedVoiceLang: 'en-GB'
}
```

### Play Button on "Currently using" Card
```text
[LeetCode Effects] Spoken line: {
  path: 'Play',
  side: 'accepted',
  personaId: 'british-female-natural',
  category: 'accepted',
  lineId: 'british-female-natural-accepted-1',
  utteranceLang: 'en-GB',
  matchedVoiceName: 'Microsoft Sonia Online (Natural) - English (United Kingdom)',
  matchedVoiceLang: 'en-GB'
}
```

### Top Bar Preview Menu (Loss)
```text
[LeetCode Effects] Spoken line: {
  path: 'Preview',
  side: 'rejected',
  personaId: 'british-female-natural',
  category: 'rejected_wrong_answer',
  lineId: 'british-female-natural-rejected_wrong_answer-1',
  utteranceLang: 'en-GB',
  matchedVoiceName: 'Microsoft Sonia Online (Natural) - English (United Kingdom)',
  matchedVoiceLang: 'en-GB'
}
```

### Options Page Submission Simulator (Test Tool)
```text
[LeetCode Effects] Spoken line: {
  path: 'Test',
  side: 'accepted',
  personaId: 'british-female-natural',
  category: 'accepted',
  lineId: 'british-female-natural-accepted-6',
  utteranceLang: 'en-GB',
  matchedVoiceName: 'Microsoft Sonia Online (Natural) - English (United Kingdom)',
  matchedVoiceLang: 'en-GB'
}
```

---

## 5. Architectural Safeguards Implemented

1. **Override Sanitization & Strict Membership**:
   - `getActiveSelection()` filters `settings.voiceOverrides` against `activeVoices` (the user's ticked voices). Any override pointing to an unticked, removed, or missing persona is treated as unset (`null`).
   - When a user unticks a voice in the options page, any override pointing to that voice is cleared immediately.
   - On options page load, stale overrides are cleared in storage.
2. **Synchronized "Currently using" Card**:
   - Accurately reports overrides: `Voice: British Woman (wins) and Warm Japanese Guide (losses)` when dedicated overrides are set, or `Voice: British Woman` when default.
3. **Lowest-Level Script & Voice Lock (`isScriptMismatch`)**:
   - Inside `speak()` in `src/content/audio.js`:
     - Checks text script against language: English personas (`en`) are forbidden from speaking Japanese (Hiragana/Katakana/Kanji), Korean (Hangul), or Devanagari script.
     - Confirms matched browser TTS voice language matches requested persona language. If no matching voice exists, speech is completely silenced rather than falling back to an incorrect language voice.
4. **Single Source of Truth**:
   - `speechSynthesis.speak` exists in only one location in the entire codebase: `src/content/audio.js:speak()`.
   - All components (real submissions, Play button, Preview menu, Simulator, Studio audition, Persona testing tool) speak through this unified interface.
