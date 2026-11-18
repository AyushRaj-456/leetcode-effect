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
 * Check if a voice name indicates modern natural/neural synthesis.
 */
export function isHighQualityVoice(voice) {
  if (!voice) return false;
  const name = String(voice.name || '').toLowerCase();
  return (
    name.includes('natural') ||
    name.includes('neural') ||
    name.includes('online') ||
    name.includes('premium') ||
    name.includes('enhanced')
  );
}

const GOOD_NAMED_VOICES = [
  'sonia',
  'libby',
  'maisie',
  'google uk english female',
  'google english uk',
  'serena',
  'kate',
  'samantha',
  'allison',
  'ava',
  'stephanie',
  'oliver',
];

const ROBOTIC_VOICE_MARKERS = [
  'espeak',
  'festival',
  'compact',
  'desktop',
  'klatt',
  'mbrola',
];

/**
 * Score a candidate voice against requested criteria.
 * Hard requirement: voice must strictly match the requested language base.
 * Returns -1 if voice language base is incompatible.
 */
export function scoreVoice(voice, want = {}) {
  if (!voice || !voice.lang) return -1;
  const wantLang = normalizeLang(want.lang || 'en-GB');
  const wantBase = wantLang.split('-')[0];
  const voiceLang = normalizeLang(voice.lang);
  const voiceBase = voiceLang.split('-')[0];
  const name = String(voice.name || '').toLowerCase();

  // Strict language lock: NEVER speak in the wrong language base
  if (voiceBase !== wantBase) {
    return -1; // Incompatible language
  }

  let score = 0;

  // Language matching: prioritize exact locale, then dialect
  if (voiceLang === wantLang) {
    score += 50;
  } else {
    score += 20;
  }

  // Region match bonus for British voices when en-GB requested
  if (wantLang === 'en-gb') {
    if (
      name.includes('uk') ||
      name.includes('united kingdom') ||
      name.includes('great britain') ||
      name.includes('british') ||
      voiceLang === 'en-gb'
    ) {
      score += 25;
    }
  }

  // Name hints matching (e.g. persona specified "sonia", "libby", "serena")
  for (const hint of want.hints || []) {
    const h = String(hint || '').toLowerCase().trim();
    if (h && name.includes(h)) {
      score += 15;
    }
  }

  // Gender heuristics with accurate whole-token detection
  const isFem = isFemaleVoice(name);
  const isMasc = isMaleVoice(name);

  if (want.gender === 'female') {
    if (isFem) score += 10;
    else if (isMasc) score -= 10;
  } else if (want.gender === 'male') {
    if (isMasc) score += 10;
    else if (isFem) score -= 10;
  }

  // Quality ranking tier 1: Neural and Natural voices strongly preferred
  if (isHighQualityVoice(voice)) {
    score += 30;
  }

  // Quality ranking tier 2: Good named platform voices
  if (GOOD_NAMED_VOICES.some((g) => name.includes(g))) {
    score += 15;
  }

  // Quality ranking penalty: Old robotic / legacy synthesizer voices ranked last
  if (ROBOTIC_VOICE_MARKERS.some((r) => name.includes(r))) {
    score -= 15;
  }

  // On-device locality bonus
  if (voice.localService) {
    score += 5;
  }

  return Math.max(1, score);
}

/**
 * voices: SpeechSynthesisVoice[]; want: { lang, gender?, hints?, localOnly? }
 * Strictly filters by language first, ranks by quality second.
 * Returns the best voice or null.
 */
export function pickVoice(voices, want = {}) {
  if (!Array.isArray(voices) || !voices.length) return null;

  const wantLang = normalizeLang(want.lang || 'en-GB');
  const wantBase = wantLang.split('-')[0];

  // Hard filter: only consider voices that match the requested language base
  const candidates = voices.filter((v) => {
    if (!v || !v.lang) return false;
    if (want.localOnly && v.localService === false) return false;
    const vBase = normalizeLang(v.lang).split('-')[0];
    return vBase === wantBase;
  });

  if (!candidates.length) return null;

  let best = null;
  let bestScore = -1;

  for (const v of candidates) {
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
