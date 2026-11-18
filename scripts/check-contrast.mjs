import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function parseColorToRgb(colorStr) {
  if (!colorStr || typeof colorStr !== 'string') return null;
  const hex = colorStr.trim().toLowerCase();
  if (hex.startsWith('#')) {
    const raw = hex.slice(1);
    if (raw.length === 3) {
      return {
        r: parseInt(raw[0] + raw[0], 16),
        g: parseInt(raw[1] + raw[1], 16),
        b: parseInt(raw[2] + raw[2], 16),
      };
    }
    if (raw.length === 6) {
      return {
        r: parseInt(raw.slice(0, 2), 16),
        g: parseInt(raw.slice(2, 4), 16),
        b: parseInt(raw.slice(4, 6), 16),
      };
    }
  }
  const rgbMatch = hex.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1], 10),
      g: parseInt(rgbMatch[2], 10),
      b: parseInt(rgbMatch[3], 10),
    };
  }
  return null;
}

function relativeLuminance(rgb) {
  if (!rgb) return 0;
  const sRGB = [rgb.r / 255, rgb.g / 255, rgb.b / 255];
  const linear = sRGB.map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(colorA, colorB) {
  const rgbA = typeof colorA === 'string' ? parseColorToRgb(colorA) : colorA;
  const rgbB = typeof colorB === 'string' ? parseColorToRgb(colorB) : colorB;
  if (!rgbA || !rgbB) return 1;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const brighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (brighter + 0.05) / (darker + 0.05);
}

export function checkThemeContrast(theme) {
  const issues = [];
  for (const side of ['accepted', 'rejected']) {
    const config = theme[side];
    if (!config?.strip) continue;
    const textColor = config.strip.text?.color || '#ffffff';
    const bg = config.strip.background;
    if (!bg) continue;

    const bgColors = [];
    if (bg.type === 'solid' && bg.value) {
      bgColors.push(bg.value);
    } else if (bg.type === 'gradient' && Array.isArray(bg.stops)) {
      bgColors.push(...bg.stops);
    } else if (bg.value) {
      bgColors.push(bg.value);
    }

    for (const bgColor of bgColors) {
      const ratio = contrastRatio(textColor, bgColor);
      // Large text WCAG AA requires at least 3.0:1
      if (ratio < 3.0) {
        issues.push({
          side,
          textColor,
          bgColor,
          ratio: Math.round(ratio * 100) / 100,
        });
      }
    }
  }
  return issues;
}

// If executed directly
const PRESETS_DIR = join(process.cwd(), 'themes', 'presets');
const files = readdirSync(PRESETS_DIR).filter((f) => f.endsWith('.json'));

let totalIssues = 0;
console.log(`Checking WCAG AA contrast for large text (>= 3.0:1) across ${files.length} themes...\n`);

for (const file of files) {
  const theme = JSON.parse(readFileSync(join(PRESETS_DIR, file), 'utf8'));
  const issues = checkThemeContrast(theme);
  if (issues.length > 0) {
    console.log(`FAIL: ${file} (${theme.name}):`);
    for (const issue of issues) {
      console.log(`   - [${issue.side}] text ${issue.textColor} on bg ${issue.bgColor} has contrast ${issue.ratio}:1 (min 3.0:1)`);
    }
    totalIssues += issues.length;
  }
}

if (totalIssues > 0) {
  console.log(`\nFound ${totalIssues} contrast issue(s).`);
  process.exit(1);
} else {
  console.log(`\nPASS: All ${files.length} presets pass WCAG AA contrast for large text!`);
  process.exit(0);
}
