// Safe style helpers. Themes may come from other people, so never trust their strings.
export const FONT_STACKS = {
  impact: "Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",
  brush: "'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",
  serif: "Georgia, 'Times New Roman', 'Noto Serif JP', serif",
  mono: "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",
  clean: "system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif",
};

export function safeColor(value, fallback = '#ffffff') {
  if (typeof value !== 'string' || value.length > 80) return fallback;
  if (typeof CSS === 'undefined') return value;
  return CSS.supports('color', value) ? value : fallback;
}

export function buildBackground(bg) {
  if (!bg) return '#222222';
  if (bg.type === 'gradient') {
    const stops = (Array.isArray(bg.stops) ? bg.stops : []).slice(0, 6).map((c) => safeColor(c, '#444444'));
    while (stops.length < 2) stops.push(stops[0] || '#444444');
    const angle = Number.isFinite(bg.angle) ? bg.angle : 90;
    return `linear-gradient(${angle}deg, ${stops.join(', ')})`;
  }
  return safeColor(bg.value, '#222222');
}

const clip = (s, n = 60) => String(s).slice(0, n);

export function fillTemplate(template, data) {
  return clip(String(template).replace(/\{(\w+)\}/g, (_, k) => (data[k] == null ? '—' : String(data[k]))));
}
