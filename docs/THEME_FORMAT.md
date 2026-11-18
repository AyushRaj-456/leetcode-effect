# Theme format (schema 1 and 1.1)

```json
{
  "schema": 1.1,
  "id": "anime-studio",
  "name": "Anime Studio",
  "author": "You",
  "version": "1.1.0",
  "tags": ["anime"],
  "scene": {
    "engine": "thunderstorm",
    "intensity": 1.0
  },
  "accepted": {
    "strip": {
      "background": { "type": "gradient", "angle": 90, "stops": ["#ff2e63", "#ff9a3c"] },
      "text": { "main": "完了!", "sub": "ACCEPTED · BEATS {runtimePercentile}%", "subFallback": "ACCEPTED", "color": "#ffffff", "font": "impact" },
      "accentColor": "#ffffff",
      "image": { "src": "idb:<uuid> | assets/images/x.png | data:image/png;base64,...", "position": "right" },
      "speedLines": true
    },
    "overlay": { "tint": "rgba(255,46,99,0.22)" },
    "sound": { "sources": ["builtin:victory-rise", "assets/sounds/a.mp3", "tts:Mission accomplished"], "volume": 1 },
    "motion": { "particles": "sakura", "density": 0.8 }
  },
  "rejected": { "...same shape..." }
}
```

## Fields
- `schema`: `1` (legacy baseline) or `1.1` (supports optional `scene` and `motion`). Themes with schema `1` remain fully valid.
- `id`: 2-40 chars, `a-z 0-9 -`. Must be unique.
- `name`: Human-readable display name.
- `description`: One-line summary of the theme's mood and visual style.
- `tags`: Array of string tags for filtering in the library gallery.
- `scene`: Optional declarative scene object referencing a built-in background engine rendered behind the strip in the closed Shadow DOM overlay:
  - `engine`: One of the built-in procedural engines:
    - `rocket` (Rocket Launch)
    - `thunderstorm` (Thunderstorm)
    - `tornado` (Tornado)
    - `volcanic-eruption` (Volcanic Eruption)
    - `earthquake` (Earthquake)
    - `tsunami` (Tsunami)
    - `blizzard` (Blizzard)
    - `meteor-shower` (Meteor Shower)
    - `sandstorm` (Sandstorm)
    - `aurora-night` (Aurora Night)
    - `lunar-landing` (Lunar Landing)
    - `orbital-sunrise` (Orbital Sunrise)
    - `ocean-sunset` (Ocean Sunset)
    - `mountain-sunrise` (Mountain Sunrise)
    - `hyperspace-jump` (Hyperspace Jump)
    - `deep-sea` (Deep Sea)
    - `neon-coast-sunset` (Neon Coast Sunset)
    - `palm-street-night` (Palm Street Night)
    - `getaway-drive` (Getaway Drive)
    - `beachfront-cruise` (Beachfront Cruise)
    - `skyline-searchlights` (Skyline Searchlights)
    - `none`
  - `intensity`: Optional number between 0 and 1.
  - Can also be set per-side in `accepted.scene` and `rejected.scene`.
  - Built-in scenes carry dedicated win and loss variations automatically.
- `motion`: Optional lightweight particle or ambient sweep layer added to standard themes (`sakura`, `embers`, `code`, `snow`, `sparks`, `confetti`, `dust`).
- `background`: `{type:"solid", value}` or `{type:"gradient", angle, stops[2..6]}`.
- `text.font`: `impact | brush | serif | mono | clean`.
- `image`: `{ src: "assets/images/x.svg", position: "left" | "right" }` or `null`. Image pops out of the strip. Strip size never changes.
- `sound.sources`: one is picked at random each play. Each entry is either a source string or a trimmed source object: `{ "src": "idb:<uuid>", "start": 0.2, "end": 2.5, "volume": 0.9 }`. Prefixes: `builtin:` (synth), `tts:` (browser voice), `assets/` (bundled), `idb:` (user upload), `data:audio/` (small inline).
- Built-in sound ids: see `src/content/audio.js` for the full synthesized library including Weather, Space, City, Ambience, and Impact categories.

## Rules for imported themes
Validate with `src/themes/validate.js`. Strings are untrusted: only `textContent`, only `safeColor`. Cap image size at 2 MB and audio at 5 MB. Never allow remote URLs (`http:`) in `src`. Never allow executable code (`eval`, `script`, event handlers).
