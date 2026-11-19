import { resolveAssetUrl } from '../shared/assets.js';
import { FONT_STACKS, buildBackground, fillTemplate, safeColor } from '../themes/style.js';
import { stopAudio, startAmbience } from './audio.js';
import { SceneInstance } from './scene-engine.js';
import { dismissShareToast } from './share-toast.js';

const CSS = `
:host { all: initial; }
.root {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  overflow: hidden;
  cursor: pointer;
  font-family: var(--font);
  user-select: none;
}
.stage { position: absolute; inset: 0; width: 100%; height: 100%; }
.stage.shake { animation: energeticShake .55s cubic-bezier(0.36, 0.07, 0.19, 0.97) 0.12s both; }

.tint {
  position: absolute;
  inset: 0;
  background: var(--tint);
  opacity: 0;
}
.phase-enter .tint { animation: enterFade .55s ease forwards; }
.phase-hold .tint { opacity: 1; }
.phase-exit .tint { animation: exitFade .45s ease forwards; }

.lines {
  position: absolute;
  inset: -60%;
  opacity: 0;
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(255,255,255,.28) 3deg 3.7deg);
  -webkit-mask-image: radial-gradient(circle, transparent 14%, #000 62%);
          mask-image: radial-gradient(circle, transparent 14%, #000 62%);
}
.phase-enter .lines { animation: enterLines .55s linear forwards; }
.phase-hold .lines { opacity: 1; animation: linesRotate 12s linear infinite; }
.phase-exit .lines { animation: exitFade .45s ease forwards; }

.flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 65%, transparent 100%);
  opacity: 0;
  pointer-events: none;
  z-index: 10;
}
.phase-enter .flash { animation: softPulse .55s ease-out 0.12s forwards; }

.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
.band {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 170vmax;
  height: 0;
  transform: translate(-50%, -50%) rotate(-16deg);
}
.strip-shadow {
  position: absolute;
  left: 0;
  top: -82px;
  width: 100%;
  height: 200px;
  background: rgba(0, 0, 0, 0.45);
  filter: blur(16px);
  transform: translateY(24px) translateX(-125%);
}
.edge {
  position: absolute;
  left: 0;
  width: 100%;
  height: 10px;
  background: var(--accent);
  transform: translateX(-125%);
}
.edge.top { top: -115px; }
.edge.bottom { top: 105px; }
.stripe {
  position: absolute;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--accent);
  opacity: 0.65;
  transform: translateX(-125%);
}
.stripe.top { top: -125px; }
.stripe.bottom { top: 120px; }
.strip {
  position: absolute;
  left: 0;
  top: -100px;
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  box-shadow: 0 0 55px rgba(0,0,0,.65);
  transform: translateX(-125%);
  overflow: visible;
}

/* Phase animations for strip, edges, shadow */
.phase-enter .strip,
.phase-enter .strip-shadow,
.phase-enter .edge,
.phase-enter .stripe {
  animation: enterSweep .55s cubic-bezier(0.12, 0.95, 0.2, 1) forwards;
}
.phase-enter .edge.top { animation-delay: .02s; }
.phase-enter .edge.bottom { animation-delay: .04s; }
.phase-enter .stripe.top { animation-delay: .04s; }
.phase-enter .stripe.bottom { animation-delay: .06s; }

.phase-hold .strip,
.phase-hold .strip-shadow,
.phase-hold .edge,
.phase-hold .stripe {
  transform: translateX(0);
}
.phase-hold .strip-shadow {
  transform: translateY(24px) translateX(0);
}

.phase-exit .strip,
.phase-exit .strip-shadow,
.phase-exit .edge,
.phase-exit .stripe {
  animation: exitSweep .45s cubic-bezier(0.7, 0, 0.85, 0.25) forwards;
}

.halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(0,0,0,0.18) 1.2px, transparent 1.3px);
  background-size: 7px 7px;
  opacity: 0.75;
  mix-blend-mode: overlay;
  pointer-events: none;
  z-index: 1;
}
.watermark {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: clamp(70px, 14vw, 190px);
  font-weight: 900;
  font-style: italic;
  color: #fff;
  opacity: 0.08;
  white-space: nowrap;
  pointer-events: none;
  z-index: 1;
  letter-spacing: 0.04em;
}
.art {
  position: absolute;
  z-index: 3;
  top: -75%;
  height: 250%;
  max-width: 38%;
  object-fit: contain;
  clip-path: polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%);
  filter: drop-shadow(4px 4px 0 rgba(0,0,0,0.5)) drop-shadow(0 10px 20px rgba(0,0,0,0.6));
  opacity: 0;
}
.art.right { right: 12%; }
.art.left { left: 12%; }

.phase-enter .art { animation: enterArtSlide .55s cubic-bezier(0.08, 0.9, 0.15, 1) 0.06s forwards; }
.phase-hold .art { transform: translateY(0) scale(1); opacity: 1; }
.phase-exit .art { animation: exitArtSlide .45s ease forwards; }

.text {
  position: relative;
  z-index: 2;
  text-align: center;
  color: var(--fg);
  max-width: 82vw;
  max-height: 185px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
}

.phase-enter .text { animation: enterPop .55s cubic-bezier(0.12, 0.95, 0.2, 1) forwards; }
.phase-hold .text { transform: scale(1); opacity: 1; }
.phase-exit .text { animation: exitPop .45s ease forwards; }

.main {
  font-size: clamp(34px, 7vw, 110px);
  line-height: 1.05;
  font-weight: 900;
  font-style: italic;
  letter-spacing: .02em;
  text-shadow: 4px 4px 0 var(--accent), 0 0 30px rgba(0,0,0,.35);
  text-wrap: balance;
  word-break: break-word;
  max-width: 100%;
}
.sub {
  margin-top: 8px;
  font-size: clamp(12px, 1.8vw, 24px);
  font-weight: 700;
  letter-spacing: .24em;
  text-shadow: 0 2px 8px rgba(0,0,0,.5);
  text-wrap: balance;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 4;
}
.spark {
  position: absolute;
  left: var(--x, 50%);
  top: var(--y, 50%);
  width: var(--size, 6px);
  height: var(--size, 6px);
  background: var(--accent);
  border-radius: 50%;
  box-shadow: 0 0 6px var(--accent), 0 0 12px #fff;
  opacity: 0;
}
.phase-enter .spark {
  animation: sparkFly .55s cubic-bezier(0.12, 0.85, 0.25, 1) both;
  animation-delay: var(--delay, 0.14s);
}

/* Hard intensity / personality special compatibility hooks */
.is-hard .text { animation-name: enterPop; }

/* Verdict personalities */
.verdict-wrong_answer .tint {
  backdrop-filter: grayscale(0.85) contrast(1.15);
  background: rgba(12, 12, 18, 0.65);
}
.verdict-wrong_answer.phase-enter .strip {
  animation-name: sweepSlam;
}
.verdict-time_limit.phase-hold .strip {
  animation: timePulse 1.8s ease-in-out infinite;
}
.verdict-compile_error.phase-hold .text {
  animation: glitchText 1.6s ease-in-out infinite;
}
.verdict-runtime_error .stage::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 20, 40, 0.08) 0px, rgba(255, 20, 40, 0.08) 2px, transparent 2px, transparent 4px);
  pointer-events: none;
  z-index: 5;
}

/* Reduced motion & Safe mode */
.reduced .phase-enter .strip,
.reduced .phase-enter .edge,
.reduced .phase-enter .stripe,
.reduced .phase-enter .strip-shadow,
.reduced .phase-enter .art,
.reduced .phase-enter .text,
.reduced .phase-enter .tint,
.safe-mode .phase-enter .strip,
.safe-mode .phase-enter .edge,
.safe-mode .phase-enter .stripe,
.safe-mode .phase-enter .strip-shadow,
.safe-mode .phase-enter .art,
.safe-mode .phase-enter .text,
.safe-mode .phase-enter .tint {
  animation: simpleFadeIn .3s ease forwards !important;
}
.reduced .phase-exit .strip,
.reduced .phase-exit .edge,
.reduced .phase-exit .stripe,
.reduced .phase-exit .strip-shadow,
.reduced .phase-exit .art,
.reduced .phase-exit .text,
.reduced .phase-exit .tint,
.safe-mode .phase-exit .strip,
.safe-mode .phase-exit .edge,
.safe-mode .phase-exit .stripe,
.safe-mode .phase-exit .strip-shadow,
.safe-mode .phase-exit .art,
.safe-mode .phase-exit .text,
.safe-mode .phase-exit .tint {
  animation: simpleFadeOut .3s ease forwards !important;
}
.reduced .lines,
.reduced .flash,
.reduced .sparks,
.reduced .stage::after,
.safe-mode .lines,
.safe-mode .flash,
.safe-mode .sparks,
.safe-mode .stage::after {
  display: none !important;
}
.safe-mode .stage,
.reduced .stage {
  animation: none !important;
}

/* Keyframes */
@keyframes energeticShake {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  10% { transform: translate(-14px, 8px) rotate(-0.8deg); }
  20% { transform: translate(12px, -10px) rotate(0.9deg); }
  30% { transform: translate(-11px, -7px) rotate(-0.6deg); }
  40% { transform: translate(10px, 9px) rotate(0.7deg); }
  50% { transform: translate(-8px, 6px) rotate(-0.4deg); }
  60% { transform: translate(7px, -5px) rotate(0.5deg); }
  70% { transform: translate(-5px, -4px) rotate(-0.3deg); }
  80% { transform: translate(4px, 3px) rotate(0.2deg); }
  90% { transform: translate(-2px, 1px) rotate(-0.1deg); }
}

@keyframes enterSweep {
  0% { transform: translateX(-125%); }
  70% { transform: translateX(2.5%); }
  100% { transform: translateX(0); }
}
@keyframes sweep {
  0% { transform: translateX(-125%); }
  70% { transform: translateX(2.5%); }
  100% { transform: translateX(0); }
}
@keyframes sweepSlam {
  0% { transform: translateX(-125%) translateY(-50px); }
  70% { transform: translateX(0) translateY(10px); }
  100% { transform: translateX(0) translateY(0); }
}
@keyframes exitSweep {
  0% { transform: translateX(0); }
  100% { transform: translateX(125%); }
}

@keyframes enterPop {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes pop {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes popHard {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes exitPop {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.1); opacity: 0; }
}

@keyframes enterArtSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  60% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes artSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  60% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes exitArtSlide {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-40px) scale(0.85); opacity: 0; }
}

@keyframes enterFade {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes exitFade {
  0% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes enterLines {
  0% { opacity: 0; transform: rotate(0) scale(.8); }
  100% { opacity: 1; transform: rotate(14deg) scale(1.15); }
}
@keyframes linesRotate {
  0% { transform: rotate(14deg) scale(1.15); }
  100% { transform: rotate(374deg) scale(1.15); }
}
@keyframes softPulse {
  0% { opacity: 0; }
  35% { opacity: 0.4; }
  100% { opacity: 0; }
}
@keyframes sparkFly {
  0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
  25% { opacity: 1; transform: translate(calc(var(--dx) * 0.4), calc(var(--dy) * 0.4)) scale(1.3); }
  75% { opacity: 0.85; transform: translate(var(--dx), var(--dy)) scale(0.8); }
  100% { opacity: 0; transform: translate(calc(var(--dx) * 1.3), calc(var(--dy) * 1.3)) scale(0); }
}
@keyframes timePulse {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.2) drop-shadow(0 0 16px rgba(255, 190, 0, 0.5)); }
}
@keyframes glitchText {
  0%, 88%, 100% { transform: scale(1) translate(0); text-shadow: 4px 4px 0 var(--accent); }
  90% { transform: scale(1.02) translate(-4px, 2px); text-shadow: -4px 0 #00ffff, 4px 0 #ff0055; }
  93% { transform: scale(0.98) translate(3px, -2px); text-shadow: 3px -1px #00ffff, -3px 1px #ff0055; }
}
@keyframes simpleFadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes simpleFadeOut {
  0% { opacity: 1; }
  100% { opacity: 0; }
}
`;

let active = null;
let playSeq = 0;
export function stop() {
  playSeq++;
  stopAudio();
  dismissShareToast();
  active?.();
  active = null;
}
export const dismissOverlay = stop;

export function isReducedOrSafe(settings = {}) {
  if (settings.safeMode || settings.reducedMotion) return true;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Calculates the pure minimum hold time (ms) for the strip based on settings and motion preferences.
 */
export function calcHoldDuration(settings = {}, reduced = false) {
  return Math.round(1800 * (settings.durationScale || 1) * (reduced ? 0.6 : 1));
}

export function buildLiveAnnouncement(side, view = {}, effects = []) {
  const parts = [];

  if (side === 'accepted') {
    parts.push(view.verdictLabel || 'Accepted');
    if (view.runtimePercentile != null) {
      parts.push(`Beats ${view.runtimePercentile} percent.`);
    }
  } else {
    parts.push(view.verdictLabel || 'Submission failed.');
  }

  for (const eff of effects) {
    if (eff.type === 'mercy' && eff.line) {
      parts.push(`${eff.line}.`);
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * side: 'accepted' | 'rejected'; cfg: theme[side]; view: template data (see ARCHITECTURE.md)
 * Resolves when the animation finishes all 3 phases (Enter -> Hold -> Exit) or user skips (click / Esc).
 */
export async function play(side, cfg, view = {}, { settings = {}, effects = [], holdUntil = null, theme = null } = {}) {
  stop();
  const seq = playSeq;
  const reduced = isReducedOrSafe(settings);
  const minHoldDuration = calcHoldDuration(settings, reduced);
  const enterDuration = reduced ? 300 : 550;
  const exitDuration = reduced ? 300 : 450;
  const strip = cfg.strip;

  const previousActiveElement = typeof document !== 'undefined' ? document.activeElement : null;

  const host = document.createElement('div');
  host.setAttribute('data-leetcode-effects', '');
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = CSS;

  // Screen reader accessibility: visually hidden live region
  const announcementText = buildLiveAnnouncement(side, view, effects);
  const liveEl = document.createElement('div');
  liveEl.className = 'sr-only';
  liveEl.setAttribute('role', 'status');
  liveEl.setAttribute('aria-live', 'polite');
  liveEl.setAttribute('aria-atomic', 'true');
  liveEl.textContent = announcementText;
  host.setAttribute('aria-label', announcementText);

  const root = document.createElement('div');
  root.className = `root${reduced ? ' reduced safe-mode' : ''}`;

  root.style.setProperty('--font', FONT_STACKS[strip.text.font] || FONT_STACKS.impact);
  root.style.setProperty('--bg', buildBackground(strip.background));
  root.style.setProperty('--fg', safeColor(strip.text.color, '#fff'));
  root.style.setProperty('--accent', safeColor(strip.accentColor, '#fff'));
  root.style.setProperty('--tint', safeColor(cfg.overlay?.tint, 'rgba(0,0,0,.35)'));

  const stage = document.createElement('div');
  stage.className = 'stage';

  // Mount background scene engine if configured
  const sceneEngine = cfg.scene?.engine || cfg.scene?.id || (typeof cfg.scene === 'string' ? cfg.scene : null)
    || theme?.scene?.engine || theme?.scene?.id || (typeof theme?.scene === 'string' ? theme?.scene : null);
  let sceneInstance = null;
  if (sceneEngine && sceneEngine !== 'none') {
    sceneInstance = new SceneInstance({
      engine: sceneEngine,
      side,
      settings,
    });
    sceneInstance.mount(stage);
    startAmbience(sceneEngine, settings);
  }

  // Screen shake: energetic vibration when enabled and not reduced/safe mode
  if (!reduced && settings.screenShake !== false) {
    stage.classList.add('shake');
  }
  if (view.verdict) {
    stage.classList.add(`verdict-${view.verdict}`);
  }

  const el = (cls, parent, tag = 'div') => { const n = document.createElement(tag); n.className = cls; parent?.appendChild(n); return n; };
  el('tint', stage);
  if (!reduced && strip.speedLines !== false) el('lines', stage);
  if (!reduced) el('flash', stage);

  // Sparks (CSS only, strictly at most 24 elements, removed on finish)
  if (!reduced && side === 'accepted') {
    const sparks = el('sparks', stage);
    const count = 18;
    for (let i = 0; i < count; i++) {
      const s = el('spark', sparks);
      const angle = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.2 : -0.2);
      const dist = 70 + (i * 17) % 110;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist);
      const xPercent = 30 + (i % 5) * 10;
      const yPercent = 45 + (i % 3) * 5;
      s.style.setProperty('--x', `${xPercent}%`);
      s.style.setProperty('--y', `${yPercent}%`);
      s.style.setProperty('--dx', `${dx}px`);
      s.style.setProperty('--dy', `${dy}px`);
      s.style.setProperty('--size', `${4 + (i % 4) * 1.5}px`);
      s.style.setProperty('--delay', `${0.14 + (i % 6) * 0.025}s`);
    }
  }

  // Band and strip layers
  const band = el('band', stage);
  el('strip-shadow', band);
  el('stripe top', band);
  el('edge top', band);
  const stripEl = el('strip', band);
  el('halftone', stripEl);

  // Faint watermark echo behind text
  const watermark = el('watermark', stripEl);
  watermark.textContent = fillTemplate(strip.text.main, view) || view.verdictLabel || 'ACCEPTED';

  el('edge bottom', band);
  el('stripe bottom', band);

  const imgUrl = await resolveAssetUrl(strip.image?.src);
  if (seq !== playSeq) return;
  if (imgUrl) {
    const img = el(`art ${strip.image.position === 'left' ? 'left' : 'right'}`, stripEl, 'img');
    img.src = imgUrl;
    img.alt = '';
  }

  const text = el('text', stripEl);
  const useFallback = /\{runtimePercentile\}/.test(strip.text.sub || '') && view.runtimePercentile == null;
  const mainEl = el('main', text);
  mainEl.textContent = fillTemplate(strip.text.main, view);
  const subTpl = useFallback ? strip.text.subFallback || view.verdictLabel : strip.text.sub;
  if (subTpl) el('sub', text).textContent = fillTemplate(subTpl, view);

  // Auto-fit long custom text to avoid overflow outside the 200px fixed strip
  if (typeof window !== 'undefined' && text.scrollHeight > 175) {
    let size = parseFloat(window.getComputedStyle(mainEl).fontSize) || 60;
    while (text.scrollHeight > 175 && size > 22) {
      size -= 4;
      mainEl.style.fontSize = `${size}px`;
    }
  }

  root.appendChild(stage);
  shadow.append(style, liveEl, root);
  document.documentElement.appendChild(host);

  return new Promise((resolve) => {
    let finished = false;
    let timer = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey, true);
      sceneInstance?.destroy();
      sceneInstance = null;
      stopAudio();
      host.remove();
      if (active === finish) active = null;

      // Focus preservation: restore focus to editor if focus was on an element
      if (
        previousActiveElement &&
        typeof previousActiveElement.focus === 'function' &&
        typeof document !== 'undefined' &&
        document.contains(previousActiveElement) &&
        document.activeElement !== previousActiveElement
      ) {
        try {
          previousActiveElement.focus();
        } catch {
          // ignore focus errors
        }
      }

      resolve();
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
    };

    root.addEventListener('click', () => {
      dismissShareToast();
      finish();
    });
    window.addEventListener('keydown', onKey, true);
    active = finish;

    // Phase 1: Enter
    root.classList.add('phase-enter');

    timer = setTimeout(async () => {
      if (finished || seq !== playSeq) return;

      // Phase 2: Hold
      root.classList.remove('phase-enter');
      root.classList.add('phase-hold');
      sceneInstance?.setPhase('hold');

      const minHoldPromise = new Promise((r) => { timer = setTimeout(r, minHoldDuration); });
      const maxCapPromise = new Promise((r) => setTimeout(r, 20000));

      if (holdUntil && typeof holdUntil.then === 'function') {
        await Promise.race([
          Promise.all([minHoldPromise, holdUntil.catch(() => {})]),
          maxCapPromise,
        ]);
      } else {
        await minHoldPromise;
      }

      if (finished || seq !== playSeq) return;

      // Phase 3: Exit
      root.classList.remove('phase-hold');
      root.classList.add('phase-exit');
      sceneInstance?.setPhase('exit');

      timer = setTimeout(finish, exitDuration);
    }, enterDuration);
  });
}
