# Accessibility & Photosensitivity Guide

LeetCode Effects is built following universal accessibility principles so that developers of all abilities—including those with photosensitive epilepsy, vestibular disorders, low vision, blindness, or cognitive differences—can safely enjoy the extension.

---

## 1. Photosensitivity & Flashing Audit

### Standards Compliance: WCAG 2.1 Success Criteria 2.3.1 & 2.3.2
- **Rule**: Nothing may flash more than 3 times in any 1-second period (3 Hz threshold) or exceed the general flash and red flash thresholds across large screen areas.

### Audit Findings & Architectural Mitigations

| Component / Animation | Initial State | Risk Level | Mitigation & Final State | Flash Frequency |
|---|---|---|---|---|
| **Hard Submission Flash** (`.flash`) | Full-screen (`inset: 0`) solid white `#ffffff` flash at 90% opacity | High | Replaced with a gentle radial pulse (`radial-gradient(circle, rgba(255,255,255,0.35) 0%, transparent 100%)`) peaking at max 35% opacity over 0.55s. Completely disabled in Safe Mode / Reduced Motion. | Single pulse (~1.8 Hz, <= 1 event) |
| **Time Limit Exceeded Pulse** (`.verdict-time_limit`) | `timePulse 1s steps(1, end) infinite` | Medium | Replaced stepped luminance jump with smooth sinusoidal `1.8s ease-in-out infinite` transition. Peak brightness restricted to 1.2x. | 0.55 Hz (smooth sine wave) |
| **Screen Shake** (`.stage.shake-1`, `.shake-2`) | Rapid 2-3 cycle translations on Medium/Hard | Medium | Translation amplitudes capped to 4px–8px. Completely omitted in Safe Mode and under `prefers-reduced-motion`. | 0 Hz in Safe Mode |
| **Speed Lines Rotation** (`.lines`) | Rotating conic gradient rays | Low | Rotation restricted to a slow 14° over the entire 2.6s–3.4s duration (~4.1°/sec). Completely removed in Safe Mode. | None (continuous slow drift) |
| **Sparks Layer** (`.sparks`) | Small particle points | Low | Particle sizes <= 8px with cubic bezier drift. Fully omitted in Safe Mode and Reduced Motion. | Sub-threshold particles |
| **Compile Error Glitch** (`.verdict-compile_error`) | 1.6s subtle jitter | Low | Low displacement (3px) and smooth ease-in-out cycle. Disabled in Safe Mode. | 0.6 Hz |

---

## 2. Motion & Vestibular Safety

### Automatic OS Detection & Safe Mode
1. **`prefers-reduced-motion` Automatic Honor**:
   - The renderer automatically queries `window.matchMedia('(prefers-reduced-motion: reduce)')`.
   - If the user has reduced motion enabled in their operating system (macOS, Windows, Linux, iOS, Android), LeetCode Effects activates Safe Mode automatically with no configuration needed.
2. **Manual In-App Safe Mode Toggle**:
   - Available in Options under **General Settings** (`safeMode` setting).
   - First-run notice prompts new users to enable Safe Mode if desired.

### Safe Mode Visual Behavior
When Safe Mode or Reduced Motion is active:
- **No Screen Shake**: All `.shake-1` and `.shake-2` classes are skipped.
- **No Flashes or Pulses**: `.flash` and particle layers are completely eliminated (`display: none !important;`).
- **No Speed Lines**: Background radial/conic speed line rays are removed.
- **Stationary Elements**: Strip text, borders, and artwork fade in smoothly with `fadeStrip` opacity animation instead of sweeping across the screen.
- **Shorter Duration**: Animation duration is cut by 50% so users can immediately get back to their workflow.

---

## 3. Screen Reader & Non-Visual Access

### WCAG 2.1 Success Criteria 4.1.3 (Status Messages) & 1.3.1 (Info and Relationships)
While the visual strip is playing, the extension simultaneously announces the outcome to assistive technology (NVDA, JAWS, ChromeVox, VoiceOver, Narrator) via a visually hidden, non-intrusive live region:

```html
<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
  Accepted. Beats 98.7 percent. Combo times 3. Rank up to Chunin.
</div>
```

### Spoken Structure
- **Accepted Solves**: Announces verdict, runtime percentile bonus, combo multipliers, level-ups, rank-ups, and achievements earned.
- **Rejected Submissions**: Announces the specific failure verdict (Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, etc.), broken streak count, and any encouraging mercy lines.
- **Clean Content**: Announcements strictly avoid code, raw syntax, or problem statement text to prevent screen reader clutter.

---

## 4. Keyboard Navigation & Editor Non-Interference

### WCAG 2.1 Success Criteria 2.1.1 (Keyboard) & 2.1.2 (No Keyboard Trap)
A critical requirement of the extension is that it **never interferes with typing in the code editor**:
1. **Focus Preservation**:
   - Before inserting the animation into the DOM, the renderer records `document.activeElement`.
   - The overlay never calls `.focus()` and contains no focusable elements (`tabindex`).
   - If the editor was focused when the submission result arrived, focus remains on the editor or is immediately restored upon dismissal.
2. **Keystroke Passthrough**:
   - The animation only listens for the `Escape` key (`Esc`) to immediately skip and dismiss the overlay.
   - All other keystrokes (`a-z`, numbers, Backspace, Enter, Tab, Arrow keys, modifiers) pass through completely unmolested to Monaco / CodeMirror editor.
3. **Instant Dismissal**:
   - Pressing `Esc` or clicking anywhere on the screen immediately stops the animation and sound.

---

## 5. Color Contrast (WCAG 2.1 AA)

### Automated Verification: `npm run themes:contrast`
All 39 bundled presets have been audited and mathematically verified to comply with WCAG 2.1 AA contrast requirements:
- **Large Text Requirement**: Contrast ratio >= **3.0:1** between text and all background gradient stops.
- Run `npm run themes:contrast` to execute automated relative luminance checks across the entire theme library.

### High Contrast Mode (`@media (forced-colors: active)`)
The options page and popup full support Windows High Contrast Mode / forced colors:
- Interactive controls adapt with system keywords (`CanvasText`, `Highlight`, `ButtonText`).
- Visible focus rings with high contrast outline (`3px solid Highlight`).
- Text alternatives ensure color is never the sole indicator of state.

---

## 6. First-Run Photosensitivity Notice

When the user first opens the extension settings, an alert banner is displayed:
> ⚠️ **Visual Effects & Photosensitivity Notice**: LeetCode Effects displays energetic animations, screen pulses, and celebratory banners on submissions. If you have photosensitivity, epilepsy, or prefer calmer visuals, enable **Safe Mode** below at any time to eliminate screen shakes, pulses, and speed lines.

The user can click **🛡️ Enable Safe Mode** to activate full motion/flash protection with a single click.
