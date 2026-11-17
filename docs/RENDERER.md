# Strip Animation Renderer

This document details the visual layer hierarchy, animation timeline, and responsive behavior of the verdict strip in `src/content/renderer.js`.

---

## 1. Design Philosophy

The strip animation is the core signature moment of LeetCode Effects. It delivers an adrenaline-fueled anime slash effect on submission verdicts without altering LeetCode's own UI or causing layout shift.

Key principles:
- **Fixed Dimensions**: The strip maintains a constant 200px height across all themes and screen sizes.
- **Pure CSS Keyframes**: Zero JavaScript `requestAnimationFrame` loops. All timing, transforms, and easing run on the GPU via CSS animations.
- **Closed Shadow DOM**: Attached directly to `document.documentElement` in `mode: 'closed'`, completely insulated from LeetCode styles with `:host { all: initial; }`.
- **Immediate Cleanup**: Closes on completion, on click, or on `Escape`, leaving no residual DOM elements.

---

## 2. Layer Hierarchy

Every element is created inside the closed shadow root:

```
[host: data-leetcode-effects]
└── [shadow-root: closed]
    └── .root (fixed inset:0, z-index: 2147483647)
        └── .stage (screenshake target, verdict personality class)
            ├── .tint (overlay color wash / desaturation)
            ├── .lines (radial conic speed lines)
            ├── .flash (screen-wide impact flash on Hard)
            ├── .sparks (array of up to 18 particle spark elements)
            ├── [::after] (CRT scanlines for Runtime Error)
            ├── .band (angled container: rotate(-16deg), 170vmax wide)
            │   ├── .strip-shadow (deep angled blurred drop shadow)
            │   ├── .stripe.top (thin 3px parallel accent line)
            │   ├── .edge.top (thick 10px accent border)
            │   ├── .strip (fixed 200px height, background gradient/color)
            │   │   ├── .halftone (manga radial halftone dot matrix)
            │   │   ├── .watermark (faint oversized text echo at 8% opacity)
            │   │   ├── .art (character artwork with diagonal clip-path)
            │   │   └── .text (responsive container with auto-fit)
            │   │       ├── .main (display headline e.g. "完了!")
            │   │       └── .sub (details e.g. "ACCEPTED · BEATS 98.7%")
            │   ├── .edge.bottom (thick 10px accent border)
            │   └── .stripe.bottom (thin 3px parallel accent line)
            └── .banners (combo, XP, level up, rank up, mercy badges)
```

---

## 3. Animation Timeline

The total duration is determined by `INTENSITY[difficulty].dur * durationScale`:
- **Easy**: 2000 ms
- **Medium**: 2600 ms
- **Hard**: 3400 ms

```
Timeline:
0% ────── 13% ──── 18% ─────────────────────────── 82% ────── 100%
[Whip-In] [Overshoot] [─────────── Hold Phase ───────────] [Fast Exit]
           Impact     Text pops       Hard slow-mo hold     Accelerates
           Flash      Art slides in   Sparks disperse       Top-right
```

1. **Whip-In (0% – 13%)**:
   - The strip slices in from the bottom-left at `-125%` with `cubic-bezier(0.12, 0.95, 0.2, 1)`.
   - Slightly overshoots to `+2.5%` at 13%.
   - Edge stripes enter with staggered delays (0.03s, 0.06s, 0.09s) for multi-blade slicing feel.
2. **Impact & Settle (13% – 18%)**:
   - Overshoot settles to `0%` center position.
   - Screen-wide impact flash triggers on Hard difficulty.
   - Screen shake (`shake-1` or `shake-2`) begins.
3. **Hold Phase (18% – 82%)**:
   - Artwork enters with distinct easing (`artSlide`) with slight vertical parallax.
   - Main and sub text pop into view.
   - Particle sparks expand along radial angles and fade out.
4. **Exit Phase (82% – 100%)**:
   - Strip accelerates off toward the top-right (`+125%`) with `cubic-bezier(0.7, 0, 0.85, 0.25)`.

---

## 4. Verdict Personalities

The animation adapts dynamically to the submission verdict via `stage.classList.add('verdict-' + verdict)`:

| Verdict | Visual Personality |
|---|---|
| **Accepted** | High-energy sweep, radial speed lines, burst of 18 particle sparks, golden/theme accent glow. |
| **Wrong Answer** | Heavy downward slam (`sweepSlam`), grayscale backdrop wash (`backdrop-filter: grayscale(0.85)`). |
| **Time Limit Exceeded** | 1-second rhythmic clock-tick brightness pulse (`timePulse`). |
| **Compile Error** | Cybernetic text glitch jitter (`glitchText`) with chromatic aberration offset. |
| **Runtime Error** | Red CRT scan line grid overlay across the viewport. |
| **Memory / Output Limit** | Heavy slam impact with warning tint. |

---

## 5. Difficulty Scaling

| Difficulty | Duration | Screen Shake | Impact Flash | Special Feature |
|---|---|---|---|---|
| **Easy** | 2000 ms | None | No | Snappy, crisp, lightweight. |
| **Medium** | 2600 ms | 1 (`shake-1`) | No | Balanced anime slash. |
| **Hard** | 3400 ms | 2 (`shake-2`) | Yes (single flash, < 3/sec) | Slow-motion dramatic hold (`popHard`) with intense accent glow. |

---

## 6. Accessibility & Reduced Motion

When either `prefers-reduced-motion: reduce` is active or the user toggles **Reduce motion** in settings:
- Class `.reduced` is added to `.root`.
- High-velocity sweep and translation animations are replaced with a smooth opacity cross-fade (`fadeStrip`).
- Screen shake, flashes, CRT scan lines, speed lines, and particle sparks are **completely omitted**.
- Total animation duration is shortened to 60% of normal.
- Flashes never exceed 1 flash per animation, well below the 3 flashes/second photosensitivity threshold.

---

## 7. Responsive Text Auto-Fitting

To guarantee zero overflow outside the fixed 200px strip on narrow windows or small laptop displays (e.g. 1366×768):
1. **Fluid CSS Typography**: `clamp(34px, 7vw, 110px)` scales dynamically with viewport width.
2. **Text Wrap Balancing**: `text-wrap: balance` prevents awkward orphan words and maintains clean optical weight.
3. **JavaScript Font-Stepping**: If custom theme text or problem titles exceed 175px in scrollHeight, the renderer iteratively steps down font size until the content fits comfortably within the strip boundaries.
