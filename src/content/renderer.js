import { resolveAssetUrl } from '../shared/assets.js';
import { FONT_STACKS, buildBackground, fillTemplate, safeColor } from '../themes/style.js';
import { getCelebration } from '../themes/celebration.js';
import { stopAudio } from './audio.js';

const INTENSITY = {
  Easy: { dur: 2000, shake: 0, flash: false },
  Medium: { dur: 2600, shake: 1, flash: false },
  Hard: { dur: 3400, shake: 2, flash: true },
};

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
.stage.shake-1 { animation: shake1 .45s linear 0.22s 2; }
.stage.shake-2 { animation: shake2 .5s linear 0.18s 3; }
.tint {
  position: absolute;
  inset: 0;
  background: var(--tint);
  animation: fade var(--dur) ease both;
}
.lines {
  position: absolute;
  inset: -60%;
  opacity: 0;
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(255,255,255,.28) 3deg 3.7deg);
  -webkit-mask-image: radial-gradient(circle, transparent 14%, #000 62%);
          mask-image: radial-gradient(circle, transparent 14%, #000 62%);
  animation: lines var(--dur) linear both;
}
.flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.08) 65%, transparent 100%);
  opacity: 0;
  animation: softPulse .55s ease-out 0.16s both;
  pointer-events: none;
  z-index: 10;
}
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
  transform: translateY(24px);
  animation: sweep var(--dur) both;
}
.edge {
  position: absolute;
  left: 0;
  width: 100%;
  height: 10px;
  background: var(--accent);
  animation: sweep var(--dur) both;
}
.edge.top { top: -115px; animation-delay: .03s; }
.edge.bottom { top: 105px; animation-delay: .06s; }
.stripe {
  position: absolute;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--accent);
  opacity: 0.65;
  animation: sweep var(--dur) both;
}
.stripe.top { top: -125px; animation-delay: .06s; }
.stripe.bottom { top: 120px; animation-delay: .09s; }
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
  animation: sweep var(--dur) both;
  overflow: visible;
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
  animation: artSlide var(--dur) cubic-bezier(0.08, 0.9, 0.15, 1) both;
  animation-delay: 0.06s;
}
.art.right { right: 12%; }
.art.left { left: 12%; }
.text {
  position: relative;
  z-index: 2;
  text-align: center;
  color: var(--fg);
  animation: pop var(--dur) both;
  max-width: 82vw;
  max-height: 185px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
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
  animation: sparkFly calc(var(--dur) * 0.72) cubic-bezier(0.12, 0.85, 0.25, 1) both;
  animation-delay: var(--delay, 0.16s);
}
.banners {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 7vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.banner {
  padding: 10px 26px;
  background: #111;
  color: #fff;
  font-weight: 800;
  letter-spacing: .14em;
  font-size: clamp(14px, 1.8vw, 24px);
  border-left: 8px solid var(--accent);
  transform: skewX(-12deg);
  opacity: 0;
  animation: banner calc(var(--dur) - .5s) both;
  animation-delay: calc(.5s + var(--i) * .22s);
}
.banner span { display: inline-block; transform: skewX(12deg); }

/* Hard intensity special */
.is-hard .text { animation-name: popHard; }

/* Verdict personalities */
.verdict-wrong_answer .tint {
  backdrop-filter: grayscale(0.85) contrast(1.15);
  background: rgba(12, 12, 18, 0.65);
}
.verdict-wrong_answer .strip {
  animation-name: sweepSlam;
}
.verdict-time_limit .strip {
  animation: sweep var(--dur) both, timePulse 1.8s ease-in-out infinite;
}
.verdict-compile_error .text {
  animation: pop var(--dur) both, glitchText 1.6s ease-in-out infinite;
}
.verdict-runtime_error .stage::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 20, 40, 0.08) 0px, rgba(255, 20, 40, 0.08) 2px, transparent 2px, transparent 4px);
  pointer-events: none;
  z-index: 5;
}

/* Gold Celebration Variant (Rank-Up & Level-Up) */
.is-gold .strip {
  box-shadow: 0 0 65px rgba(255, 215, 0, 0.4), 0 0 30px rgba(0, 0, 0, 0.8);
}
.is-gold .edge {
  background: linear-gradient(90deg, #ffd700, #fff4a3, #ffd700);
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.8);
}
.is-gold .stripe {
  background: #fff4a3;
  opacity: 0.85;
}
.is-gold .main {
  text-shadow: 4px 4px 0 #784c0e, 0 0 35px rgba(255, 215, 0, 0.65);
}
.is-gold .spark {
  background: #ffd700;
  box-shadow: 0 0 10px #ffd700, 0 0 18px #fff;
}

/* Achievement Celebration */
.is-achievement .strip {
  box-shadow: 0 0 65px rgba(171, 71, 188, 0.5), 0 0 30px rgba(0, 0, 0, 0.8);
}
.is-achievement .edge {
  background: linear-gradient(90deg, #ab47bc, #ffb300, #ab47bc);
  box-shadow: 0 0 16px rgba(255, 179, 0, 0.8);
}
.is-achievement .main {
  text-shadow: 4px 4px 0 #4a0e4e, 0 0 30px rgba(255, 179, 0, 0.6);
}

/* Combo Escalation Tiers (Subtle x2, Fire x5, Lightning x10, Legendary x20) */
.combo-subtle .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(64, 196, 255, .32) 3deg 3.8deg);
  opacity: 0.65;
}
.combo-fire .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 2.5deg, rgba(255, 61, 0, .55) 2.5deg 3.5deg, rgba(255, 215, 0, .4) 3.5deg 4.2deg);
  opacity: 0.85;
}
.combo-fire .edge {
  box-shadow: 0 0 18px rgba(255, 61, 0, 0.85);
}
.combo-fire .spark {
  background: #ff3d00;
  box-shadow: 0 0 8px #ff3d00, 0 0 16px #ffeb3b;
}
.combo-lightning .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 2deg, rgba(0, 229, 255, .65) 2deg 2.8deg, rgba(255, 255, 255, .75) 2.8deg 3.4deg);
  opacity: 0.95;
}
.combo-lightning .strip {
  box-shadow: 0 0 60px rgba(0, 229, 255, 0.45), 0 0 20px rgba(255, 255, 255, 0.5);
}
.combo-lightning .edge {
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.9);
}
.combo-lightning .spark {
  background: #00e5ff;
  box-shadow: 0 0 10px #00e5ff, 0 0 18px #fff;
}
.combo-legendary .lines {
  background: repeating-conic-gradient(from 0deg, rgba(255, 0, 128, .6) 0 1.8deg, rgba(255, 215, 0, .7) 1.8deg 3.6deg, rgba(0, 229, 255, .6) 3.6deg 5.4deg, transparent 5.4deg 7deg);
  opacity: 1;
}
.combo-legendary .strip {
  box-shadow: 0 0 75px rgba(255, 215, 0, 0.5), 0 0 35px rgba(255, 0, 128, 0.4);
}
.combo-legendary .edge {
  background: linear-gradient(90deg, #ff007f, #ffd700, #00e5ff, #ff007f);
  box-shadow: 0 0 24px rgba(255, 215, 0, 0.9);
}
.combo-legendary .spark {
  background: #ffd700;
  box-shadow: 0 0 12px #ff007f, 0 0 20px #00e5ff;
}

/* Reduced motion & Safe mode */
.reduced .band .strip,
.reduced .edge,
.reduced .stripe,
.reduced .strip-shadow,
.reduced .art,
.reduced .text,
.safe-mode .band .strip,
.safe-mode .edge,
.safe-mode .stripe,
.safe-mode .strip-shadow,
.safe-mode .art,
.safe-mode .text {
  animation: fadeStrip var(--dur) ease both !important;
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
.safe-mode .stage {
  animation: none !important;
}

/* Keyframes */
@keyframes sweep {
  0% { transform: translateX(-125%); animation-timing-function: cubic-bezier(0.12, 0.95, 0.2, 1); }
  13% { transform: translateX(2.5%); }
  18% { transform: translateX(0); }
  82% { transform: translateX(0); animation-timing-function: cubic-bezier(0.7, 0, 0.85, 0.25); }
  100% { transform: translateX(125%); }
}
@keyframes sweepSlam {
  0% { transform: translateX(-125%) translateY(-50px); animation-timing-function: cubic-bezier(0.12, 0.95, 0.2, 1); }
  13% { transform: translateX(0) translateY(10px); }
  18%, 82% { transform: translateX(0) translateY(0); }
  82% { animation-timing-function: cubic-bezier(0.7, 0, 0.85, 0.25); }
  100% { transform: translateX(125%); }
}
@keyframes pop {
  0%, 10% { transform: scale(2.6); opacity: 0; }
  16% { transform: scale(0.94); opacity: 1; }
  22%, 82% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.08); opacity: 0; }
}
@keyframes popHard {
  0%, 10% { transform: scale(3.0); opacity: 0; }
  16% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  24%, 80% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.1); opacity: 0; }
}
@keyframes artSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  16% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  24%, 82% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-40px) scale(0.85); opacity: 0; }
}
@keyframes sparkFly {
  0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
  15% { opacity: 1; transform: translate(calc(var(--dx) * 0.4), calc(var(--dy) * 0.4)) scale(1.3); }
  70% { opacity: 0.85; transform: translate(var(--dx), var(--dy)) scale(0.8); }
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
@keyframes fade { 0% { opacity: 0; } 12%, 80% { opacity: 1; } 100% { opacity: 0; } }
@keyframes lines { 0% { opacity: 0; transform: rotate(0) scale(.8); } 14%, 80% { opacity: 1; } 100% { opacity: 0; transform: rotate(14deg) scale(1.15); } }
@keyframes softPulse { 0% { opacity: 0; } 35% { opacity: 0.35; } 100% { opacity: 0; } }
@keyframes banner { 0% { opacity: 0; transform: skewX(-12deg) translateX(-60px); } 12%, 85% { opacity: 1; transform: skewX(-12deg); } 100% { opacity: 0; transform: skewX(-12deg) translateX(60px); } }
@keyframes fadeStrip { 0%, 100% { opacity: 0; } 15%, 85% { opacity: 1; } }
@keyframes shake1 { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-4px,3px); } 50% { transform: translate(4px,-3px); } 75% { transform: translate(-3px,-2px); } }
@keyframes shake2 { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-9px,6px); } 40% { transform: translate(8px,-7px); } 60% { transform: translate(-7px,-5px); } 80% { transform: translate(6px,7px); } }
`;

let active = null;
let playSeq = 0;
export function stop() {
  playSeq++;
  stopAudio();
  active?.();
  active = null;
}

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
    if (eff.type === 'combo' && eff.label) {
      const comboText = eff.label.replace(/^COMBO\s*x?/i, 'Combo times ');
      parts.push(`${comboText}.`);
    } else if (eff.type === 'levelUp' && eff.level != null) {
      parts.push(`Level up to level ${eff.level}.`);
    } else if (eff.type === 'rankUp' && eff.rank) {
      parts.push(`Rank up to ${eff.rank}.`);
    } else if (eff.type === 'achievement' && eff.name) {
      parts.push(`Achievement unlocked: ${eff.name}.`);
    } else if (eff.type === 'streakBroken' && eff.previous != null) {
      parts.push(`Streak of ${eff.previous} broken.`);
    } else if (eff.type === 'mercy' && eff.line) {
      parts.push(`${eff.line}.`);
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function bannerText(effect) {
  switch (effect.type) {
    case 'combo': return effect.label;
    case 'xp': return `+${effect.amount} XP`;
    case 'levelUp': return `LEVEL ${effect.level}`;
    case 'rankUp': return `RANK UP: ${effect.rank.toUpperCase()}`;
    case 'achievement': return `ACHIEVEMENT: ${effect.name}`;
    case 'streakBroken': return `STREAK LOST (${effect.previous})`;
    case 'mercy': return effect.line.toUpperCase();
    default: return null;
  }
}

/**
 * side: 'accepted' | 'rejected'; cfg: theme[side]; view: template data (see ARCHITECTURE.md)
 * Resolves when the animation ends or the user skips it (click / Esc).
 */
export async function play(side, cfg, view = {}, { settings = {}, effects = [] } = {}) {
  stop();
  const seq = playSeq;
  const reduced = isReducedOrSafe(settings);
  const inten = INTENSITY[view.difficulty] || INTENSITY.Medium;
  const dur = Math.round(inten.dur * (settings.durationScale || 1) * (reduced ? 0.5 : 1));
  const celebration = side === 'accepted'
    ? getCelebration(cfg.strip, effects, view)
    : { strip: cfg.strip, celebrationClass: '', dominantType: null };
  const strip = celebration.strip;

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
  if (!reduced && view.difficulty === 'Hard') root.classList.add('is-hard');

  root.style.setProperty('--dur', `${dur}ms`);
  root.style.setProperty('--font', FONT_STACKS[strip.text.font] || FONT_STACKS.impact);
  root.style.setProperty('--bg', buildBackground(strip.background));
  root.style.setProperty('--fg', safeColor(strip.text.color, '#fff'));
  root.style.setProperty('--accent', safeColor(strip.accentColor, '#fff'));
  root.style.setProperty('--tint', safeColor(cfg.overlay?.tint, 'rgba(0,0,0,.35)'));

  const stage = document.createElement('div');
  stage.className = 'stage';
  if (!reduced && inten.shake) stage.classList.add(`shake-${inten.shake}`);
  if (view.verdict) stage.classList.add(`verdict-${view.verdict}`);
  if (celebration.celebrationClass) {
    celebration.celebrationClass.split(' ').filter(Boolean).forEach((c) => stage.classList.add(c));
  }

  const el = (cls, parent, tag = 'div') => { const n = document.createElement(tag); n.className = cls; parent?.appendChild(n); return n; };
  el('tint', stage);
  if (!reduced && strip.speedLines !== false) el('lines', stage);
  if (!reduced && inten.flash) el('flash', stage);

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

  if (settings.showBanners !== false) {
    const banners = el('banners', stage);
    effects.map(bannerText).filter(Boolean).slice(0, 5).forEach((t, i) => {
      const b = el('banner', banners);
      b.style.setProperty('--i', i);
      el('', b, 'span').textContent = t;
    });
  }

  root.appendChild(stage);
  shadow.append(style, liveEl, root);
  document.documentElement.appendChild(host);

  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey, true);
      stopAudio();
      host.remove();
      active = null;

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
      // Never intercept other keys, allowing code typing
    };

    const timer = setTimeout(finish, dur + 150);
    root.addEventListener('click', finish);
    window.addEventListener('keydown', onKey, true);
    active = finish;
  });
}
