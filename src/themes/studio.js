export function generateThemeId(name, existingIds = []) {
  let base = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (base.length < 2) base = 'custom-theme';
  if (base.length > 32) base = base.slice(0, 32).replace(/-+$/, '');

  const existingSet = new Set(existingIds.map((id) => String(id).toLowerCase()));
  if (!existingSet.has(base)) return base;

  let counter = 2;
  while (existingSet.has(`${base}-${counter}`)) {
    counter++;
  }
  return `${base}-${counter}`;
}

export function cloneTheme(theme) {
  if (!theme || typeof theme !== 'object') return null;
  return JSON.parse(JSON.stringify(theme));
}

export function createBlankTheme(id = 'my-custom-theme', name = 'My Custom Theme') {
  return {
    schema: 1,
    id,
    name,
    description: 'Custom user-designed strip theme.',
    author: 'You',
    version: '1.0.0',
    tags: ['custom'],
    accepted: {
      strip: {
        background: { type: 'gradient', angle: 90, stops: ['#ff2e63', '#ff9a3c'] },
        text: {
          main: '完了!',
          sub: 'ACCEPTED · BEATS {runtimePercentile}%',
          subFallback: 'ACCEPTED · {difficulty}',
          color: '#ffffff',
          font: 'impact',
        },
        accentColor: '#ffffff',
        image: null,
        speedLines: true,
      },
      overlay: { tint: 'rgba(255, 46, 99, 0.22)' },
      sound: { sources: ['builtin:victory-rise'], volume: 1 },
    },
    rejected: {
      strip: {
        background: { type: 'gradient', angle: 90, stops: ['#2b2d42', '#4a4e69'] },
        text: {
          main: '失敗',
          sub: '{verdictLabel}',
          color: '#ffffff',
          font: 'impact',
        },
        accentColor: '#ff2e63',
        image: null,
        speedLines: false,
      },
      overlay: { tint: 'rgba(0, 0, 0, 0.45)' },
      sound: { sources: ['builtin:defeat-down'], volume: 1 },
    },
  };
}

export class HistoryStack {
  constructor(initialState, maxDepth = 40) {
    this.maxDepth = maxDepth;
    this.stack = [cloneTheme(initialState)];
    this.index = 0;
  }

  push(state) {
    // Drop any redo history
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(cloneTheme(state));
    if (this.stack.length > this.maxDepth) {
      this.stack.shift();
    } else {
      this.index++;
    }
  }

  undo() {
    if (!this.canUndo()) return null;
    this.index--;
    return cloneTheme(this.stack[this.index]);
  }

  redo() {
    if (!this.canRedo()) return null;
    this.index++;
    return cloneTheme(this.stack[this.index]);
  }

  canUndo() {
    return this.index > 0;
  }

  canRedo() {
    return this.index < this.stack.length - 1;
  }

  current() {
    return cloneTheme(this.stack[this.index]);
  }

  reset(state) {
    this.stack = [cloneTheme(state)];
    this.index = 0;
  }
}

export function findOrphanedAssets(deletedTheme, remainingThemes = [], preservedRefs = []) {
  if (!deletedTheme) return [];
  const getAssets = (t) => {
    const assets = [];
    for (const side of ['accepted', 'rejected']) {
      const src = t?.[side]?.strip?.image?.src;
      if (src && typeof src === 'string' && src.startsWith('idb:')) {
        assets.push(src);
      }
      const sources = t?.[side]?.sound?.sources;
      if (Array.isArray(sources)) {
        for (const s of sources) {
          const soundSrc = typeof s === 'object' ? s?.src : s;
          if (soundSrc && typeof soundSrc === 'string' && soundSrc.startsWith('idb:')) {
            assets.push(soundSrc);
          }
        }
      }
    }
    return assets;
  };

  const targetAssets = getAssets(deletedTheme);
  if (!targetAssets.length) return [];

  const remainingAssetSet = new Set(preservedRefs);
  for (const t of remainingThemes) {
    for (const a of getAssets(t)) {
      remainingAssetSet.add(a);
    }
  }

  return targetAssets.filter((a) => !remainingAssetSet.has(a));
}
