# UI Audit: LeetCode Effects Options Page & Popup

This document audits every control, section, label, and setting in the options page and toolbar popup of the "LeetCode Effects" extension. Every item has a concrete decision and rationale based on the core design principles:
- **Clean, self-explanatory, zero-jargon.**
- **Progressive disclosure:** Level 1 (always visible essentials), Level 2 (unified Advanced area), Level 3 (Create your own studio).
- **Preservation:** No theme, voice persona, voice line, sound effect, or Studio capability is deleted. Merges and moves preserve all underlying capabilities.

---

## Decision Legend
- **KEEP VISIBLE**: Remains directly accessible in Level 1 (top bar, first screen, or section overview).
- **MOVE TO ADVANCED**: Retained in full functionality under the unified, closed "Advanced" section (Level 2).
- **MERGE INTO `<control>`**: Combined with related controls into a single cohesive, high-level control.
- **RENAME**: Kept visible or in place, but rewritten into plain, non-jargon language.
- **REMOVE**: Removed from visible UI because it is redundant, duplicate, or has no visible effect. (All underlying settings remain backward-compatible).

---

## 1. Options Page: Top Navigation & Status Bar

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| Nav Link `General` | `.settings-nav` | Scrolls to `#general` section | MERGE INTO `Settings` | General is consolidated into the Level 1 Settings section at the end of the page. |
| Nav Link `Themes` | `.settings-nav` | Scrolls to `#themes` section | KEEP VISIBLE | Essential Level 1 section. Retained in top nav. |
| Nav Link `Voices` | `.settings-nav` | Scrolls to `#voices` section | KEEP VISIBLE | Essential Level 1 section. Retained in top nav. |
| Nav Link `Sounds` | `.settings-nav` | Scrolls to `#sounds` section | KEEP VISIBLE | Essential Level 1 section. Retained in top nav. |
| Nav Link `Custom Art & Voice` | `.settings-nav` | Scrolls to `#studio` section | RENAME $\rightarrow$ `Create your own` | Plain, friendly language. Retains yellow text styling with WCAG AA contrast. |
| Nav Link `Verdict overrides` | `.settings-nav` | Scrolls to `#verdictOverrides` | REMOVE from nav (MOVE TO ADVANCED) | Rarely needed by new users. Belongs under Advanced "Per-result choices". |
| Nav Link `Test it` | `.settings-nav` | Scrolls to `#simulator` | REMOVE from nav (MOVE TO ADVANCED) | Simulator tools move under Advanced "Preview tools"; instant preview is in top bar. |
| Top Bar Master Switch | New top bar (right) | Global toggle for submission effects | KEEP VISIBLE | Immediate control over the extension's primary function ("Effects on"). |
| Top Bar Preview Button | New top bar (right) | Triggers instant test animation | KEEP VISIBLE | Dropdown/popup menu with two direct buttons: "Play a win" and "Play a loss". |
| Sticky Status Bar (`#stickyBar`) | Below nav bar | Displays mode, win/loss theme dot/names, audio status | MERGE INTO Top Bar & First Screen | Replaced by clean "Currently using" card on the first screen and compact top bar. |
| First-run Photosensitivity Notice (`#firstRunNotice`) | Top of main | Banner warning about flashes and motion | MERGE INTO "How it works" Row | Photosensitivity is covered by the prominent "Calmer animations" toggle; first-run banner becomes 3-step onboarding. |

---

## 2. Options Page: First Screen & Onboarding

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| "How it works" Onboarding Row | First screen (top of `main`) | 3-step introductory guide ("1. Pick a theme · 2. Pick a voice and a sound · 3. Submit on LeetCode and enjoy") | KEEP VISIBLE | Immediately explains the product in under 5 seconds to brand-new users. Has a "Got it" button saved to local storage. |
| "Got it" Dismiss Button | "How it works" row | Dismisses the onboarding row permanently | KEEP VISIBLE | Only UI state allowed to persist across reloads (`hasSeenHowItWorks`). |
| "Currently using" Summary Card | First screen | Plain-language summary: "Theme: Anime Studio · Voice: Deep Commander · Sound: Victory Rise" | KEEP VISIBLE | Directly answers what is currently active without opening galleries. Includes instant Play button. |
| Immediate Preview Invitation | First screen | "Want to see it now? Press Preview." | KEEP VISIBLE | Welcomes new users to audition effects immediately. |

---

## 3. Options Page: Themes Section (`#themes`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| Section Title & Description | `#themes` | Heading & intro text | RENAME | "Choose how your submissions look on screen." Plain English, no jargon. |
| Selected Theme Card Preview | `#themes` overview | Miniature canvas preview of active theme | KEEP VISIBLE | Level 1 progressive disclosure: see active choice while gallery is closed. |
| "Browse all N" Button | `#themes` overview | Toggles full gallery open/closed | KEEP VISIBLE | Replaces generic "Show" button with descriptive action. Closed by default. |
| Summary Line (`#themesSummary`) | `#themes` disclosure bar | Displays count and selections | KEEP VISIBLE | Kept updated live next to "Browse all". |
| Theme Search (`#themeSearch`) | `#themesGalleryContent` | Filters themes by name, description, tags | KEEP VISIBLE | Accessible once gallery is opened. |
| Theme Tag Chips (`#themeTags`) | `#themesGalleryContent` | Filters themes by category tag | KEEP VISIBLE / RENAME | Simplified into common recognizable tags (Anime, Retro, Calm, Funny, Scary, Sci-Fi, Sports, Fantasy). |
| "Surprise me" Theme Card | Gallery card #1 | Enables random theme selection | RENAME | Renamed from "Random Mode" to "Surprise me" ("A different theme every time"). Positioned first. |
| Theme Cards: Card Click | Theme cards | Clicking selects the theme | KEEP VISIBLE | Entire card is interactive and shows clear "In use" text badge when selected. |
| Theme Cards: "Use this theme" Button | Theme cards | Selects theme for both wins and losses | MERGE INTO "Use this theme" | Replaces separate "Use for wins" and "Use for losses" with one primary button. |
| Theme Cards: Win/Loss Flip Toggle | Theme cards | Toggles miniature card preview between win and loss strips | KEEP VISIBLE | Allows inspecting both sides before picking. |
| Theme Cards: "Edit in Studio" Button | Theme cards | Clones theme into Studio editor | KEEP VISIBLE | Secondary action on card. |
| Separate Win/Loss Theme Buttons | Theme cards | Separate buttons for win vs loss | MOVE TO ADVANCED | Revealed only when "Use different themes for wins and losses" toggle is turned on in Advanced. |

---

## 4. Options Page: Voices Section (`#voices`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| Section Title & Description | `#voices` | Heading & intro text | RENAME | "Choose who speaks when a result comes in." No jargon ("personas", "TTS"). |
| Selected Voice Summary Card | `#voices` overview | Shows active voice names and Play sample button | KEEP VISIBLE | Lets user hear active voice without expanding the 35-voice gallery. |
| "Browse all N" Button | `#voices` overview | Toggles voice gallery open/closed | KEEP VISIBLE | Replaces "Show" button. Starts closed, lazy-rendered. |
| "10 new" Red Featured Badge | `#voices` overview | Filters gallery to 10 featured sultry voices | KEEP VISIBLE | Retained and preserved. |
| Checkbox `#voiceEnabled` | `#voices` | "Speak a line on every result" | KEEP VISIBLE (in Settings) | Placed with sound & animation master settings. |
| Select `#voiceMode` | `#voices` | "Which voice speaks: random / fixed" | REMOVE | Redundant: tick one voice and it always speaks; tick several and one is picked at random. Explained in one clear helper line. |
| Select `#voiceLayering` | `#voices` | Layering (both / voice-only / sfx-only) | MOVE TO ADVANCED | Rarely changed. Plain label in Advanced: "Voice and sound together". |
| Range `#voiceVolume` | `#voices` | Slider for voice volume | MOVE TO ADVANCED | Master volume handles overall volume; relative voice volume belongs in Advanced. |
| Checkbox `#voiceLocalOnly` | `#accAdvanced` | Restrict to offline local device voices | MOVE TO ADVANCED | Specialized setting for privacy/offline users. |
| Per-Verdict Persona Overrides (`#accVoiceOverrides`) | `#voices` accordion | Assign voice per win/loss | MOVE TO ADVANCED | Moved under Advanced "Per-result choices". |
| Voice Category Tester (`#accCategoryTester`) | `#voices` accordion | Audition voice across scenarios | MOVE TO ADVANCED | Moved under Advanced "Preview tools". |
| Voice Search & Filter Chips | `#voicesGalleryContent` | Search and filter personas | KEEP VISIBLE (inside gallery) | Available when gallery is expanded. |
| Voice Cards: "Use this voice" Checkbox | Voice cards | Ticks persona into selection pool | KEEP VISIBLE | Direct toggle. Ticking one = fixed; ticking multiple = random pick. |
| Voice Cards: "Play" Sample Button | Voice cards | Auditions sample voice line | KEEP VISIBLE | Direct audio feedback. |
| Voice Cards: Description & Language Tag | Voice cards | Shows persona background and BCP-47 tag | KEEP VISIBLE | Clean text display. |
| Voice Cards: "Adjust" Tuning Drawer | Voice cards | Expands pitch and rate sliders | MOVE TO ADVANCED | Link opens tuning under Advanced Voice options. |

---

## 5. Options Page: Sounds Section (`#sounds`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| Section Title & Description | `#sounds` | Heading & intro text | RENAME | "Choose the sound effect that plays with your animation." |
| Selected Sound Card Preview | `#sounds` overview | Shows active sound, category, and Play button | KEEP VISIBLE | Level 1 progressive disclosure. |
| "Browse all N" Button | `#sounds` overview | Toggles sounds gallery open/closed | KEEP VISIBLE | Replaces "Show" button. Starts closed, lazy-rendered. |
| Summary Line (`#soundsSummary`) | `#sounds` disclosure bar | Displays sound and category count | KEEP VISIBLE | E.g., "29 sounds · 8 categories". |
| Sound Cards: "Play" / "Preview" | Sound cards | Plays synthesized WebAudio sound | KEEP VISIBLE | Replaces text with clear "Play" button. |
| Sound Cards: "Use this sound" Button | Sound cards | Sets sound for active theme | KEEP VISIBLE | Direct selection. |

---

## 6. Options Page: Create Your Own (Studio) (`#studio`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| 3 Big Action Choice Cards | `#studio` top | "Make a theme", "Add my own sound", "Record my voice" | KEEP VISIBLE | Simplifies the complex Studio into 3 intuitive starting points. |
| "Start from an existing theme" | Theme editor | Pre-populates editor from preset | KEEP VISIBLE | First option in theme creator so users never start with a blank screen. |
| Theme Side Tabs (Win vs Loss) | Theme editor | Switches between accepted/rejected strips | KEEP VISIBLE | Clearly labeled "When you win" vs "When you lose". |
| Live Stage Preview | Theme editor | Interactive full-size strip preview | KEEP VISIBLE | Sits beside controls, updates live on every change. |
| Play Animation Button | Theme editor | Plays full animated preview | KEEP VISIBLE | Direct feedback. |
| Theme Editor Groups | Theme editor | Accordions for Colors, Text, Accents, Artwork, Sound pool | RENAME / REORGANIZE | Plain group labels: "Colors", "Text & font", "Visual effects", "Cut-out artwork", "Sound list". All start closed. |
| Theme Description & Tags | Theme editor | Metadata fields | MOVE TO "More details" | Optional fields tucked into a secondary group so primary focus is styling. |
| Save Theme Button | Theme editor | Saves theme to IndexedDB/local storage | KEEP VISIBLE | Displays confirmation with immediate "Use it now" button. |
| Sound Recorder & Custom Audio | Studio custom audio | Record mic (max 6s) or upload audio | KEEP VISIBLE | Accessible directly via "Add my own sound" card. |
| Voice Creator & Lines Editor | Studio voice | Create persona, set TTS pitch/rate, record lines | KEEP VISIBLE | Accessible directly via "Record my voice" card. |
| Empty States | Custom themes & sounds | Guidance when no custom items exist | KEEP VISIBLE | "You have no custom themes yet. Make your first one." |

---

## 7. Options Page: Settings & Advanced (`#general`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| "Play effects when I submit" | Level 1 Settings | Master on/off toggle | KEEP VISIBLE | Primary control, synced with top bar. |
| "Mute sounds" | Level 1 Settings | Silences audio playback | KEEP VISIBLE | Primary audio control. |
| "Sound volume" | Level 1 Settings | Master volume slider | KEEP VISIBLE | Direct slider (0% to 100%). |
| "Calmer animations" | Level 1 Settings | Combined safety & motion toggle | MERGE INTO `Calmer animations` | Merges "Reduce motion", "Safe mode", and "Screen shake" into one clear toggle. |
| Unified "Advanced" Dropdown | Bottom of Settings | Single closed dropdown for secondary options | KEEP VISIBLE | Houses all rarely used settings in 5 plain sections. |
| - *Animation length scale* | Advanced $\rightarrow$ Animation | Scales hold duration (0.6x to 1.6x) | MOVE TO ADVANCED | Fine-tuning option. |
| - *Use different themes for wins and losses* | Advanced $\rightarrow$ Themes | Enables separate win/loss buttons | MOVE TO ADVANCED | Off by default; turning on reveals dual buttons in Theme gallery. |
| - *Voice and sound together* | Advanced $\rightarrow$ Voice | SFX only / Voice only / Both | MOVE TO ADVANCED | Renamed from "Layering". |
| - *Voice volume* | Advanced $\rightarrow$ Voice | Relative speech volume | MOVE TO ADVANCED | Secondary speech slider. |
| - *Offline device voices only* | Advanced $\rightarrow$ Voice | Restricts to device voices | MOVE TO ADVANCED | Renamed from "voiceLocalOnly". |
| - *Per-voice speed and pitch* | Advanced $\rightarrow$ Voice | Fine-tune pitch/rate per persona | MOVE TO ADVANCED | Replaces scattered card drawers with organized panel. |
| - *Per-result choices* | Advanced $\rightarrow$ Per-result choices | Custom themes/sounds per verdict | MOVE TO ADVANCED | Consolidated from old `#verdictOverrides`. |
| - *Hide problem name on share cards* | Advanced $\rightarrow$ Share image | Privacy toggle | MOVE TO ADVANCED | Renamed from "hideProblemName". |
| - *Submission simulator* | Advanced $\rightarrow$ Preview tools | Difficulty and verdict tester | MOVE TO ADVANCED | Consolidated from old `#simulator`. |
| - *Voice category tester* | Advanced $\rightarrow$ Preview tools | Audition lines per scenario | MOVE TO ADVANCED | Consolidated from old `#accCategoryTester`. |
| "Reset all settings to default" | Bottom of Settings | Restores initial configuration | KEEP VISIBLE | Plain text button with confirmation dialog. |

---

## 8. Toolbar Popup (`popup.html`)

| Control / Element | Current Location | What It Does | Decision | Rationale |
|---|---|---|---|---|
| Header "LeetCode Effects" | Popup header | Product title | KEEP VISIBLE | Essential branding. |
| "Effects on" Toggle | Popup controls | Master extension on/off toggle | KEEP VISIBLE | Fast access from toolbar. |
| "Mute sounds" Toggle | Popup controls | Master mute toggle | KEEP VISIBLE | Fast access from toolbar. |
| "Currently using" Summary Line | Popup controls | Plain summary ("Theme: Anime Studio · Voice: Deep Commander") | KEEP VISIBLE | Instant state visibility without opening options. |
| "Preview" Split Button | Popup actions | "Play a win" / "Play a loss" | KEEP VISIBLE | Instant feedback directly from popup. |
| "Open customization" Button | Popup actions | Opens full options page | KEEP VISIBLE | Navigation to full customization. |
| Quick Switch Themes Dropdown | Popup controls | Dual selects for win & loss themes | REMOVE from popup | Redundant with options page; clutter for a quick toolbar popup. |
| "Customize Voice & Artwork" Button | Popup actions | Opened `options.html#studio` | REMOVE from popup | Superseded by clean "Open customization" button. |
| "Share last win" Button | Popup actions | Reopened share modal | REMOVE from popup | Submission toast on LeetCode already handles this; rarely used from popup. |

---

## 9. Items Strictly Removed (Audit Summary)

Per the strict rule: *REMOVE only if it (a) has no visible or audible effect, (b) exactly duplicates another control, or (c) is a developer or debug option.*

1. **Select `#voiceMode` ("Which voice speaks: random / fixed")**: Exactly duplicated by the natural multi-select behavior: ticking 1 voice always speaks that voice; ticking $\ge 2$ picks among them at random.
2. **Select `#themeMode` in Settings card**: Duplicated by the "Surprise me" card in the Themes gallery. Selecting "Surprise me" activates random mode directly.
3. **Separate "Screen shake", "Safe mode", and "Reduce motion" toggles**: Merged into "Calmer animations (no shaking or flashing)". Having 3 separate toggles with overlapping effects confused users.
4. **Popup Quick Switch Theme Dropdowns**: Removed from toolbar popup to eliminate clutter. Themes are cleanly selected on the options page.
5. **Popup "Share last win" & "Customize" buttons**: Consolidated into "Preview" and "Open customization".

**Zero themes, voice personas, sounds, voice lines, or Studio features were deleted.**
