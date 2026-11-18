# Voice personas

A **voice persona** is a character that speaks a short line when a verdict arrives: a deep male commander, a calm female announcer, a cute Japanese girl, a stoic Japanese male hero, and so on. Personas are separate from themes: a theme controls the look and sound effect, a persona controls the spoken line. Users mix them freely.

## How a sound is selected (end to end)

```
verdict arrives
   │
   ├─ side = accepted | rejected
   ├─ theme  = fixed or random            -> strip look + sound effect (sfx)
   └─ voice  = pickVoiceLine(...)
         1. pool    = personas the user ticked
         2. persona = random from pool (or the first ticked one in "fixed" mode)
         3. category = most specific category the persona has lines for (see below)
         4. line    = random line in that category, never the same as last time
         5. play    = recorded clip if `src` exists, else browser text-to-speech
```

The sound effect plays first, the voice follows 350 ms later (layering `both`). Users can choose `voice-only` or `sfx-only`.

## Line categories (most specific wins)

Accepted: `rank_up` > `combo_20` > `combo_10` > `combo_5` > `level_up` > `accepted_first_try` > `accepted_hard` > `accepted`
Rejected: `mercy` > `rejected_<verdict>` > `rejected`
Verdicts: `wrong_answer time_limit memory_limit output_limit runtime_error compile_error`

Only `accepted` and `rejected` are required. If a persona lacks a specific category, the next one down is used. So a persona can start tiny and grow.

## Persona file format

```json
{
  "schema": 1,
  "id": "british-female-natural",
  "name": "British Woman",
  "description": "Warm, clear and friendly. Sounds best with a high-quality voice installed.",
  "author": "LeetCode Effects",
  "gender": "female",
  "language": "en",
  "style": "friendly",
  "tags": ["female", "english", "british", "natural", "warm", "friendly"],
  "tts": { "lang": "en-GB", "gender": "female", "pitch": 1.0, "rate": 0.95, "hints": ["Microsoft Sonia Online (Natural)", "Microsoft Libby Online (Natural)", "Google UK English Female", "Serena"] },
  "lines": {
    "accepted": [
      { "id": "british-female-natural-accepted-1", "text": "Brilliant, that's every test passing." },
      { "id": "british-female-natural-accepted-2", "text": "Lovely work, well done." }
    ],
    "rejected": [{ "id": "british-female-natural-rejected-1", "text": "Not quite. Have another go." }]
  }
}
```

- `src` present: the clip plays (`assets/...`, `idb:<id>` or `data:audio/...`). `text` is the caption and fallback. Remote `http(s)` is rejected.
- `src` missing: the line is spoken with the browser's text-to-speech.
- A line may override voice settings with its own `tts` object.
- Persona ids: 2-40 chars, `a-z 0-9 -`.

## Shipped personas (25)

### Default Persona (Installed & Ticked by Default)
| Persona | Gender | Language | Style | ID |
|---|---|---|---|---|
| British Woman | female | English (`en-GB`) | warm, clear, friendly | `british-female-natural` |

### Featured Expressive & Velvet Personas (Highlighted with Red Accent Border & Featured Badge)
| Persona | Gender | Language | Style | ID |
|---|---|---|---|---|
| Velvet British Elegance | female | English (`en-GB`) | velvet, refined, elegant | `sultry-female-uk` |
| Composed Japanese Elegance | female | Japanese (`ja-JP`) | composed, breathy, alluring | `sultry-female-japan` |
| Velvet Korean Grace | female | Korean (`ko-KR`) | warm, intimate, soothing | `sultry-female-korea` |
| Confident Playful | female | English (`en-US`) | playful, witty, confident | `sultry-woman-30s` |
| Classic Cinema Diva | female | English (`en-US`) | vintage, cinema, dry-humor | `sultry-elder-diva` |
| Warm Supportive Guide | female | English (`en-US`) | warm, supportive, comforting | `warm-mommy` |
| Warm Japanese Guide | female | Japanese (`ja-JP`) | warm, supportive, comforting | `warm-mommy-japan` |
| Velvet British Guide | female | English (`en-GB`) | warm, velvet, British poise | `sultry-mommy-uk` |

### Classic & Character Personas
| Persona | Gender | Language | Style |
|---|---|---|---|
| Deep Commander | male | English (`en-US`) | deep, commanding |
| Calm Announcer | female | English (`en-US`) | calm, professional |
| Stoic Japanese Hero | male | Japanese (`ja-JP`) | samurai / mentor |
| Calm Senpai | female | Japanese (`ja-JP`) | composed, warm |
| Sports Commentator | male | English (`en-US`) | fast, excited |
| Robot AI | neutral | English (`en-US`) | deadpan machine |
| Smooth Villain | male | English (`en-GB`) | theatrical |
| Epic Narrator | male | English (`en-GB`) | cinematic trailer |
| Smooth Operator | male | English (`en-US`) | cool, confident |
| Telenovela Narrator | male | Spanish (`es-ES`) | dramatic, passionate |
| French Critic | male | French (`fr-FR`) | sophisticated, poetic |
| Drill Sergeant | male | English (`en-US`) | authoritative, military |
| Wise Old Wizard | male | English (`en-GB`) | mystical, wise mentor |
| Pirate Captain | male | English (`en-GB`) | adventurous seafaring |
| Game-Show Host | male | English (`en-US`) | theatrical, game show |
| News Anchor | male | English (`en-US`) | authoritative broadcast |

## Persona Builder (Voice Studio) & Guided Voice Recorder

Users can build custom personas directly inside the extension via the **Create your own** Studio:
1. **Guided Voice Recorder**: A 5-step wizard to record your own voice in minutes with automatic audio cleanup (DC offset removal, silence trimming, RMS loudness normalization to -16 LUFS, click-free edge fades) and 12 real-time voice effects (Natural, Deeper, Higher, Warm, Bright, Radio, Telephone, Megaphone, Big hall, Small room, Robot, Announcer). See [CUSTOM_VOICE.md](file:///c:/Users/Ayush/Desktop/Codes/Leetcode%20Effects/leetcode-effects/leetcode-effects/docs/CUSTOM_VOICE.md) for full details.
2. **Metadata**: Specify name, description, gender (`female`, `male`, `neutral`), language (BCP-47 code), style, and tags.
2. **TTS Voice Tuning**: Adjust pitch (0.5 to 2.0) and speech rate (0.5 to 2.0) with an interactive "Hear Voice" audition button.
3. **Category Lines Builder**: Configure lines across 14 categories.
   - For each line: type text for TTS synthesis, upload an audio clip (MP3, WAV, OGG, WebM; max 3 MB, auto-trimmed to 6 seconds, stored in local IndexedDB as `idb:<id>`), or record directly using the microphone (microphone permission is requested only on user click).
   - Category Fallback Status: Empty categories display their fallback target (e.g. `Empty — falls back to Accepted`).
4. **Import & Export**: Custom personas can be exported to `.lcfx-voice.json` files and imported with automatic collision detection (`replace` or `keep-both`).

## Category Tester

A test bench on the Options page lets users select any scenario (first try, combos 5/10/20, level up, rank up, specific failure verdicts, mercy) and hear what their active voice pool or a specific persona will say before encountering it live on LeetCode.

## Per-Verdict Persona Overrides

Users can lock specific personas for different outcomes in settings:
- **Wins Voice**: Specify a persona to always speak on Accepted results.
- **Losses Voice**: Specify a persona to always speak on Rejected results.
- Any unmapped verdict automatically uses the normal random or fixed pool.

## Text-to-speech: what to expect

Browsers do not tell us a voice's gender and cannot create "deep" or "cute" voices. The code:
1. requires a voice in the right **language** (never speaks Japanese with an English voice),
2. scores voices by name hints and gender guesses, preferring voices that run on the device,
3. bends **pitch and rate** per persona (low pitch for deep, high for cute).

Results vary by operating system, and some voices ignore pitch. If no voice exists for a language (for example Japanese on a Linux machine), that persona stays silent and the settings page says so. **For consistent quality, ship recorded clips** (see below). The settings page shows the exact browser voice each persona will use.

## Recorded clips (recommended for the real "wow")

1. Record or commission lines under a commercial redistribution license, or generate them with a service whose terms allow redistribution in a distributed extension. Check the terms before you ship.
2. Mono, ~64 kbps, under 3 seconds, loudness-normalized. Name them clearly in `assets/voices/<persona-id>/`.
3. Add `src` to the lines and log each file in `assets/LICENSING.md`.

## Content policy

Bundled personas must be safe for a general audience. No sexual or explicit content, no slurs, no real-person impersonation, no copyrighted catchphrases from films, anime or games. "Smooth Operator" shows the limit: confident and charming, never explicit. Users can upload their own audio; it stays on their device and is never distributed by the extension.

## Privacy note

Spoken lines are fixed phrases. They never include your code, the problem name or any page content. Some browser voices (such as Google's) are processed online by the browser vendor; users can switch on "Only use voices that run on this device".
