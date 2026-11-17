import { rankForLevel } from '../engine/xp.js';
import { saveSettings } from '../shared/storage.js';

let hostEl = null;
let pillEl = null;
let streakValEl = null;
let levelValEl = null;
let rankValEl = null;

export function clampPosition(x, y, w = 150, h = 34, winW = 1024, winH = 768) {
  const maxX = Math.max(0, winW - w - 8);
  const maxY = Math.max(0, winH - h - 8);
  return {
    x: Math.max(8, Math.min(maxX, Math.round(x))),
    y: Math.max(8, Math.min(maxY, Math.round(y))),
  };
}

export function initHud(settings, state) {
  if (!settings?.showHud) {
    removeHud();
    return null;
  }

  const streak = state?.streak || 0;
  const level = state?.level || 1;
  const rank = rankForLevel(level);

  if (hostEl && pillEl) {
    updateHud(state);
    return pillEl;
  }

  // Ensure DOM is ready
  const targetParent = document.body || document.documentElement;
  if (!targetParent) return null;

  hostEl = document.createElement('div');
  hostEl.id = 'leetcode-effects-hud-host';
  hostEl.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:2147483640;';

  const shadow = hostEl.attachShadow({ mode: 'closed' });

  const style = document.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .hud-pill {
      position: fixed;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      background: #f6f4ee;
      color: #14141a;
      border: 2px solid #14141a;
      border-radius: 999px;
      box-shadow: 2px 2px 0 #14141a;
      font: 800 12px/1.2 system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
      touch-action: none;
      z-index: 2147483640;
      transition: transform 0.1s ease, box-shadow 0.1s ease;
    }
    .hud-pill:hover {
      transform: translateY(-1px);
      box-shadow: 3px 3px 0 #14141a;
    }
    .hud-pill.is-dragging {
      cursor: grabbing;
      transform: scale(1.03);
      box-shadow: 4px 4px 0 #14141a;
      transition: none;
    }
    @media (prefers-color-scheme: dark) {
      .hud-pill {
        background: #1c1d24;
        color: #f1efe8;
        border-color: #f1efe8;
        box-shadow: 2px 2px 0 #f1efe8;
      }
      .hud-pill:hover {
        box-shadow: 3px 3px 0 #f1efe8;
      }
      .hud-pill.is-dragging {
        box-shadow: 4px 4px 0 #f1efe8;
      }
    }
    .hud-streak {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #ff5722;
      font-weight: 900;
    }
    .hud-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.35;
    }
    .hud-level-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hud-rank-name {
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      font-size: 11px;
    }
    .hud-badge {
      background: #1f4bff;
      color: #ffffff;
      padding: 1px 6px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.03em;
    }
  `;

  pillEl = document.createElement('div');
  pillEl.className = 'hud-pill';
  pillEl.setAttribute('role', 'status');
  pillEl.setAttribute('aria-label', `Streak: ${streak}, Level ${level} ${rank.name}`);
  pillEl.title = 'LeetCode Effects HUD (Drag to reposition)';

  // Streak element
  const streakSpan = document.createElement('span');
  streakSpan.className = 'hud-streak';
  const streakIcon = document.createElement('span');
  streakIcon.textContent = '🔥';
  streakValEl = document.createElement('span');
  streakValEl.textContent = String(streak);
  streakSpan.append(streakIcon, streakValEl);

  // Dot separator
  const dot = document.createElement('span');
  dot.className = 'hud-dot';

  // Level wrap
  const levelWrap = document.createElement('span');
  levelWrap.className = 'hud-level-wrap';
  levelValEl = document.createElement('span');
  levelValEl.className = 'hud-badge';
  levelValEl.textContent = `Lv ${level}`;
  rankValEl = document.createElement('span');
  rankValEl.className = 'hud-rank-name';
  rankValEl.textContent = rank.name;
  levelWrap.append(levelValEl, rankValEl);

  pillEl.append(streakSpan, dot, levelWrap);

  // Initial positioning
  const winW = window.innerWidth || 1024;
  const winH = window.innerHeight || 768;
  if (settings.hudPosition?.x != null && settings.hudPosition?.y != null) {
    const clamped = clampPosition(settings.hudPosition.x, settings.hudPosition.y, 160, 36, winW, winH);
    pillEl.style.left = `${clamped.x}px`;
    pillEl.style.top = `${clamped.y}px`;
  } else {
    pillEl.style.right = '24px';
    pillEl.style.bottom = '24px';
  }

  // Draggable events
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let pillStartX = 0;
  let pillStartY = 0;

  function onPointerDown(e) {
    if (e.button !== 0) return;
    isDragging = true;
    pillEl.classList.add('is-dragging');
    const rect = pillEl.getBoundingClientRect();
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    pillStartX = rect.left;
    pillStartY = rect.top;

    try {
      pillEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    e.preventDefault();
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    const rect = pillEl.getBoundingClientRect();
    const clamped = clampPosition(
      pillStartX + deltaX,
      pillStartY + deltaY,
      rect.width || 150,
      rect.height || 34,
      window.innerWidth,
      window.innerHeight
    );
    pillEl.style.left = `${clamped.x}px`;
    pillEl.style.top = `${clamped.y}px`;
    pillEl.style.right = 'auto';
    pillEl.style.bottom = 'auto';
  }

  async function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    pillEl.classList.remove('is-dragging');

    try {
      if (pillEl.hasPointerCapture(e.pointerId)) {
        pillEl.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);

    const rect = pillEl.getBoundingClientRect();
    const pos = clampPosition(
      rect.left,
      rect.top,
      rect.width || 150,
      rect.height || 34,
      window.innerWidth,
      window.innerHeight
    );
    try {
      await saveSettings({ hudPosition: pos });
    } catch {
      // ignore storage error in isolated context
    }
  }

  pillEl.addEventListener('pointerdown', onPointerDown);

  shadow.append(style, pillEl);
  targetParent.appendChild(hostEl);

  window.addEventListener('resize', () => {
    if (!pillEl || pillEl.style.left === '') return;
    const rect = pillEl.getBoundingClientRect();
    const clamped = clampPosition(
      rect.left,
      rect.top,
      rect.width || 150,
      rect.height || 34,
      window.innerWidth,
      window.innerHeight
    );
    pillEl.style.left = `${clamped.x}px`;
    pillEl.style.top = `${clamped.y}px`;
  });

  return pillEl;
}

export function updateHud(state) {
  if (!pillEl || !streakValEl || !levelValEl || !rankValEl) return;
  const streak = state?.streak || 0;
  const level = state?.level || 1;
  const rank = rankForLevel(level);

  streakValEl.textContent = String(streak);
  levelValEl.textContent = `Lv ${level}`;
  rankValEl.textContent = rank.name;
  pillEl.setAttribute('aria-label', `Streak: ${streak}, Level ${level} ${rank.name}`);
}

export function removeHud() {
  if (hostEl) {
    hostEl.remove();
    hostEl = null;
    pillEl = null;
    streakValEl = null;
    levelValEl = null;
    rankValEl = null;
  }
}
