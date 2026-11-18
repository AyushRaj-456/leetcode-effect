// Real-world voice names across Windows, macOS/iOS, ChromeOS and Android
const FEMALE_NAMES = [
  'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'kyoko', 'nanami',
  'ayumi', 'haruka', 'sayaka', 'amelie', 'anna', 'milena', 'lekha', 'ava',
  'allison', 'serena', 'susan', 'veena', 'heera', 'kalpana', 'yuna', 'sun-hi',
  'zira', 'hazel', 'eva', 'katja', 'hortense', 'julie', 'hedda', 'elsa',
  'helena', 'cosimo', 'chitra', 'libby', 'sonia', 'maisie', 'kate', 'stephanie',
  'mia', 'alice',
  'google uk english female', 'google us english', 'google 日本語', 'google français',
  'google español', 'google deutsch', 'google हिन्दी', 'google 한국의',
  '#female',
];

const MALE_NAMES = [
  'daniel', 'alex', 'fred', 'otoya', 'ichiro', 'keita', 'sinji', 'thomas',
  'tarik', 'yuri', 'rishi', 'tom', 'oliver',
  'david', 'mark', 'george', 'richard', 'james', 'ravi', 'hemant', 'stefan',
  'paul', 'valluvar', 'madhur', 'seung',
  'google uk english male', '#male',
];

function isFemaleVoice(name) {
  const lower = name.toLowerCase();
  if (/\b(female|woman|girl)\b/.test(lower)) return true;
  return FEMALE_NAMES.some((n) => lower.includes(n));
}

function isMaleVoice(name) {
  const lower = name.toLowerCase();
  // Ensure we don't false-positive on 'female' or 'woman' containing 'male' or 'man'
  if (isFemaleVoice(name)) return false;
  if (/\b(male|man|boy)\b/.test(lower)) return true;
  return MALE_NAMES.some((n) => lower.includes(n));
}

/**
 * Normalizes BCP-47 language tags (e.g. 'ja_JP' -> 'ja-jp').
 */
function normalizeLang(lang) {
  return String(lang || '').toLowerCase().replace(/_/g, '-');
}

/**
 * Score a candidate voice against requested criteria.
 */
export function scoreVoice(voice, want = {}) {
  const wantLang = normalizeLang(want.lang || 'en-US');
  const wantBase = wantLang.split('-')[0];
  const voiceLang = normalizeLang(voice.lang);
  const voiceBase = voiceLang.split('-')[0];
  const name = String(voice.name || '').toLowerCase();

  let score = 0;

  // Language matching: NEVER speak in the wrong language base
  if (voiceLang === wantLang) {
    score += 15;
  } else if (voiceBase === wantBase) {
    score += 10;
  } else {
    return -1; // Incompatible language
  }

  // Name hints matching (e.g. persona specified "kyoko", "nanami", "david")
  for (const hint of want.hints || []) {
    const h = String(hint || '').toLowerCase().trim();
    if (h && name.includes(h)) {
      score += 8;
    }
  }

  // Gender heuristics with accurate whole-token detection
  const isFem = isFemaleVoice(name);
  const isMasc = isMaleVoice(name);

  if (want.gender === 'female') {
    if (isFem) score += 6;
    else if (isMasc) score -= 6;
  } else if (want.gender === 'male') {
    if (isMasc) score += 6;
    else if (isFem) score -= 6;
  }

  // Quality preference for natural, neural, or British voices
  if (name.includes('natural') || name.includes('online (natural)')) {
    score += 4;
  }
  if (wantLang === 'en-gb' && want.gender === 'female') {
    if (name.includes('uk') || name.includes('united kingdom') || name.includes('great britain') || name.includes('british')) {
      score += 3;
    }
  }

  // On-device locality bonus
  if (voice.localService) {
    score += 2;
  }

  return score;
}

/**
 * voices: SpeechSynthesisVoice[]; want: { lang, gender?, hints?, localOnly? }
 * Returns the best voice or null.
 */
export function pickVoice(voices, want = {}) {
  if (!Array.isArray(voices) || !voices.length) return null;

  let best = null;
  let bestScore = -1;

  for (const v of voices) {
    if (!v) continue;
    if (want.localOnly && v.localService === false) continue;

    const score = scoreVoice(v, want);
    if (score > bestScore) {
      best = v;
      bestScore = score;
    }
  }

  return best;
}

/**
 * Provides helpful platform-specific voice installation instructions (no remote calls).
 */
export function getVoiceInstallHelp(lang = 'en', platform = '') {
  const p = platform.toLowerCase() || (typeof navigator !== 'undefined' ? (navigator.userAgent || '').toLowerCase() : '');
  const langLabel = lang ? ` for ${lang}` : '';

  if (p.includes('win')) {
    return `Windows: Open Settings > Time & Language > Speech > "Add voices" to install additional language packs${langLabel}.`;
  }
  if (p.includes('mac') || p.includes('iphone') || p.includes('ipad')) {
    return `macOS: Open System Settings > Accessibility > Spoken Content > System Voice > "Manage Voices" to download high-quality voices${langLabel}.`;
  }
  if (p.includes('cros') || p.includes('chromebook')) {
    return `ChromeOS: Open Settings > Accessibility > Text-to-Speech > Speech engines to install TTS voice data${langLabel}.`;
  }
  if (p.includes('android')) {
    return `Android: Open Settings > System > Languages & input > Text-to-speech output > Google TTS settings > "Install voice data"${langLabel}.`;
  }
  return `To hear this persona${langLabel}, install a Text-to-Speech voice pack for this language in your operating system speech settings.`;
}
