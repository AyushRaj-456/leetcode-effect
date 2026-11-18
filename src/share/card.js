import { FONT_STACKS, safeColor, fillTemplate } from '../themes/style.js';

export function getDifficultyMeta(difficulty) {
  switch (String(difficulty || '').toLowerCase()) {
    case 'easy':
      return { color: '#00b8a3', bg: 'rgba(0, 184, 163, 0.16)', border: '#00b8a3' };
    case 'hard':
      return { color: '#ff375f', bg: 'rgba(255, 55, 95, 0.16)', border: '#ff375f' };
    case 'medium':
    default:
      return { color: '#ffc01e', bg: 'rgba(255, 192, 30, 0.16)', border: '#ffc01e' };
  }
}

export function calculateMainFontSize(text) {
  const len = String(text || '').length;
  if (len <= 8) return 64;
  if (len <= 14) return 52;
  if (len <= 22) return 40;
  return 32;
}

export function fitProblemTitle(text) {
  const str = String(text || '').trim();
  if (!str) return { lines: ['LeetCode Problem'], fontSize: 40, lineHeight: 48 };

  if (str.length <= 26) {
    return { lines: [str], fontSize: 40, lineHeight: 48 };
  }

  const words = str.split(/\s+/);
  if (words.length > 1) {
    const half = Math.ceil(str.length / 2);
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if (!line1 || (line1 + ' ' + w).length <= half + 4) {
        line1 = line1 ? `${line1} ${w}` : w;
      } else {
        line2 = line2 ? `${line2} ${w}` : w;
      }
    }
    const fontSize = str.length > 55 ? 26 : (str.length > 40 ? 30 : 34);
    const lineHeight = fontSize + 8;
    return { lines: [line1, line2].filter(Boolean), fontSize, lineHeight };
  }

  // CJK or single unbroken string
  const mid = Math.ceil(str.length / 2);
  const line1 = str.slice(0, mid);
  const line2 = str.slice(mid, str.length > 55 ? mid + 28 : str.length);
  const fontSize = str.length > 50 ? 26 : 32;
  return {
    lines: [line1, line2 + (str.length > 55 ? '…' : '')],
    fontSize,
    lineHeight: fontSize + 8,
  };
}

/**
 * Pure function: computes the complete share card layout structure from input data.
 * Can be unit tested in any environment without DOM or Canvas.
 */
export function computeCardLayout(data = {}) {
  const width = data.width || 1200;
  const height = data.height || 630;
  const view = data.view || {};
  const settings = data.settings || {};
  const theme = data.theme || {};
  const strip = theme.accepted?.strip || theme.strip || {
    background: { type: 'solid', value: '#14141a' },
    accentColor: '#1f4bff',
    text: { font: 'impact', color: '#ffffff', main: 'ACCEPTED', sub: '{runtime} · Beats {runtimePercentile}%' },
  };

  const isHidden = !!settings.hideProblemName;
  const rawTitle = isHidden ? 'LeetCode Problem' : (view.problem || 'LeetCode Problem');
  const problemFitting = fitProblemTitle(rawTitle, 780);

  const difficulty = view.difficulty || 'Medium';
  const diffMeta = getDifficultyMeta(difficulty);

  const mainTemplate = strip.text?.main || 'ACCEPTED';
  const mainText = fillTemplate(mainTemplate, view) || 'ACCEPTED';
  const mainFontKey = strip.text?.font || 'impact';
  const mainFontSize = calculateMainFontSize(mainText);

  const subTemplate = /\{runtimePercentile\}/.test(strip.text?.sub || '') && view.runtimePercentile == null
    ? (strip.text?.subFallback || view.verdictLabel || 'ACCEPTED')
    : (strip.text?.sub || 'ACCEPTED');
  const subText = fillTemplate(subTemplate, view);

  const runtimeVal = view.runtime || '—';
  const runtimeSub = view.runtimePercentile != null ? `Beats ${view.runtimePercentile}%` : 'Runtime';
  const memSub = view.memoryPercentile != null ? `Beats ${view.memoryPercentile}%` : 'Optimal';
  const stats = [
    { label: 'RUNTIME', value: runtimeVal, sub: runtimeSub },
    { label: 'MEMORY', value: memSub, sub: 'Percentile' },
  ];

  const cardPaddingX = 60;
  const statCardW = 515;
  const statCardH = 82;
  const statGap = 50;
  const statStartY = 495;

  const statBoxes = stats.map((st, i) => ({
    ...st,
    x: cardPaddingX + i * (statCardW + statGap),
    y: statStartY,
    width: statCardW,
    height: statCardH,
  }));

  return {
    width,
    height,
    themeId: theme.id || 'custom',
    header: {
      branding: 'LEETCODE EFFECTS',
      problem: {
        raw: rawTitle,
        hidden: isHidden,
        lines: problemFitting.lines,
        fontSize: problemFitting.fontSize,
        lineHeight: problemFitting.lineHeight,
        x: 60,
        y: 80,
        maxWidth: 780,
      },
      difficulty: {
        label: difficulty.toUpperCase(),
        ...diffMeta,
        x: 1010,
        y: 62,
        width: 130,
        height: 38,
      },
    },
    strip: {
      cx: width / 2,
      cy: 280,
      width: 1500,
      height: 135,
      angleDeg: -10,
      background: strip.background || { type: 'solid', value: '#14141a' },
      accentColor: safeColor(strip.accentColor, '#1f4bff'),
      textColor: safeColor(strip.text?.color, '#ffffff'),
      fontKey: mainFontKey,
      fontStack: FONT_STACKS[mainFontKey] || FONT_STACKS.impact,
      mainText,
      mainFontSize,
      subText,
      subFontSize: 19,
      image: strip.image || null,
      watermarkText: mainText,
    },
    stats: statBoxes,
    footer: {
      note: 'VERIFIED VERDICT · NO PERSONAL DATA OR CODE',
    },
  };
}

/**
 * Renders the layout object to a HTML5 Canvas context.
 */
export function renderCardToCanvas(layout, canvas, loadedImage = null) {
  if (!canvas) {
    if (typeof document === 'undefined') return null;
    canvas = document.createElement('canvas');
  }
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Background
  ctx.fillStyle = '#0f1015';
  ctx.fillRect(0, 0, layout.width, layout.height);

  const bgGrad = ctx.createLinearGradient(0, 0, layout.width, layout.height);
  bgGrad.addColorStop(0, '#151722');
  bgGrad.addColorStop(1, '#090a0e');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, layout.width, layout.height);

  // Halftone dot pattern across the background
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  for (let x = 12; x < layout.width; x += 24) {
    for (let y = 12; y < layout.height; y += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Header: Branding
  ctx.font = '800 12px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#6f8dff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LEETCODE EFFECTS · VICTORY CARD', layout.header.problem.x, 40);

  // Problem Title
  ctx.font = `900 ${layout.header.problem.fontSize}px ${FONT_STACKS.clean}`;
  ctx.fillStyle = '#ffffff';
  let titleY = layout.header.problem.y;
  for (const line of layout.header.problem.lines) {
    ctx.fillText(line, layout.header.problem.x, titleY);
    titleY += layout.header.problem.lineHeight;
  }

  // Difficulty badge
  const d = layout.header.difficulty;
  ctx.save();
  ctx.fillStyle = d.bg;
  ctx.strokeStyle = d.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(d.x, d.y, d.width, d.height, 6) : ctx.rect(d.x, d.y, d.width, d.height);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 14px monospace';
  ctx.fillStyle = d.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(d.label, d.x + d.width / 2, d.y + d.height / 2);
  ctx.restore();

  // 3. Signature Theme Strip
  ctx.save();
  ctx.translate(layout.strip.cx, layout.strip.cy);
  ctx.rotate((layout.strip.angleDeg * Math.PI) / 180);

  // Angled drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(-layout.strip.width / 2, -layout.strip.height / 2 + 18, layout.strip.width, layout.strip.height);

  // Outer thin accent stripes
  ctx.fillStyle = layout.strip.accentColor;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(-layout.strip.width / 2, -layout.strip.height / 2 - 14, layout.strip.width, 3);
  ctx.fillRect(-layout.strip.width / 2, layout.strip.height / 2 + 11, layout.strip.width, 3);
  ctx.globalAlpha = 1.0;

  // Main thick accent edges
  ctx.fillRect(-layout.strip.width / 2, -layout.strip.height / 2 - 8, layout.strip.width, 8);
  ctx.fillRect(-layout.strip.width / 2, layout.strip.height / 2, layout.strip.width, 8);

  // Strip background
  const bg = layout.strip.background;
  if (bg && bg.type === 'gradient' && Array.isArray(bg.stops) && bg.stops.length >= 2) {
    const angle = Number.isFinite(bg.angle) ? bg.angle : 90;
    const rad = ((angle - 90) * Math.PI) / 180;
    const halfLen = layout.strip.width / 2;
    const x1 = -Math.cos(rad) * halfLen;
    const y1 = -Math.sin(rad) * (layout.strip.height / 2);
    const x2 = Math.cos(rad) * halfLen;
    const y2 = Math.sin(rad) * (layout.strip.height / 2);
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    bg.stops.forEach((c, idx) => grad.addColorStop(idx / (bg.stops.length - 1), safeColor(c, '#333')));
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = safeColor(bg?.value || '#14141a');
  }
  ctx.fillRect(-layout.strip.width / 2, -layout.strip.height / 2, layout.strip.width, layout.strip.height);

  // Halftone texture on the strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let sx = -layout.strip.width / 2; sx < layout.strip.width / 2; sx += 18) {
    for (let sy = -layout.strip.height / 2; sy < layout.strip.height / 2; sy += 18) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Speed lines across strip
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  for (let i = -6; i <= 6; i++) {
    const lineX = i * 90;
    ctx.beginPath();
    ctx.moveTo(lineX - 40, -layout.strip.height / 2);
    ctx.lineTo(lineX + 40, layout.strip.height / 2);
    ctx.stroke();
  }

  // Faint watermark echo
  ctx.font = `italic 900 ${layout.strip.mainFontSize * 1.5}px ${layout.strip.fontStack}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(layout.strip.watermarkText, 0, -4);

  // Strip Artwork image
  if (loadedImage) {
    try {
      const imgSize = 120;
      const imgX = layout.strip.image?.position === 'left' ? -380 : 260;
      ctx.drawImage(loadedImage, imgX, -imgSize / 2, imgSize, imgSize);
    } catch {
      // ignore image drawing error
    }
  }

  // Main Victory text
  ctx.font = `italic 900 ${layout.strip.mainFontSize}px ${layout.strip.fontStack}`;
  ctx.fillStyle = layout.strip.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(layout.strip.mainText, 0, -10);

  // Sub text
  ctx.font = `700 ${layout.strip.subFontSize}px ${FONT_STACKS.mono}`;
  ctx.fillStyle = layout.strip.accentColor;
  ctx.fillText(layout.strip.subText, 0, 36);

  ctx.restore();

  // 4. Stats Cards
  for (const st of layout.stats) {
    ctx.save();
    // Card background
    ctx.fillStyle = '#181a24';
    ctx.strokeStyle = '#282b3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(st.x, st.y, st.width, st.height, 4) : ctx.rect(st.x, st.y, st.width, st.height);
    ctx.fill();
    ctx.stroke();

    // Top label
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = '#83879a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(st.label, st.x + 14, st.y + 12);

    // Value
    ctx.font = '900 22px monospace';
    ctx.fillStyle = '#f1efe8';
    ctx.fillText(st.value, st.x + 14, st.y + 28);

    // Sub
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillStyle = '#6f8dff';
    ctx.fillText(st.sub, st.x + 14, st.y + 56);
    ctx.restore();
  }

  // 5. Footer note
  ctx.font = '600 11px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#55586b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(layout.footer.note, layout.width / 2, 612);

  return canvas;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    if (!canvas || typeof canvas.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function downloadBlob(blob, filename = 'leetcode-effects-win.png') {
  if (typeof window === 'undefined' || !blob) return;
  const parent = document.body || document.documentElement;
  if (!parent) return;

  function triggerDownload(href, revokeFn) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.style.display = 'none';
    parent.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      if (revokeFn) revokeFn();
    }, 1500);
  }

  if (typeof FileReader !== 'undefined') {
    try {
      const reader = new FileReader();
      reader.onload = () => {
        triggerDownload(reader.result);
      };
      reader.onerror = () => {
        const url = URL.createObjectURL(blob);
        triggerDownload(url, () => URL.revokeObjectURL(url));
      };
      reader.readAsDataURL(blob);
      return;
    } catch {
      // fallback to object URL
    }
  }

  const url = URL.createObjectURL(blob);
  triggerDownload(url, () => URL.revokeObjectURL(url));
}

export async function copyCardToClipboard(blob, filename = 'leetcode-effects-win.png') {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      const item = new ClipboardItem({ 'image/png': blob });
      await navigator.clipboard.write([item]);
      return { success: true, method: 'clipboard' };
    } catch (err) {
      console.warn('[LeetCode Effects] Clipboard write failed, falling back to download:', err);
    }
  }
  downloadBlob(blob, filename);
  return { success: true, method: 'download' };
}
