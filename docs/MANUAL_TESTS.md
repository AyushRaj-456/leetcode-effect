# Manual Test Checklist

Follow this checklist to verify the extension end-to-end in Google Chrome.

---

## 1. Load Unpacked Extension
- [ ] Run `npm run build` in the project root to ensure `dist/` is up-to-date.
- [ ] Open Chrome and navigate to `chrome://extensions/`.
- [ ] Toggle **Developer mode** ON (top right switch).
- [ ] Click **Load unpacked** (top left).
- [ ] Select the `dist/` folder inside the project directory.
- [ ] Verify the extension card displays:
  - Name: **LeetCode Effects**
  - Version: **0.1.0**
  - Description: Make every LeetCode verdict feel epic: anime strips, sound packs, combos and ranks.
  - Icons loaded properly with no badge or warning.
- [ ] Check for any "Errors" button on the extension card. (There should be none).

---

## 2. Options Page: Sticky "Currently using" Bar
Open options page (`chrome-extension://<id>/options.html`).
- [ ] Observe the sticky status bar at the top:
  - Mode indicates "Fixed" (or "Random" if enabled).
  - "Wins" shows active theme name with color dot matching the accent color.
  - "Losses" shows active rejected theme name with color dot.
  - "Audio" summarizes mute and master volume status.
- [ ] Scroll down through the 39+ themes: verify the status bar remains pinned to the top of the viewport.
- [ ] Change a theme or volume: verify the status bar updates immediately.

---

## 3. Options Page: "Test It" Simulation Panel
In the **Test it** section:
- [ ] Select **Difficulty: Hard**, **Verdict: Accepted**, **Streak: 5**, check **Include XP, combo, and achievement banners**.
- [ ] Click **Play Submission Animation**:
  - Screen impact flash triggers on Hard.
  - Slow-motion hold / heavy impact on text.
  - Full-screen diagonal strip with artwork, speed lines, and sound.
  - Banners appear at bottom: `+65 XP`, `UNSTOPPABLE x5`, `ACHIEVEMENT: BOSS SLAYER`.
- [ ] **Milestone Celebration Strips**:
  - Select **Milestone Preview -> Rank Up: Chunin (Gold Strip)** and click Play:
    - Verify strip transforms into the shimmering metallic gold variant.
    - Main text displays `RANK UP: CHUNIN` with gold borders and amber text shadow.
    - Banner displays `RANK UP: CHUNIN`.
  - Select **Milestone Preview -> Level Up: Level 10 (Gold Strip)** and click Play:
    - Verify gold variant displaying `LEVEL UP!` and `LEVEL 10 REACHED`.
  - Select **Milestone Preview -> Achievement: BOSS SLAYER** and click Play:
    - Verify purple-gold champion strip displaying `BOSS SLAYER` and `ACHIEVEMENT UNLOCKED`.
- [ ] **Combo Escalation Tiers**:
  - Set **Streak: 2**: observe subtle cyan accents and clean speed lines (`.combo-subtle`).
  - Set **Streak: 5**: observe fiery orange-red accents and dense fire speed lines (`.combo-fire`).
  - Set **Streak: 10**: observe electric cyan lightning rays and high-intensity strobe (`.combo-lightning`).
  - Set **Streak: 20**: observe cosmic gold accent, prismatic rainbow borders, and ultra-dense rays (`.combo-legendary`).
- [ ] Change **Verdict** to **Time Limit Exceeded** and click Play:
  - Verify clock-tick pulse effect and defeat audio.
  - Streak lost banner appears if streak > 0; or encouraging mercy line appears if streak is 0.
- [ ] Change **Verdict** to **Compile Error** and click Play:
  - Verify glitch jitter text animation.

---

## 4. Options Page: Search, Tag Filters & Random Mode
- [ ] **Search**: Type `cyber` into the search box:
  - Verify only cyberpunk themes (e.g. *Cyber Neon*, *Synthwave 80s*, *Neon Tokyo*) appear in the gallery.
  - Click the `✕` clear button: verify search resets and all themes re-appear.
- [ ] **Tag Chips**: Click `Anime (3)`, `Arcade (3)`, `Sports (3)`, etc.
  - Verify gallery filters immediately with no layout jump.
  - Active chip shows high-contrast cobalt background and `aria-pressed="true"`.
- [ ] **Random Card**:
  - Click **Use Random Mode** on the Random card:
  - Verify sticky bar updates to `Random Mode (Shuffle)`.
  - Button state updates to `Active: Random Mode`.

---

## 5. Options Page: Live Miniature Strip Previews
- [ ] Observe each theme card in the gallery:
  - Top section displays a live miniature preview with actual theme background (gradient or solid), accent borders, speed lines (if enabled), halftone texture, and SVG artwork.
  - Main text and sub text are styled with the theme's selected font (`impact`, `brush`, `serif`, `mono`, `clean`).
- [ ] Click the mini toggle `Loss` on any card:
  - Verify the miniature strip flips to the rejected strip look (darker palette, failure text).
  - Click `Win` to flip back to accepted.

---

## 6. Options Page: Per-Verdict Overrides
In the **Per-Verdict Overrides** section:
- [ ] For **Time Limit Exceeded**, select a distinct theme (e.g. *Synthwave 80s*) and sound (e.g. *Clock/Glitch*).
- [ ] Click **Preview** next to Time Limit Exceeded:
  - Verify it plays the custom mapped theme and sound instead of the default rejected theme.
- [ ] Reset to **Default**: verify it reverts cleanly to the main rejected theme.

---

## 7. Options Page: Custom Strip Studio
In the **Custom Strip Studio** section:
- [ ] **Live Editing**:
  - Enter Theme Name: `Neon Dragon`.
  - In Background, select **Gradient**, adjust the angle slider to `120°`, and change color stops.
  - Type custom Main Text (e.g. `DRAGON SOUL!`) and click `{runtimePercentile}` quick-token button to insert into Subtitle.
  - Select Font: **Brush (Japanese Calligraphy)**.
  - Toggle **Speed lines** and adjust **Accent color**.
  - Verify the **Live Strip Preview** on the left updates in real-time with zero lag.
- [ ] **Artwork Upload & Cut-out Preview**:
  - Drag and drop an image (PNG/JPG/WebP/SVG <= 2 MB) into the dropzone.
  - Verify the artwork appears cut-out on the preview strip and thumbnail appears in the artwork card.
  - Verify large images > 1024 px are automatically scaled down client-side.
- [ ] **Tab Switching & Sides**:
  - Switch to **Rejected (Loss)** tab: configure a dark slate background and failure text (e.g. `SOUL SHATTERED`).
  - Switch back to **Accepted (Win)** tab: confirm accepted settings remain preserved.
- [ ] **Undo / Redo / Reset to Preset**:
  - Click **Undo** (`↶ Undo`): confirm the previous edit state is restored and button state updates.
  - Click **Redo** (`↷ Redo`): confirm changes re-apply.
  - Click **Reset to Preset**: verify current side resets to the preset template.
- [ ] **Play Live Preview**:
  - Click **Play Full Animation**: verify full-screen animation plays with the active draft configuration.
- [ ] **Save, Persistence & Gallery Integration**:
  - Click **Save Theme**: confirm message `Theme "Neon Dragon" saved successfully!`.
  - Scroll up to the **Theme Library** gallery:
    - Confirm `Neon Dragon` appears in the gallery with a `Custom` tag.
    - Confirm the card has an **Edit in Studio** button.
    - Click **Use for wins**: confirm sticky bar updates to show `Neon Dragon`.
  - Reload options page: confirm `Neon Dragon` persists in custom themes and gallery.
- [ ] **Duplicate & Delete**:
  - In Studio, click **Duplicate**: confirm `Neon Dragon (Copy)` is created and saved.
  - Click **Delete**: confirm confirmation dialog, verify theme is deleted and orphaned IndexedDB assets are cleaned up.

---

## 8. Custom Sounds Upload, Recording & Trim Tool
In the **Custom Strip Studio** -> **Sound Effects & Pool** section:
- [ ] **Custom Audio Upload & Format/Size Validation**:
  - Drag and drop an audio file (MP3, WAV, OGG, or M4A <= 5 MB) into the audio dropzone (or click to browse).
  - Verify sound appears in the **Custom Audio Library** list with name, duration (e.g. `2.4s`), and peak loudness badge.
  - Try uploading a file > 5 MB: verify clear error message `File "<name>" exceeds the 5 MB limit. Maximum allowed size is 5 MB.`
  - Try uploading a non-audio file (e.g. `.txt`): verify error `Unsupported audio format for "<name>". Please upload an MP3, WAV, OGG, or M4A file.`
- [ ] **Voice Recording ("Record your own")**:
  - Click **Record Sound (Max 6s)**: verify browser requests microphone permission only on click.
  - While recording, observe the live pulsating red indicator and timer (`Recording: X.Xs / 6.0s`).
  - Click **Stop Recording** (or wait until 6.0s limit): verify recording stops immediately, microphone stream tracks release, and recording is decoded and added to the library.
- [ ] **Custom Audio Library Management: Rename & Delete**:
  - Click **Rename** on a custom sound: rename to `Custom Victory Fanfare`, verify update in library and theme pool items.
  - Click **Delete**: confirm deletion warning, verify sound asset is deleted from IndexedDB and all references in `customThemes` and active draft are cleaned up.
- [ ] **Trim & Tune Tool (Waveform Preview, Sliders, Auto-Normalize)**:
  - Click **Trim & Tune** on any custom sound:
    - Verify modal dialog opens with waveform visualization rendered on `<canvas>`.
    - Adjust **Start Position** slider (e.g. `0.20s`) and **End Position** slider (e.g. `2.00s`): observe start marker (green) and end marker (red) update on canvas.
    - If sound has high peak amplitude (>= 92%), verify `Note: Peak XX% (Loud)` warning badge.
    - Click **Auto-Normalize**: verify volume slider automatically adjusts to normalized gain (e.g. `85%`) to prevent ear distortion.
    - Click **Preview Trimmed**: verify playback starts at the trimmed start point and cuts off cleanly at the end point.
    - Click **Apply to Theme Pool**: verify trimmed object `{ src, start, end, volume }` is applied to the active side's sound pool.
- [ ] **Multi-Sound Pool Management & Random Selection**:
  - In **Active Sound Pool**, add a mix of sounds:
    - 1 Built-in sound (e.g. `Fanfare`)
    - 1 Voice Line (`tts:You crushed it!`)
    - 1 Custom Upload (with trim)
  - Verify each item shows its type badge (`BUILTIN`, `TTS`, `CUSTOM`), name, and playback preview button.
  - Reorder sounds using `▲` / `▼` buttons or drag-and-drop: verify list reorders and history updates.
  - Click **Test Random Pick**: verify audio plays randomly from pool without playing the same sound twice in a row.

---

## 9. Keyboard Accessibility & Contrast AA
- [ ] Press `Tab` repeatedly from the top of the options page:
  - Verify every interactive element (checkboxes, sliders, dropdowns, search input, tag chips, buttons) receives a visible cobalt focus outline (`outline: 3px solid var(--cobalt)`).
  - Verify buttons can be toggled using `Enter` and `Space`.
- [ ] Press `Esc` while an animation is playing:
  - Verify animation instantly dismisses and focus is retained.
- [ ] Test in both Light Mode and Dark Mode:
  - Verify all text, badges, and buttons pass WCAG AA contrast standards.

---

## 10. Mobile & Responsive Layout (Down to 360px)
- [ ] Open DevTools responsive device emulation mode (`Ctrl+Shift+M`).
- [ ] Set viewport width to `360px`:
  - Verify no horizontal scrollbar on body (`overflow-x: hidden`).
  - Simulator grid stacks cleanly into a single column.
  - Sticky bar wraps naturally.
  - Gallery cards collapse to 1 column.
  - All buttons and controls remain easily clickable (touch-friendly targets).

---

## 11. LeetCode Integration End-to-End
- [ ] Navigate to any problem on `https://leetcode.com/problems/` (e.g. *Two Sum*).
- [ ] Open DevTools Console: confirm zero errors.
- [ ] Submit an accepted solution: confirm live animation, sound, and XP updates.
- [ ] Submit an incorrect solution: confirm verdict-specific animation (or default rejected strip) triggers cleanly.

---

## 12. Extension Toolbar Popup (`src/popup/`)
- [ ] Click the LeetCode Effects extension icon in Chrome's toolbar to open the popup:
  - Verify popup opens instantly with no render lag.
  - Manga visual identity: ink borders, clean paper background, bold typography.
- [ ] **Rank & Progression Header**:
  - Displays current Ninja Rank (e.g. `GENIN`, `CHUNIN`, etc.).
  - Displays current Level badge (e.g. `Lv 1`).
  - Progress bar shows current XP progress towards the next level with smooth width.
  - XP text displays formatted XP counts: `X / Y XP to Level Z`.
- [ ] **Empty State Handling**:
  - If 0 problems solved: welcome notice appears ("Welcome! Solve your first problem to start your streak and unlock ranks.").
  - If 1+ problems solved: welcome notice is hidden.
- [ ] **Stats Metric Cards**:
  - Displays **Streak** (current win streak).
  - Displays **Best** (all-time peak streak).
  - Displays **Solved** (total unique solved count).
- [ ] **Quick Controls**:
  - **Mute Sounds**: Toggle the checkbox; verify sounds mute/unmute and setting persists in options page.
  - **Wins Theme Selector**: Select an unlocked theme from dropdown; verify active accepted theme updates.
  - **Losses Theme Selector**: Select an unlocked theme from dropdown; verify active rejected theme updates.
  - Note: Locked themes with prerequisite achievements do NOT appear in the dropdowns.
- [ ] **Actions**:
  - Click **Preview Animation**: runs a live test animation of the selected accepted theme with sound right inside the popup.
  - Click **Open Customization**: opens the full customization page in a browser tab.
- [ ] **Live Storage Sync**:
  - Keep popup open while changing settings in the options page or submitting on LeetCode:
  - Verify popup values (streak, level, XP, mute, themes) refresh immediately without reopening.

---

## 13. Stats & Progression Section on Options Page
In the **Stats & Progression** section (`#progress`):
- [ ] **Empty State**:
  - On a fresh install or reset state (0 solved): banner displays `"No solves yet! Complete your first problem on LeetCode..."`.
  - On a populated state: empty state banner is hidden.
- [ ] **Overview Metric Cards**:
  - **Total Solved**: Displays count of unique solved problems.
  - **Accept Ratio**: Displays percentage `Math.round((solved / (solved + failures)) * 100)%` (or `0%` when no submissions exist).
  - **Current Streak**: Displays active streak.
  - **Best Streak**: Displays all-time maximum streak.
  - **Total Failures**: Displays total incorrect submissions.
  - **Achievements**: Displays unlocked progress (e.g. `3 / 26`).
- [ ] **Solved by Difficulty Breakdown**:
  - Displays three bar rows: **Easy** (green `#00b8a3`), **Medium** (amber `#ffc01e`), **Hard** (red `#ff375f`).
  - Each row shows label, progress track with colored fill proportional to percentage of total solved, and text count `count (pct%)`.
- [ ] **Achievements Library (26 Achievements)**:
  - Displays a responsive card grid for all 26 achievements.
  - **Unlocked Cards**: Solid ink border, gold badge (`UNLOCKED`), icon, reward XP (`+50 XP`), and unlocked theme indicators (`Boss Fight`).
  - **Locked Cards**: Muted opacity, locked badge (`LOCKED`), icon, requirement description.
  - **Tooltips & Keyboard Accessibility**:
    - Hover over or focus any achievement card with `Tab`: a popup tooltip appears above the card explaining the exact requirement to earn it.
    - Card has visible focus outline when focused.

---

## 14. In-Page Mini HUD on LeetCode Pages
- [ ] Open Options Page -> **General** section:
  - Check **Show in-page mini HUD on problem pages (draggable)** (`#showHud`).
- [ ] Navigate to any LeetCode problem page (e.g. `https://leetcode.com/problems/two-sum/`):
  - Verify a small draggable HUD pill appears at the bottom-right corner.
  - HUD is contained in a closed Shadow DOM (`#leetcode-effects-hud-host`): LeetCode styles do not alter it, and extension styles do not leak to the host page.
  - Displays current streak (`3`) and level badge with rank (`[Lv 4] Chunin`).
- [ ] **Draggability**:
  - Click and drag the HUD pill across the screen:
    - Cursor changes to `grabbing`.
    - Moves smoothly following pointer.
    - Clamped strictly within viewport edges (never flies off-screen).
  - Release pointer:
    - New position `{ x, y }` is saved to storage.
    - Reload the page: verify the HUD restores to the user's custom position.
- [ ] **Verdict Update**:
  - Submit an answer: upon verdict, HUD updates streak and level numbers immediately.
- [ ] **Instant Toggle Sync**:
  - In options page, uncheck "Show in-page mini HUD":
  - Switch to LeetCode tab: verify HUD disappears instantly without requiring a page reload.
  - Re-check in options: verify HUD reappears immediately.

---

## 15. Victory Share Card (1200x630 PNG, Clipboard, Privacy Mode)
- [ ] **Post-Accepted Toast on LeetCode**:
  - Solve any problem on LeetCode with an Accepted verdict.
  - Verify that shortly after the victory strip animation, a floating toast appears at the bottom-left (`Solved! [Share Win] [✕]`).
  - Toast is isolated inside closed Shadow DOM and does not block interaction with LeetCode.
  - If untouched for 8 seconds, toast automatically dismisses.
  - Click **✕**: toast dismisses immediately.
- [ ] **Opening Share Modal**:
  - Click **Share Win** on the toast (or **Share Last Win** in the toolbar popup):
  - A modal dialog opens displaying a live scaled preview of the 1200x630 share card.
- [ ] **Card Visual Composition**:
  - **Header**: Shows `LEETCODE EFFECTS · VICTORY CARD`, Problem Title in bold clean typography, and Difficulty pill (green Easy, amber Medium, or red Hard).
  - **Theme Strip**: Features the active theme's diagonal strip look (gradient or solid background, accent stripes, speed lines, halftone dots, and main victory shout e.g. `完了!` or `ACCEPTED`).
  - **Stats Row**: 4 sleek boxes tracking Runtime (`2 ms`), Memory (`Beats 84.1%`), Streak (`5`), and Level/Rank (`Lv 4 Chunin`).
  - **Privacy Guarantee**: Verified that no user IDs, code, or personal data appear on the card.
- [ ] **Privacy Mode Toggle**:
  - Check **Hide problem name (Privacy Mode)** inside the share modal or in Settings:
  - Verify card preview immediately updates: problem title replaces with `"LeetCode Problem"`.
  - Uncheck: problem title reappears.
- [ ] **Clipboard Copy & Graceful Fallback**:
  - Click **Copy Image**:
  - If clipboard API is permitted in the browser: status banner displays `Copied image to clipboard!`.
  - Open an image editor (or paste into Slack, Discord, Twitter/X, or GitHub): confirm the full 1200x630 PNG pastes cleanly.
  - If clipboard write fails: graceful fallback downloads the PNG automatically and shows `Saved PNG to downloads (clipboard unavailable)`.
- [ ] **Direct Download**:
  - Click **Download PNG**:
  - File `leetcode-<slug>-win.png` downloads to the user's Downloads folder.
  - Verify downloaded image is exactly 1200x630 pixels.
- [ ] **Keyboard & Dismiss**:
  - Press `Esc` or click `✕ Close` or click outside the modal: dialog closes cleanly.

---

## 16. Theme Import and Export (Community Sharing)
- [ ] **Export Custom Theme (.lcfx.json)**:
  - In Options Page -> **Custom Strip Studio**: create or select a custom theme.
  - Click **Export** in the studio header:
    - Export dialog opens with option `Include custom media (embed artwork & audio as base64 data URLs)`.
    - Check the box and click **Download File**:
    - File `<id>.lcfx.json` downloads to your computer.
    - Inspect JSON: verify valid schema 1, embedded images as `data:image/` and audio as `data:audio/`.
  - Uncheck `Include custom media` and export:
    - Verify file only contains built-in sounds/TTS and no custom media payload.
- [ ] **Export Theme Pack (.lcfx-pack.json)**:
  - Ensure 2 or more custom themes exist in your library.
  - Click **Export Pack**:
    - File `leetcode-effects-pack.lcfx-pack.json` downloads.
    - Inspect JSON: contains `type: "theme-pack"` with list of all custom themes.
- [ ] **Import Single Theme (File Picker & Drag-and-Drop)**:
  - Drag and drop a `.lcfx.json` file onto the options page:
    - Full-screen blue dashed dropzone overlay appears (`Drop Theme File to Import`).
    - Release file: Import Preview Dialog opens.
  - Test via button: Click **Import**, select file from disk:
    - Import Preview Dialog displays theme name, ID, author, tags, and media counts.
    - Displays live miniature strip previews for both **Wins** and **Losses**.
    - Click **Play Win** and **Play Loss**: plays sound and animation preview.
- [ ] **Collision Handling**:
  - Import a theme with an ID that already exists in your library:
    - Warning banner appears: `Note: ID Collision: Theme ID '...' already exists in your library.`
    - Select **Replace existing theme** and click **Install Theme**: replaces existing theme.
    - Re-import the same file and select **Keep both (save as copy)**: creates `<id>-copy` with `(Imported)` name suffix.
- [ ] **Import Theme Pack**:
  - Drag and drop or choose a `.lcfx-pack.json` file:
    - Import dialog displays pack title and list of themes included.
    - Click **Install Theme**: all themes are safely imported into your custom library.
- [ ] **Malicious Input Defense**:
  - Try importing a file containing `<script>alert(1)</script>` in text:
    - Import dialog rejects the file with clear validation error (`must not contain HTML markup or tags`).
  - Try importing a file with `http://evil.com/pic.png`:
    - File is rejected (`contains disallowed URL scheme`).
  - Try importing a file with `__proto__` pollution:
    - Prototype keys are dropped completely; `Object.prototype` remains unpolluted.

---

## 17. Progress Backup and Safety
- [ ] **Export Progress with Checksum**:
  - Under **Stats & Progression**, click **Export progress**:
  - File `leetcode-effects-progress-YYYY-MM-DD.json` downloads.
  - Open file: verify it contains `version: 1`, `schemaVersion: 2`, `exportedAt`, `state`, and SHA-256 `checksum`.
- [ ] **Corrupted / Tampered File Rejection**:
  - Edit the exported JSON file in a text editor: change `xp` to `999999` or delete a closing bracket.
  - Click **Import progress** and select the altered file:
  - Status immediately displays clear error: `Import rejected: Corrupted file: checksum mismatch...` or `invalid JSON format`.
  - Check stats: verify your existing XP, streak, and solves are **completely untouched**.
- [ ] **Typed Confirmation Reset Modal**:
  - Click **Reset progress**:
  - Modal dialog **Reset All Progress** opens with warning message.
  - Click **Permanently Reset Progress** without typing: warning message prompts `Please type "RESET" in all caps to confirm.`
  - Type `reset` (lowercase): still rejected.
  - Type `RESET` and click confirm:
    - Dialog closes, progress resets to Level 1.
    - Undo banner appears: `Previous progress backup available (reset). Valid for 10 minutes.`
- [ ] **10-Minute Undo**:
  - Click **↶ Undo Last Action** on the banner:
  - Previous progress is completely restored!
  - Banner disappears.
- [ ] **Compact Cloud Mirror (chrome.storage.sync)**:
  - In **General Settings**, toggle **Sync progress across Chrome browsers (compact cloud mirror)** ON.
  - Solve a problem or simulate milestone: compact payload (`< 8 KB`) mirrors to `chrome.storage.sync`.
  - If another browser has higher XP, "keep higher XP" conflict resolution upgrades local progress without losing solves.

---

## 18. Accessibility and Photosensitivity
- [ ] **First-Run Notice**:
  - Open Options page for the first time (or with fresh settings):
  - An amber alert banner displays at the top: `Note: Visual Effects & Photosensitivity Notice`.
  - Click **Enable Safe Mode**: Safe mode checkbox is automatically checked and saved, and banner dismisses.
  - Re-open options: notice does not reappear.
- [ ] **Safe Mode Verification**:
  - In **Test it** panel: select Hard difficulty and click **Play Submission Animation**.
  - With **Safe Mode** enabled:
    - Screen does **not** shake.
    - No flash or strobe occurs (the harsh white flash is completely removed).
    - Speed lines are removed.
    - Text and strip smoothly fade in with gentle opacity.
    - Duration is cut in half (~50%).
- [ ] **prefers-reduced-motion OS Integration**:
  - In OS settings (or Chrome DevTools Rendering tab -> Emulate CSS media feature `prefers-reduced-motion: reduce`):
  - Without checking Safe Mode in settings, play a test animation:
  - Observe that reduced motion activates automatically with no screen shake, no flashes, and stationary fade.
- [ ] **Keyboard & Code Editor Non-Interference**:
  - On a LeetCode problem page, focus the code editor and submit.
  - While the animation plays:
    - Press letters, numbers, or Enter: verify typing is **not** swallowed or broken.
    - Press **Escape**: animation and audio dismiss instantly.
    - Verify cursor and focus remain actively inside the code editor.
- [ ] **Screen Reader Live Announcement**:
  - Turn on ChromeVox, VoiceOver, or NVDA (or inspect the live region element in DOM):
  - On verdict animation, the screen reader announces: e.g. `"Accepted. Beats 98.7 percent. Combo times 3."` or `"Time Limit Exceeded. Streak of 4 broken."`.
- [ ] **Theme Contrast Verification**:
  - Run `npm run themes:contrast` in terminal:
  - Confirm all 60 presets pass WCAG AA contrast (>= 3.0:1) across all background stops.

---

## 19. Final Pre-Release Checklist

Before creating a production release package for the Chrome Web Store, execute this final verification checklist across multiple problem types and browser environments.

### 19.1 Real-Site Verification on LeetCode.com (3 Problem Types)

*Perform manual checks on the live leetcode.com site using your developer account.*

- [ ] **Problem Type 1: Classic Algorithm Problem** (e.g., Problem 1 *Two Sum* or Problem 20 *Valid Parentheses*)
  - [ ] Navigate to `https://leetcode.com/problems/two-sum/`.
  - [ ] Submit a working solution.
  - [ ] **Verify**:
    - Network hook intercepts `/submissions/detail/<id>/check/`.
    - Content script queries difficulty via GraphQL (or falls back to DOM badge) -> identifies `Easy`.
    - Accepted anime strip plays with correct theme, runtime percentile (e.g., "Beats 98.2%"), and streak counter.
    - Sound and speech line play smoothly without audio clipping.
    - Share toast appears in the bottom right corner with download and copy buttons.
    - Code editor focus is preserved; typing and cursor navigation are never swallowed.
  - [ ] Submit a deliberate failing solution (e.g., Wrong Answer):
    - Defeat strip plays immediately.
    - Streak is reset to 0 in accordance with the single streak rule.
    - Best streak remains preserved in popup and options.

- [ ] **Problem Type 2: Interactive / API-Driven Problem** (e.g., Problem 278 *First Bad Version* or Problem 843 *Guess the Word*)
  - [ ] Navigate to `https://leetcode.com/problems/first-bad-version/`.
  - [ ] Click **Run Code**:
    - **Verify**: The "Run" button produces **no** animation overlay or audio effect (`isRunCode` filter active).
  - [ ] Click **Submit**:
    - **Verify**: Interactive test harness output does not corrupt verdict extraction. Overlay renders cleanly with problem title "First Bad Version".

- [ ] **Problem Type 3: Database / SQL / Concurrency Problem** (e.g., Problem 175 *Combine Two Tables* or Problem 1114 *Print in Order*)
  - [ ] Navigate to `https://leetcode.com/problems/combine-two-tables/`.
  - [ ] Submit a working SQL solution.
  - [ ] **Verify**:
    - SQL submissions lack algorithmic runtime percentiles; verify template fallback renders gracefully (e.g. `ACCEPTED · Easy` or `ACCEPTED` without broken `{runtimePercentile}` tags).
    - Database schema tables and LeetCode layout remain completely unaffected.

---

### 19.2 Cross-Browser Verification (2 Browsers)

Verify functionality across at least two distinct Chromium-based browsers:

- [ ] **Browser 1: Google Chrome (Version 111+)**
  - [ ] Load unpacked extension from `dist/`.
  - [ ] Verify Background Service Worker stays idle until needed, waking cleanly on storage changes or alarms.
  - [ ] Test Options page: verify CSS styling, responsive layout down to 360px wide, and IndexedDB audio storage.
  - [ ] Test Share Card: click **Copy image to clipboard**; verify clipboard permissions dialog accepts and image pastes cleanly into Discord/Slack/image viewer.
  - [ ] Test In-Page HUD: enable HUD in settings; verify draggable floating widget renders cleanly inside Shadow DOM without CSS leakage.

- [ ] **Browser 2: Microsoft Edge or Brave Browser**
  - [ ] Open `edge://extensions/` or `brave://extensions/` and enable Developer mode.
  - [ ] Load unpacked extension from `dist/`.
  - [ ] Navigate to LeetCode problem page: verify content script and `MAIN` world hook inject properly without CSP or permission warnings.
  - [ ] Test Options page, sound preview, and custom studio strip editor.
  - [ ] Verify keyboard shortcuts: pressing `Escape` dismisses the animation overlay immediately.

---

### 19.3 Release Quality Gates (Automated & Manual)

- [ ] **Zero Console Errors**: Open Chrome DevTools Console on LeetCode: verify no uncaught exceptions, no CSP violations, and no CORS errors.
- [ ] **Linter**: `npm run lint` passes with 0 errors and 0 warnings.
- [ ] **Preset Verification**: `npm run themes:check` confirms all 60 presets match schemas and IDs.
- [ ] **Color Contrast**: `npm run themes:contrast` confirms all 60 presets pass WCAG AA standards.
- [ ] **Unit Tests & Coverage**: `npm test` passes all unit tests (129+ tests).
- [ ] **Production Zip Package**: Run `npm run package` and verify output:
  - Generates `dist/leetcode-effects-v0.1.0.zip`.
  - Zip contains only production extension files (`manifest.json`, `dist/`, `themes/`, `voices/`, `assets/`, `icons/`).
  - No `tests/`, `node_modules/`, `.git/`, or documentation files are packaged into the zip.

---

## 20. Cinematic Scene Themes, Ambient Audio & Studio Verification

Manual testing scenarios for the 21 new browser-rendered cinematic scene themes, neon-city presets, dynamic WebAudio ambience, ducking, and Studio extensions.

### 20.1 Flagship Scenes: Rocket Launch & Thunderstorm

- [ ] **Rocket Launch (`rocket-launch`)**:
  - [ ] Open Options page or trigger test on LeetCode with the `rocket-launch` theme active.
  - [ ] **Accepted (Launch)**:
    - Verify launch pad silhouette renders at the lower section behind the strip.
    - Upward-surging fire/exhaust particle plume with randomized sparks starts at ignition.
    - WebAudio engine plays procedural ignition whoosh, followed by continuous low-frequency rocket rumble through the master limiter.
    - Confirm screen shake stays within energetic bounds without jarring page artifacts.
  - [ ] **Rejected (Pad Abort)**:
    - Verify red warning floodlight sweep renders across the gantry.
    - Procedural industrial warning klaxon plays with steam vent release hiss.
- [ ] **Thunderstorm (`thunderstorm`)**:
  - [ ] **Accepted (Electric Surge)**:
    - Procedural wind and rain patter begin immediately.
    - Forked branching lightning bolt flashes across the background canvas.
    - Verify delayed thunder roll (rumbling low-frequency synthesis) follows ~200-400ms after the visual flash, simulating real-world physics.
    - Flash rate strictly obeys flash budget ($\le 3$ flashes/second).
  - [ ] **Rejected (Downpour Gale)**:
    - Torrential diagonal rain sheets blow across the viewport with deep rolling thunder.

### 20.2 Weather, Nature, Space, and Scenery Scenes

- [ ] **Weather & Nature Scenes**:
  - [ ] Test `tornado-vortex`: swirling funnel particle system with inward radial acceleration and roaring wind noise.
  - [ ] Test `volcanic-eruption`: rising magma ember particles with low subterranean rumble.
  - [ ] Test `earthquake-fault`: vertical ground fissure with rumbling ground-shake synthesis.
  - [ ] Test `tsunami-wave`: towering water surge wave silhouette with rushing surf audio.
  - [ ] Test `sandstorm-dunes`: horizontal desert dust drift with dry wind bed.
  - [ ] Test `winter-blizzard-scene`: dense swirling snow drift with whistling gale audio.
- [ ] **Space & Atmosphere Scenes**:
  - [ ] Test `aurora-borealis`: undulating multi-phase green/violet light curtains with ethereal space drone.
  - [ ] Test `orbital-sunrise`: planet horizon curve with radiant solar flare bloom and rising harmonic shimmer.
  - [ ] Test `lunar-landing`: cratered lunar horizon, drifting dust motes, quiet vacuum air hiss.
  - [ ] Test `meteor-shower`: diagonal high-velocity shooting stars with cosmic shimmer.
  - [ ] Test `hyperspace-jump`: radial star-warp streaks accelerating from screen center with hyperspace warp sweep.
  - [ ] Test `deep-sea-trench`: rising bioluminescent bubbles with deep sonar ping and underwater pressure hum.
  - [ ] Test `ocean-sunset-scene` and `mountain-sunrise`: layered silhouettes with warm atmospheric ambient drift.

### 20.3 Neon-City Theme Set & Legal Guardrails Verification

- [ ] **Themes to Verify**:
  - `neon-coast-sunset`, `palm-street-night`, `getaway-drive`, `beachfront-cruise`, `skyline-searchlights`.
- [ ] **Visuals**:
  - Verify synthwave grid perspective, palm silhouettes, glowing skyscrapers, and rotating searchlight beams.
- [ ] **Audio**:
  - Verify rich procedural synthwave chords, analog arpeggios, and city night ambiences play cleanly.
- [ ] **Strict Original Content & Text Check**:
  - Confirm all defeat and victory banners contain original creative phrasing (e.g. `ACCEPTED · SMOOTH CRUISE`, `REJECTED · OFF COURSE`, `PULLED OVER`).
  - Confirm complete absence of trademarked video game titles, publisher names, weapons, or protected catchphrases ("Wasted", "Busted", "You Died", "Mission Passed").

### 20.4 Ambient Ducking & Speech Clarity

- [ ] **Ducking Verification**:
  - Enable both a scene theme (e.g., `thunderstorm` or `rocket-launch`) and a voice persona (e.g., `sultry-sophia` or `sensei-kenji`).
  - Trigger an Accepted submission.
  - **Observe**: As soon as speech synthesis or audio clip starts, ambient background audio smoothly ducks down by ~10 dB (within 80ms).
  - Verify voice line is crisp, clear, and perfectly intelligible without competing against the low-end rumble or rain.
  - Once voice line completes, ambient audio smoothly returns to nominal volume (150ms ramp up).
  - Verify master `DynamicsCompressorNode` prevents any distortion or clipping when loud voice peaks coincide with sound effects.

### 20.5 Hold Phase Looping & Teardown Verification

- [ ] **Long Speech Hold (up to 20s)**:
  - Test with a long voice line or simulated delayed voice playback.
  - Observe canvas animation during hold: particles, clouds, stars, and ambiences continue to loop smoothly without popping, freezing, or abrupt restarts.
- [ ] **Skip Teardown (`Escape` or Click)**:
  - While scene is actively running with loud ambience and speech, press `Escape` or click the "Skip" button.
  - **Verify**:
    - Overlay element is removed from DOM immediately.
    - All audio nodes (oscillators, noise buffers, ducking ramps) stop within 50ms without lingering hum or clicks.
    - Canvas `requestAnimationFrame` loop terminates cleanly (no memory or CPU leaks).

### 20.6 Safe Mode & Reduced Motion Safety

- [ ] **Safe Mode Enabled**:
  - Turn on **Safe Mode** in Options page.
  - Trigger `thunderstorm` and `volcanic-eruption`:
    - Confirm screen shake is completely disabled (0px displacement).
    - Lightning and magma flashes are suppressed to 0 flashes.
    - Scene transitions use smooth, gentle opacity fades.
- [ ] **OS Reduced Motion (`prefers-reduced-motion: reduce`)**:
  - Enable reduced motion in Windows/macOS settings.
  - Confirm flash budget helper reports 0 allowed flashes.
  - Confirm scene particle counts and motion speeds are throttled to static/gentle presentation.

### 20.7 Custom Studio Scene Configuration

- [ ] **Studio Scene Accordion**:
  - Open Options page -> Custom Studio.
  - Verify the "Background scene" accordion is collapsed by default.
  - Click to expand: verify dropdown with all 21 scene engines + "None".
  - Select "rocket-launch": verify mini live preview updates with rocket launch pad background.
  - Change to "aurora-borealis": preview updates immediately.
- [ ] **Export & Import**:
  - Export custom theme JSON: verify `schema: 1.1` and `scene: { "engine": "aurora-borealis" }` are present in exported file.
  - Import custom theme JSON: verify scene engine is correctly parsed, validated, and displayed.

