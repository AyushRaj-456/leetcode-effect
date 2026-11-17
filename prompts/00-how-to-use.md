# How to use these prompts

1. Open the project in **Claude Code** (`cd leetcode-effects && claude`) or attach the zip to a Claude chat.
2. Run the prompts **in numeric order**, one per session or conversation. Do not skip 01 and 02.
3. After each prompt: run `npm run build && npm test`, reload the extension in `chrome://extensions`, refresh LeetCode, and test by hand.
4. If something breaks, use `90-bug-fix.md`. For anything new, use `91-new-feature.md`.
5. Commit to git after every prompt so you can roll back.

Every prompt starts with the same instruction: read `CLAUDE.md`, `docs/SPEC.md` and `docs/ARCHITECTURE.md`. That keeps Claude aligned with the rules (one streak only, fixed strip size, JSON themes, no copyrighted assets).

## Project name
The project is called **LeetCode Effects**. Folder: `leetcode-effects`. Theme files use `.lcfx.json`, voice files use `.lcfx-voice.json`.
