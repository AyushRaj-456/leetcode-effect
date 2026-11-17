import { safeColor } from './style.js';

/**
 * Priority order: rankUp > achievement > levelUp > combo
 * Transforms strip styling and typography for special milestones.
 */
export function getCelebration(baseStrip = {}, effects = [], view = {}) {
  const strip = structuredClone(baseStrip || {});
  if (!strip.text) strip.text = {};

  const rankUp = effects.find((e) => e.type === 'rankUp');
  const achievement = effects.find((e) => e.type === 'achievement');
  const levelUp = effects.find((e) => e.type === 'levelUp');
  const combo = effects.find((e) => e.type === 'combo');

  // Determine combo tier from effect count or view.streak
  let comboTier = null;
  const streak = combo?.count ?? view.streak ?? 0;
  if (streak >= 20) comboTier = 'legendary';
  else if (streak >= 10) comboTier = 'lightning';
  else if (streak >= 5) comboTier = 'fire';
  else if (streak >= 2) comboTier = 'subtle';

  // Apply combo tier visual escalations (accent color & speed lines)
  if (comboTier === 'subtle') {
    strip.accentColor = safeColor(strip.accentColor, '#40c4ff');
    strip.speedLines = true;
  } else if (comboTier === 'fire') {
    strip.accentColor = '#ff3d00';
    strip.speedLines = true;
  } else if (comboTier === 'lightning') {
    strip.accentColor = '#00e5ff';
    strip.speedLines = true;
  } else if (comboTier === 'legendary') {
    strip.accentColor = '#ffd700';
    strip.speedLines = true;
  }

  // Priority 1: rankUp (Full gold variant of the active theme with rank name)
  if (rankUp) {
    const rankName = (rankUp.rank || view.rank || 'CHAMPION').toUpperCase();
    return {
      dominantType: 'rankUp',
      celebrationClass: 'is-celebration is-rankup is-gold',
      comboTier,
      strip: {
        ...strip,
        background: {
          type: 'gradient',
          angle: 90,
          stops: ['#996515', '#ffd700', '#fff4a3', '#d4af37'],
        },
        accentColor: '#ffe066',
        speedLines: true,
        text: {
          ...strip.text,
          main: `RANK UP: ${rankName}`,
          sub: `PROMOTED TO ${rankName} · LEVEL ${view.level || ''}`.trim(),
          color: '#ffffff',
        },
      },
    };
  }

  // Priority 2: achievement
  if (achievement) {
    return {
      dominantType: 'achievement',
      celebrationClass: 'is-celebration is-achievement',
      comboTier,
      strip: {
        ...strip,
        background: {
          type: 'gradient',
          angle: 90,
          stops: ['#311b92', '#7b1fa2', '#ffb300'],
        },
        accentColor: '#ffb300',
        speedLines: true,
        text: {
          ...strip.text,
          main: achievement.name || 'ACHIEVEMENT UNLOCKED',
          sub: `ACHIEVEMENT UNLOCKED · +${achievement.xp || 0} XP`,
          color: '#ffffff',
        },
      },
    };
  }

  // Priority 3: levelUp (Full gold variant with level name)
  if (levelUp) {
    const rankName = (levelUp.rank || view.rank || '').toUpperCase();
    return {
      dominantType: 'levelUp',
      celebrationClass: 'is-celebration is-levelup is-gold',
      comboTier,
      strip: {
        ...strip,
        background: {
          type: 'gradient',
          angle: 90,
          stops: ['#784c0e', '#d4af37', '#ffd700', '#aa7c11'],
        },
        accentColor: '#ffd700',
        speedLines: true,
        text: {
          ...strip.text,
          main: 'LEVEL UP!',
          sub: `LEVEL ${levelUp.level} REACHED${rankName ? ` · ${rankName}` : ''}`,
          color: '#ffffff',
        },
      },
    };
  }

  // Priority 4: combo
  if (combo) {
    const tierClass = comboTier ? `combo-${comboTier}` : '';
    return {
      dominantType: 'combo',
      celebrationClass: `is-combo ${tierClass}`.trim(),
      comboTier,
      strip: {
        ...strip,
        speedLines: true,
      },
    };
  }

  return {
    dominantType: null,
    celebrationClass: comboTier ? `combo-${comboTier}` : '',
    comboTier,
    strip,
  };
}
