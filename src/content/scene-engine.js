/**
 * Scene Engine for LeetCode Effects
 * Declarative, browser-rendered cinematic scenes.
 * Built with layered SVG, CSS gradients, Canvas 2D particle systems,
 * adaptive quality, and strict flash-budget safety.
 */

import { FlashBudget } from './flash-budget.js';

export const SCENE_ENGINES = [
  'rocket',
  'thunderstorm',
  'tornado',
  'volcanic-eruption',
  'earthquake',
  'tsunami',
  'blizzard',
  'meteor-shower',
  'sandstorm',
  'aurora-night',
  'lunar-landing',
  'orbital-sunrise',
  'ocean-sunset',
  'mountain-sunrise',
  'hyperspace-jump',
  'deep-sea',
  'neon-coast-sunset',
  'palm-street-night',
  'getaway-drive',
  'beachfront-cruise',
  'skyline-searchlights',
];

/**
 * Creates static poster background CSS/SVG for gallery cards.
 * Zero running loops, pure declarative visuals.
 */
export function getScenePoster(engine = 'rocket') {
  switch (engine) {
    case 'rocket':
      return 'linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)';
    case 'thunderstorm':
      return 'linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)';
    case 'tornado':
      return 'linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)';
    case 'volcanic-eruption':
      return 'linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)';
    case 'earthquake':
      return 'linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)';
    case 'tsunami':
      return 'linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)';
    case 'blizzard':
      return 'linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)';
    case 'meteor-shower':
      return 'radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)';
    case 'sandstorm':
      return 'linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)';
    case 'aurora-night':
      return 'linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)';
    case 'lunar-landing':
      return 'linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)';
    case 'orbital-sunrise':
      return 'linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)';
    case 'ocean-sunset':
      return 'linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)';
    case 'mountain-sunrise':
      return 'linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)';
    case 'hyperspace-jump':
      return 'radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)';
    case 'deep-sea':
      return 'linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)';
    case 'neon-coast-sunset':
      return 'linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)';
    case 'palm-street-night':
      return 'linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)';
    case 'getaway-drive':
      return 'linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)';
    case 'beachfront-cruise':
      return 'linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)';
    case 'skyline-searchlights':
      return 'linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)';
    default:
      return 'linear-gradient(180deg, #111 0%, #222 100%)';
  }
}

/**
 * Procedural Scene Instance
 */
export class SceneInstance {
  constructor({
    engine = 'rocket',
    side = 'accepted',
    settings = {},
    container = null,
  } = {}) {
    this.engine = engine;
    this.side = side;
    this.settings = settings;
    this.isWin = side === 'accepted';
    this.container = container;

    this.reduced = Boolean(settings.safeMode || settings.reducedMotion);
    this.flashBudget = new FlashBudget({
      safeMode: settings.safeMode,
      reducedMotion: settings.reducedMotion,
    });

    this.particles = [];
    this.phase = 'enter';
    this.startTime = 0;
    this.phaseStartTime = 0;
    this.animId = null;
    this.destroyed = false;

    this.adaptiveQuality = 1.0;
    this.consecutiveLagFrames = 0;
    this.lastFrameTime = 0;

    this.canvas = null;
    this.ctx = null;
    this.svgLayer = null;
    this.vignette = null;

    this.dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    this.width = 1200;
    this.height = 800;

    this._onResize = this._onResize.bind(this);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this._renderFrame = this._renderFrame.bind(this);
  }

  mount(parent) {
    if (!parent) return;
    this.container = document.createElement('div');
    this.container.className = 'scene-layer';
    this.container.style.cssText = `
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${getScenePoster(this.engine)};
    `;

    // Static SVG background layer for architectural depth
    this.svgLayer = document.createElement('div');
    this.svgLayer.className = 'scene-svg';
    this.svgLayer.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;';
    this._buildSvgDecorations();
    this.container.appendChild(this.svgLayer);

    // Canvas 2D for particles and lighting
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'scene-canvas';
    this.canvas.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;';
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.container.appendChild(this.canvas);

    // Vignette to guarantee AA contrast for the strip
    this.vignette = document.createElement('div');
    this.vignette.className = 'scene-vignette';
    this.vignette.style.cssText = `
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `;
    this.container.appendChild(this.vignette);

    parent.insertBefore(this.container, parent.firstChild);

    this._onResize();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._onResize, { passive: true });
      document.addEventListener('visibilitychange', this._onVisibilityChange, { passive: true });
    }

    this._initParticles();
    this.startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.phaseStartTime = this.startTime;
    this.lastFrameTime = this.startTime;

    if (!this.reduced) {
      this.animId = requestAnimationFrame(this._renderFrame);
    }
  }

  setPhase(phase) {
    this.phase = phase;
    this.phaseStartTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (phase === 'exit' && this.container) {
      this.container.style.transition = 'opacity 0.4s ease-out';
      this.container.style.opacity = '0';
    }
  }

  destroy() {
    this.destroyed = true;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this._onResize);
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
    this.particles = [];
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
    this.canvas = null;
    this.ctx = null;
    this.svgLayer = null;
    this.vignette = null;
  }

  _onResize() {
    if (!this.canvas || !this.container) return;
    const rect = this.container.getBoundingClientRect();
    this.width = rect.width || window.innerWidth || 1200;
    this.height = rect.height || window.innerHeight || 800;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  _onVisibilityChange() {
    if (document.hidden) {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
    } else if (!this.destroyed && !this.reduced) {
      this.lastFrameTime = performance.now();
      this.animId = requestAnimationFrame(this._renderFrame);
    }
  }

  _initParticles() {
    const baseCount = this._getBaseParticleCount();
    const count = Math.floor(baseCount * (this.reduced ? 0.2 : 1.0) * this.adaptiveQuality);
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push(this._createParticle(true));
    }
  }

  _getBaseParticleCount() {
    switch (this.engine) {
      case 'thunderstorm':
      case 'blizzard':
      case 'sandstorm':
        return 90;
      case 'rocket':
      case 'volcanic-eruption':
      case 'tornado':
        return 75;
      case 'meteor-shower':
      case 'hyperspace-jump':
      case 'getaway-drive':
        return 65;
      default:
        return 40;
    }
  }

  _createParticle(randomSpread = false) {
    const w = this.width;
    const h = this.height;

    switch (this.engine) {
      case 'thunderstorm':
        return {
          x: Math.random() * w,
          y: randomSpread ? Math.random() * h : -10,
          vx: -2 - Math.random() * 2,
          vy: 16 + Math.random() * 12,
          len: 15 + Math.random() * 20,
          alpha: 0.25 + Math.random() * 0.45,
          color: '#a0c4ff',
        };
      case 'rocket':
        // Flame, smoke, and exhaust particles billowing out
        return {
          x: w * 0.5 + (Math.random() - 0.5) * 40,
          y: this.isWin ? (randomSpread ? Math.random() * h : h * 0.7) : h * 0.8,
          vx: (Math.random() - 0.5) * 6,
          vy: this.isWin ? 3 + Math.random() * 7 : (Math.random() - 0.5) * 4,
          r: 8 + Math.random() * 18,
          maxR: 45 + Math.random() * 50,
          life: 0,
          maxLife: 50 + Math.random() * 40,
          color: this.isWin
            ? (Math.random() > 0.4 ? '#ff9e00' : '#ff4800')
            : '#8d99ae',
        };
      case 'volcanic-eruption': {
        // Lava bombs and ash
        const isAsh = Math.random() > 0.35;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
        const speed = isAsh ? 2 + Math.random() * 4 : 8 + Math.random() * 9;
        return {
          x: w * 0.5 + (Math.random() - 0.5) * 30,
          y: h * 0.75,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: isAsh ? 2 + Math.random() * 3 : 4 + Math.random() * 5,
          color: isAsh ? '#343a40' : (Math.random() > 0.5 ? '#ff5400' : '#ffea00'),
          gravity: 0.18,
          isAsh,
        };
      }
      case 'blizzard':
        return {
          x: Math.random() * w,
          y: randomSpread ? Math.random() * h : -10,
          vx: -5 - Math.random() * 8,
          vy: 4 + Math.random() * 7,
          r: 1.5 + Math.random() * 3.5,
          alpha: 0.3 + Math.random() * 0.6,
          color: '#ffffff',
        };
      case 'meteor-shower':
        return {
          x: Math.random() * w * 1.2,
          y: randomSpread ? Math.random() * h * 0.7 : -20,
          vx: -10 - Math.random() * 12,
          vy: 8 + Math.random() * 9,
          len: 30 + Math.random() * 45,
          color: Math.random() > 0.3 ? '#70d6ff' : '#ffd166',
          alpha: 0.6 + Math.random() * 0.4,
        };
      case 'getaway-drive': {
        // Streaming taillights / headlights
        const isTail = Math.random() > 0.5;
        return {
          x: Math.random() * w,
          y: h * 0.6 + Math.random() * (h * 0.4),
          vx: isTail ? -16 - Math.random() * 10 : 16 + Math.random() * 10,
          vy: 0,
          len: 40 + Math.random() * 70,
          color: isTail ? '#ff1654' : '#fcf300',
          alpha: 0.5 + Math.random() * 0.5,
        };
      }
      default:
        // Ambient drifting motes / stars
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -0.2 - Math.random() * 0.5,
          r: 1 + Math.random() * 2.5,
          alpha: 0.2 + Math.random() * 0.5,
          color: '#ffffff',
        };
    }
  }

  _buildSvgDecorations() {
    if (!this.svgLayer) return;

    if (this.engine.includes('neon') || this.engine.includes('palm') || this.engine.includes('city') || this.engine.includes('cruise')) {
      // Silhouette Palm Trees and Horizon
      this.svgLayer.innerHTML = `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.9;">
          <!-- Distant city skyline silhouette -->
          <path d="M 0 560 L 120 560 L 120 510 L 170 510 L 170 480 L 210 480 L 210 560 L 320 560 L 320 440 L 360 440 L 360 560 L 520 560 L 520 490 L 580 490 L 580 560 L 780 560 L 780 470 L 830 470 L 830 560 L 980 560 L 980 520 L 1040 520 L 1040 560 L 1200 560 L 1200 800 L 0 800 Z" fill="#0c0714"/>
          <!-- Horizon glow bar -->
          <rect x="0" y="555" width="1200" height="4" fill="#ff70a6" opacity="0.6"/>
          <!-- Ground road -->
          <rect x="0" y="560" width="1200" height="240" fill="#08040d"/>
          <!-- Silhouette Palm Tree left -->
          <path d="M 80 800 Q 110 580 140 430 Q 150 435 142 800 Z" fill="#07030a"/>
          <path d="M 140 430 Q 80 400 40 420 Q 80 435 140 430 Q 180 390 240 400 Q 185 425 140 430 Q 100 350 70 330 Q 110 380 140 430 Q 160 340 210 330 Q 165 380 140 430 Z" fill="#07030a"/>
          <!-- Silhouette Palm Tree right -->
          <path d="M 1120 800 Q 1100 560 1080 390 Q 1070 395 1078 800 Z" fill="#07030a"/>
          <path d="M 1080 390 Q 1020 360 970 380 Q 1020 395 1080 390 Q 1130 350 1180 360 Q 1125 385 1080 390 Q 1040 310 1010 290 Q 1050 340 1080 390 Q 1100 300 1150 290 Q 1105 340 1080 390 Z" fill="#07030a"/>
        </svg>
      `;
    } else if (this.engine === 'rocket') {
      // Launch pad gantry silhouette
      this.svgLayer.innerHTML = `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.85;">
          <!-- Launch Pad Base -->
          <rect x="520" y="660" width="160" height="140" fill="#1b1c24"/>
          <!-- Gantry Tower -->
          <rect x="440" y="280" width="45" height="420" fill="#111218"/>
          <line x1="440" y1="280" x2="485" y2="340" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="340" x2="485" y2="400" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="400" x2="485" y2="460" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="460" x2="485" y2="520" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <!-- Service Arm -->
          <rect x="485" y="360" width="75" height="14" fill="#20222e"/>
        </svg>
      `;
    } else if (this.engine.includes('mountain') || this.engine.includes('aurora')) {
      // Mountain ridge silhouettes
      this.svgLayer.innerHTML = `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.8;">
          <polygon points="0,580 280,360 480,480 720,290 980,460 1200,340 1200,800 0,800" fill="#0d1b2a"/>
          <polygon points="0,640 180,500 420,590 680,420 890,540 1120,440 1200,500 1200,800 0,800" fill="#060c14"/>
        </svg>
      `;
    }
  }

  _renderFrame(now) {
    if (this.destroyed) return;

    // Adaptive quality monitoring
    const delta = now - this.lastFrameTime;
    this.lastFrameTime = now;
    if (delta > 28) {
      this.consecutiveLagFrames++;
      if (this.consecutiveLagFrames > 6 && this.adaptiveQuality > 0.5) {
        this.adaptiveQuality = 0.5;
        this._initParticles();
      }
    } else {
      this.consecutiveLagFrames = Math.max(0, this.consecutiveLagFrames - 1);
    }

    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    const elapsed = now - this.startTime;
    this._drawScene(ctx, elapsed, now);

    this.animId = requestAnimationFrame(this._renderFrame);
  }

  _drawScene(ctx, elapsed, now) {
    const w = this.width;
    const h = this.height;

    // 1. Dynamic effects based on engine
    if (this.engine === 'thunderstorm') {
      // Lightning flash via FlashBudget
      if (this.phase === 'enter' && elapsed < 800) {
        if (this.flashBudget.requestFlash(now)) {
          const intensity = this.flashBudget.getSafeIntensity(0.35);
          ctx.fillStyle = `rgba(220, 235, 255, ${intensity})`;
          ctx.fillRect(0, 0, w, h);
        }
      }
    } else if (this.engine === 'rocket') {
      // Rocket liftoff core glow
      if (this.isWin) {
        const rocketY = Math.max(h * 0.25, h * 0.7 - elapsed * 0.08);
        const glow = ctx.createRadialGradient(w * 0.5, rocketY, 10, w * 0.5, rocketY, 220);
        glow.addColorStop(0, 'rgba(255, 200, 80, 0.45)');
        glow.addColorStop(0.5, 'rgba(255, 100, 20, 0.2)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Rocket body silhouette
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(w * 0.5, rocketY - 60);
        ctx.lineTo(w * 0.5 + 16, rocketY);
        ctx.lineTo(w * 0.5 - 16, rocketY);
        ctx.closePath();
        ctx.fill();
      }
    } else if (this.engine === 'skyline-searchlights') {
      // Sweeping searchlight beams
      const t1 = elapsed * 0.001;
      const x1 = w * 0.3 + Math.sin(t1) * (w * 0.25);
      const x2 = w * 0.7 + Math.cos(t1 * 0.8) * (w * 0.25);

      const drawBeam = (bx, tx) => {
        ctx.save();
        const beam = ctx.createLinearGradient(bx, h * 0.75, tx, 0);
        beam.addColorStop(0, 'rgba(180, 220, 255, 0.45)');
        beam.addColorStop(1, 'rgba(180, 220, 255, 0.0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx - 6, h * 0.75);
        ctx.lineTo(bx + 6, h * 0.75);
        ctx.lineTo(tx + 40, 0);
        ctx.lineTo(tx - 40, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawBeam(w * 0.35, x1);
      drawBeam(w * 0.65, x2);
    }

    // 2. Update and render particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      if (this.engine === 'thunderstorm') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h || p.x < 0) {
          p.x = Math.random() * w + 50;
          p.y = -15;
        }
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 1.5, p.y + p.len);
        ctx.stroke();
      } else if (this.engine === 'rocket') {
        p.life++;
        p.y += p.vy;
        p.x += p.vx;
        p.r = Math.min(p.maxR, p.r + 0.6);
        const alpha = Math.max(0, 1 - p.life / p.maxLife) * 0.4;
        if (p.life >= p.maxLife) {
          Object.assign(p, this._createParticle(false));
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.engine === 'volcanic-eruption') {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity || 0.15;
        if (p.y > h * 0.8) {
          Object.assign(p, this._createParticle(false));
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.isAsh ? 0.35 : 0.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.engine === 'getaway-drive') {
        p.x += p.vx;
        if (p.x < -100 || p.x > w + 100) {
          p.x = p.vx < 0 ? w + 50 : -50;
        }
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2.5, p.y);
        ctx.stroke();
      } else {
        // Drifting motes / snow / debris
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1.0;
  }
}
