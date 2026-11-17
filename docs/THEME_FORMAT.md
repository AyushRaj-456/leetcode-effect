# Theme format (schema 1)

```json
{
  "schema": 1,
  "id": "anime-studio",
  "name": "Anime Studio",
  "author": "You",
  "version": "1.0.0",
  "tags": ["anime"],
  "accepted": {
    "strip": {
      "background": { "type": "gradient", "angle": 90, "stops": ["#ff2e63", "#ff9a3c"] },
      "text": { "main": "完了!", "sub": "ACCEPTED · BEATS {runtimePercentile}%", "subFallback": "ACCEPTED", "color": "#ffffff", "font": "impact" },
      "accentColor": "#ffffff",
      "image": { "src": "idb:<uuid> | assets/images/x.png | data:image/png;base64,...", "position": "right" },
      "speedLines": true
    },
    "overlay": { "tint": "rgba(255,46,99,0.22)" },
    "sound": { "sources": ["builtin:victory-rise", "assets/sounds/a.mp3", "tts:Mission accomplished"], "volume": 1 }
  },
  "rejected": { "...same shape..." }
}
```

## Fields
- `id`: 2-40 chars, `a-z 0-9 -`. Must be unique.
- `name`: Human-readable display name.
- `description`: One-line summary of the theme's mood and visual style.
- `tags`: Array of string tags for filtering in the library gallery.
- `unlock`: Optional achievement ID required to unlock this theme (e.g. `"one_shot_hard"`).
- `background`: `{type:"solid", value}` or `{type:"gradient", angle, stops[2..6]}`.
- `text.font`: `impact | brush | serif | mono | clean`.
- `image`: `{ src: "assets/images/x.svg", position: "left" | "right" }` or `null`. Image pops out of the strip. Strip size never changes.
- `sound.sources`: one is picked at random each play. Each entry is either a source string or a trimmed source object: `{ "src": "idb:<uuid>", "start": 0.2, "end": 2.5, "volume": 0.9 }`. Prefixes: `builtin:` (synth), `tts:` (browser voice), `assets/` (bundled), `idb:` (user upload), `data:audio/` (small inline).
- Built-in sound ids: `victory-rise victory-chime ko-hit level-up defeat-down defeat-buzz glitch fanfare power-up katana-slash coin-cascade boss-ko airhorn-burst dramatic-sting sad-trombone record-scratch heartbeat thunder laser-blast pixel-jump retro-game-over magic-sparkle sub-drop zen-gong speed-whoosh buzzer-deny applause-burst combo-ping cyber-glitch`.

## Rules for imported themes
Validate with `src/themes/validate.js`. Strings are untrusted: only `textContent`, only `safeColor`. Cap image size at 2 MB and audio at 5 MB. Never allow remote URLs (`http:`) in `src`.
