# 16 Release to the Chrome Web Store

Read `CLAUDE.md`, `docs/PRIVACY.md`, `assets/LICENSING.md`.

## Goal
A clean, compliant first release.

## Tasks
1. Final permission review: justify each permission in a table in `docs/STORE_LISTING.md`. Remove anything unnecessary. Confirm there is no remote code.
2. Create store assets: 128 icon (final design, original), 5 screenshots (1280x800) described with exact steps to capture, a 440x280 promo tile and a 1400x560 marquee concept. Generate what can be generated (SVG/Canvas to PNG) and describe the rest.
3. Write the listing: name, 132-character summary, long description, category, 3 short feature bullets, and a "single purpose" statement (it must be: "Plays celebration or defeat animations and sounds for LeetCode submission results").
4. Finalize the privacy policy text, and fill in the "data usage" disclosures honestly (no data collected).
5. Version bump script, `CHANGELOG.md`, and `npm run package` producing a clean zip with no source maps, tests or dev files.
6. Audit `assets/LICENSING.md` so every bundled file has a license entry. Remove anything unlicensed.
7. Provide a pre-submission checklist and common rejection reasons to avoid (misleading claims, over-broad permissions, missing privacy policy, copyrighted media).

## Acceptance
The produced zip loads in a fresh Chrome profile with no warnings, and the checklist is fully ticked.
