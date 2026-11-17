# 03 Polish the strip animation (the signature moment)

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md` first. Also read `src/content/renderer.js`.

## Goal
Make the Accepted animation feel like the reference: a high-adrenaline diagonal strip that wipes in from the bottom-left, holds with punchy text, then exits to the top-right, with artwork and speed lines around it. The strip **size stays fixed** across all themes.

## Tasks
1. Improve the timing: fast whip-in, a small overshoot, a screen-wide impact flash on Hard, a hold, a faster exit. Keep every keyframe in CSS, no JS animation loops.
2. Add layered detail: halftone dots on the strip, thin parallel accent stripes, an angled shadow, a faint kanji or text echo behind the strip, and particle sparks (CSS only, at most 24 elements, removed on finish).
3. Make the artwork (`strip.image`) enter with a different easing than the text so it feels layered. Clip it with a diagonal mask so it looks cut into the strip.
4. Different personalities per verdict: Wrong Answer = heavy slam and desaturated tint; TLE = clock-tick pulse; Compile Error = glitch jitter on the text; Runtime Error = red scan lines. Choose via `view.verdict`.
5. Scale intensity by difficulty exactly as defined in `INTENSITY`. Add a "Hard" special: a brief slow-motion hold on the text.
6. Keep reduced-motion behaviour: fade only, no shake, no flash, no particles.
7. Make text fit: long custom text must shrink to fit the strip (use CSS clamp and `text-wrap: balance`, plus a JS fit step if needed). No overflow outside the strip.
8. Add `docs/RENDERER.md` documenting the layers and timeline.

## Constraints
No flashing faster than 3 per second. Do not change theme JSON fields without updating `docs/THEME_FORMAT.md` and `validate.js`.

## Acceptance
- Preview win/loss in options looks great on 1080p and on a 1366x768 laptop and on a narrow window.
- No layout shift on the LeetCode page, and the page remains clickable after the animation ends.
- Show me before/after notes.
