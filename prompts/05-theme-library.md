# 05 Build the huge theme library

Read `CLAUDE.md`, `docs/SPEC.md`, `docs/THEME_FORMAT.md` first. Look at `themes/presets/`.

## Goal
Grow from 6 to **30+ themes** that feel genuinely different, all original and license-clean, grouped by tag.

## Tasks
1. Create themes across these groups (at least 3 each): Anime-inspired (original characters and motifs only), Vintage and paper, Cyberpunk and neon, Minimal, Retro arcade and 8-bit, Sports and stadium, Fantasy RPG, Sci-fi and space, Horror-lite, Nature and zen, Comedy and meme-style, Hacker terminal, Seasonal (Halloween, winter, spring).
2. Each theme needs: its own gradient or solid palette, text (include Japanese, Hindi, Spanish and English variants where it fits), a font choice, an accepted and a rejected side, and sound sources from the built-in synth or TTS lines.
3. Create **original artwork** as small inline SVG files in `assets/images/` (under 6 KB each): sakura branch, torii gate, lightning bolt, katana, sword crossed, trophy, rocket, pixel heart, circuit lines, etc. Reference them via `assets/images/<name>.svg` and set `image.position`. No traced or copied artwork.
4. Add each id to `themes/index.json`. Add a script `npm run themes:check` that validates every preset with `validate.js` and checks that every referenced asset file exists.
5. Add tag filters data (`tags`) so the gallery can filter. Give every theme a one-line `description` field and document it in `THEME_FORMAT.md`.
6. Unlockable themes: mark a few as `"unlock": "<achievement id>"` (for example `boss-fight` via ONE SHOT). Update `validate.js` and the loader so locked themes are visible but show a lock until unlocked.

## Acceptance
All themes pass `themes:check`, each previews well in light and dark options page, and the asset licensing table in `assets/LICENSING.md` lists every file as "original".
