# Natural Voice Recording Guide: British Woman (`british-female-natural`)

This document outlines the voice recording specifications, delivery notes, complete line script, and legal licensing requirements for the default voice persona: **British Woman** (`british-female-natural`).

---

## 1. Transparency & Disclosure Notice

The LeetCode Effects extension **never** claims that a synthesized browser text-to-speech voice is a human recording. When operating in TTS mode, user-facing cards display the exact browser voice engine in use (e.g., `Browser voice: Microsoft Sonia Online (Natural) (en-GB)`). Recorded human clips are only indicated when authentic audio files are linked via `src` references.

---

## 2. Voice Persona & Delivery Notes

- **Persona Identity**: British Woman (`british-female-natural`).
- **Tone**: Conversational, warm, clear, and friendly.
- **Accent**: Modern standard British English (Received Pronunciation or neutral southern British).
- **Style**:
  - Relaxed and conversational rather than formal or theatrical.
  - Not an announcer, presenter, or cartoon voice. Speak as an encouraging, supportive peer sitting beside the coder.
  - Natural smiling delivery on accepted lines; gentle, kind, and reassuring on rejections.
  - Speak at a steady, moderate pace (~0.95x rate).
  - One clean, natural take per line without stacked takes or artificial pitch shifting.

---

## 3. Technical Specifications

| Parameter | Specification |
| :--- | :--- |
| **Channels** | Mono (1 channel) |
| **Sample Rate** | 44.1 kHz (or 48 kHz resampled to 44.1 kHz) |
| **Bitrate** | 64 kbps to 96 kbps CBR/VBR MP3 (or Ogg Vorbis at `q3`) |
| **Headroom & Loudness** | Normalized to approximately **-16 LUFS** ($\pm 1.0$ LUFS); True Peak $\le -1.5\text{ dBTP}$ |
| **Noise Floor** | Clean background with noise floor $\le -60\text{ dBFS}$ |
| **Trimming** | Trim head and tail silence to $\le 50\text{ ms}$; apply 5 ms fade-in and fade-out to prevent clicks |
| **File Size Limit** | Each individual file must be **strictly under 80 KB** |
| **File Naming** | `<line-id>.mp3` placed in `assets/voices/british-female-natural/` |

---

## 4. Script: Complete Spoken Lines

### Accepted (General Wins)
- `british-female-natural-accepted-1`: "Brilliant, that's every test passing."
- `british-female-natural-accepted-2`: "Lovely work, well done."
- `british-female-natural-accepted-3`: "Spot on. Clean and nicely solved."
- `british-female-natural-accepted-4`: "Cracking solution. All green across the board."
- `british-female-natural-accepted-5`: "Splendid effort. That wrapped up beautifully."

### Accepted: First Try
- `british-female-natural-accepted_first_try-1`: "First attempt, straight in. Absolutely brilliant."
- `british-female-natural-accepted_first_try-2`: "Right on the very first try. Top marks."
- `british-female-natural-accepted_first_try-3`: "Flawless on the first run. You made that look easy."

### Accepted: Hard Problems
- `british-female-natural-accepted_hard-1`: "That was a proper tough problem. Superbly handled."
- `british-female-natural-accepted_hard-2`: "Cracking a hard one like that is no small feat. Well played."
- `british-female-natural-accepted_hard-3`: "Splendid work. You really held your nerve on that tricky one."

### Rejected (General Rejection)
- `british-female-natural-rejected-1`: "Not quite. Have another go."
- `british-female-natural-rejected-2`: "Close one. Take a breath and try again."
- `british-female-natural-rejected-3`: "Almost there. A tiny adjustment will do it."
- `british-female-natural-rejected-4`: "Don't fret. You're very close to cracking this."
- `british-female-natural-rejected-5`: "No worries at all. Let's trace it through once more."

### Rejected: Wrong Answer
- `british-female-natural-rejected_wrong_answer-1`: "Just an edge case slipped past. Have a quick look at the logic."
- `british-female-natural-rejected_wrong_answer-2`: "One of the test cases caught us out. You'll spot it in a moment."
- `british-female-natural-rejected_wrong_answer-3`: "A small discrepancy in the output. Easy fix when you see it."

### Rejected: Time Limit Exceeded
- `british-female-natural-rejected_time_limit-1`: "Ran out of time there. Might need a slightly thriftier loop."
- `british-female-natural-rejected_time_limit-2`: "Time limit reached. Let's see if we can trim that inner step."
- `british-female-natural-rejected_time_limit-3`: "Just a touch too slow. A hash map or quick prune will sort it."

### Rejected: Memory Limit Exceeded
- `british-female-natural-rejected_memory_limit-1`: "A bit heavy on the memory. Let's streamline what we store."
- `british-female-natural-rejected_memory_limit-2`: "Memory cap reached. Can we reuse that space in place?"
- `british-female-natural-rejected_memory_limit-3`: "Just used a bit too much space. A leaner structure will do the trick."

### Rejected: Runtime Error
- `british-female-natural-rejected_runtime_error-1`: "A small runtime hiccup. Double-check for nulls or out-of-bounds."
- `british-female-natural-rejected_runtime_error-2`: "Something tripped up mid-execution. Have a quick look at the boundaries."
- `british-female-natural-rejected_runtime_error-3`: "An unexpected exception popped up. Trace the edge conditions."

### Rejected: Compile Error
- `british-female-natural-rejected_compile_error-1`: "Just a syntax typo. A quick glance at the line will fix it."
- `british-female-natural-rejected_compile_error-2`: "Compiler had a complaint. Probably just a missing semicolon or bracket."
- `british-female-natural-rejected_compile_error-3`: "Small syntax slip. Have a peek at the compiler message."

### Mercy (Repeated Failures)
- `british-female-natural-mercy-1`: "Take a gentle pause. Step away, grab a cuppa, and it'll click."
- `british-female-natural-mercy-2`: "Persistent problems yield to patience. You're doing splendidly."
- `british-female-natural-mercy-3`: "Don't let this one get you down. Fresh eyes will solve it in minutes."

---

## 5. Automated Linking & Verification

1. Drop the recorded audio files into `assets/voices/british-female-natural/`.
2. Run the automated linker:
   ```bash
   npm run voices:link
   ```
   This script associates each audio file to its line entry in `voices/personas/british-female-natural.json` by adding the `"src"` field.
3. Validate all files against size, syntax, and licensing checks:
   ```bash
   npm run voices:check
   ```

---

## 6. Licensing & Legal Requirements

1. **Human Voice Actor**:
   - The voice actor must provide written consent granting an irrevocable, royalty-free, perpetual, worldwide commercial redistribution license for distribution within this Chrome extension.
   - The license agreement must be kept on file in project legal archives.
2. **AI Voice Synthesis Alternative**:
   - If audio is generated using an AI speech synthesis service (e.g. ElevenLabs, Azure Speech), the account tier and terms of service must explicitly permit commercial redistribution in open-source or distributed client applications.
3. **Attribution & Audit**:
   - Every audio file shipped in `assets/voices/british-female-natural/` must be cataloged in [`assets/LICENSING.md`](file:///C:/Users/Ayush/Desktop/Codes/Leetcode%20Effects/leetcode-effects/leetcode-effects/assets/LICENSING.md) with origin, author consent date, and license type.
