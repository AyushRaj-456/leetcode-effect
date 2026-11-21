# Product Blueprint: LeetCode Effects

## 1. Product Overview

### 1.1 Executive Summary
LeetCode Effects is a browser companion extension designed to bring high-energy audiovisual celebrations and feedback to competitive programming on LeetCode. Whenever a programmer submits code, the extension replaces the quiet, clinical submission process with a dynamic celebration: a diagonal strip banner animating across the viewport, synchronized sound effects, and spoken commentary delivered by character voice personas.

The product adheres to a strict "pure effects" philosophy. It does not alter LeetCode's web layout, inject clutter into problem descriptions, or introduce artificial progress systems such as experience points, character levels, or ranks. LeetCode already tracks user progress and problem history; LeetCode Effects solely enhances the sensory climax of the submission moment.

Every built-in theme, synthesized sound effect, and voice persona is free and unlocked from the moment the extension is installed.

### 1.2 Chrome Web Store Description
```
LeetCode Effects: Make every submission feel epic.

Transform quiet code submissions into arcade-style celebrations. LeetCode Effects brings high-energy animations, synthesized sound packs, and spoken character commentary to every LeetCode verdict.

Key Highlights:
- Dynamic Animated Strips: Diagonal impact banners featuring comic-style speed lines, accent edges, particle sparks, and cut-out character artwork.
- Distinct Visual Treatments: Unique animations tailored for Accepted, Wrong Answer, Time Limit Exceeded, Compile Error, and Runtime Error.
- Character Voice Personas: 25 distinct voices (British Woman, Deep Commander, Drill Sergeant, Epic Narrator, Anime Senpai, Sports Commentator, and more) speaking context-aware lines for first-try solves, hard problems, and consecutive attempts.
- 60 Preset Themes: Instantly switch between Anime, Cyberpunk, Retro 8-bit, Boss Fight, Fantasy, Zen, and Sports themes, or use "Surprise me" mode for a fresh look on every submission.
- Built-in Synthesized Audio: 29 original sound effects spanning arcade chiptunes, cinematic impacts, orchestral stings, and comic drops, free of external audio licenses.
- Create Your Own Studio: Design custom themes, record your own voice with 12 audio effect filters, and record or upload custom sound effects.
- Share Victory Cards: Generate clean, shareable 1200x630 PNG victory graphics with runtime metrics and optional privacy masking.
- Non-Intrusive & Accessible: Instant dismissal via mouse click or Escape key, complete support for reduced motion and safe mode, WCAG AA contrast compliance, and zero tampering with LeetCode editor typing.
```

---

## 2. Product Identity and Objectives

### 2.1 Core Problem Statement
Grinding algorithm problems on LeetCode is often isolating, cognitively draining, and anticlimactic. When a user spends forty-five minutes debugging an intricate dynamic programming problem, the reward provided by the platform is a modest green text badge reading "Accepted". Conversely, encountering a hidden edge-case failure produces a blunt red "Wrong Answer" message that can quickly induce frustration and mental fatigue.

### 2.2 Product Objectives
1. **Dopamine Delivery at the Climax**: Amplify the emotional reward of solving hard problems by delivering high-impact audiovisual celebrations.
2. **Soften Failure and Combat Fatigue**: Turn disappointing outcomes (Time Limit, Wrong Answer, Compile Error) into entertaining, lighthearted feedback with stylized visual effects, humorous sounds, and comforting voice commentary.
3. **Frictionless Non-Interference**: Never interrupt the user's problem-solving flow. Code editor typing must remain completely unobstructed; animations must dismiss instantly on any user input.
4. **Zero-Bloat Architectural Discipline**: Avoid duplicate progression mechanics (no XP, levels, badges, streaks, or daily check-ins).
5. **Universal Accessibility**: Ensure users with photosensitivity, motion sensitivity, or screen readers can participate safely.

---

## 3. Target Audience

### 3.1 Primary Personas
- **The Technical Interview Candidate**: Developers preparing for software engineering interviews who solve 2 to 10 problems daily. They experience high stress and benefit from dopamine hits that keep momentum high.
- **The Competitive Programmer**: College students and contest participants on platforms like LeetCode Weekly Contests who appreciate arcade-style feedback and speedrun aesthetics.
- **The Anime and Gaming Enthusiast**: Programmers who enjoy pop-culture aesthetics, retro pixel art, anime speed lines, and character-driven voice lines.
- **The Social Learner**: Developers who participate in coding bootcamps, study groups, or developer communities on Discord, LinkedIn, and Twitter/X, and who share their milestone victories using generated achievement graphics.

---

## 4. Complete Feature Inventory

### 4.1 Visual Celebration Engine
- **Three-Phase Animation Flow**:
  - *Enter Phase (0.55s)*: The diagonal strip sweeps from off-screen bottom-left to center, accompanied by rotating speed lines, an ambient screen flash pulse, particle sparks, and subtle screen vibration.
  - *Hold Phase (1.8s base, adjustable)*: The strip locks in the center of the viewport, presenting the verdict title, problem difficulty, runtime metrics, percentile badges, and theme-specific artwork.
  - *Exit Phase (0.45s)*: The strip accelerates smoothly off-screen to the right, returning the screen to its normal state.
- **Diagonal Banner Geometry**: Tilted at a -16 degree angle across the viewport, featuring outer accent borders, high-contrast drop shadows, and halftone dot patterns.
- **Difficulty Scaling**:
  - *Easy*: Light visual treatment, clean speed lines.
  - *Medium*: Standard intensity, particle sparks, moderate drop shadows.
  - *Hard*: Maximum visual intensity, vibrant sparks, pronounced impact pulse, and bold subtitle styling.
- **Instant Dismissal**: Clicking anywhere on the screen or pressing the `Escape` key immediately dismisses the overlay and terminates audio playback. Typing in the Monaco or CodeMirror code editor is never blocked or unfocused.

### 4.2 Voice Persona System
- **25 Character Personas**: Spanning diverse genres, accents, and tones, including British Woman (default), Deep Commander, Drill Sergeant, Epic Narrator, Sports Commentator, Game Show Host, Pirate Captain, Robot AI, Senpai JP Female, French Critic, Telenovela Narrator, and Villain.
- **Context-Aware Dialogue Routing**:
  - *First-Try Victory*: Plays specialized praise when a problem is solved on the initial submission (`attempt === 1`).
  - *Hard Problem Victory*: Plays reverent or awe-inspired dialogue when conquering a Hard difficulty problem.
  - *Standard Accepted*: Delivers general celebratory lines.
  - *Verdict-Specific Failure*: Separate dialogue for Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, Compile Error, and Runtime Error.
  - *Mercy Console Mode*: Activates an encouraging, empathetic consolation line after 5 consecutive failures on the same problem.
- **Anti-Repetition Engine**: Prevents the same dialogue line from repeating back-to-back.
- **Selection Flexibility**: Users can tick a single voice to lock it permanently or tick multiple voices to have the system select randomly among their choices for each submission.
- **Layering Controls**: Users can configure audio to play both voice and sound effects simultaneously, voice lines only, or sound effects only.

### 4.3 Synthesized Audio Library
- **29 Built-in Synthesized Sounds**: Procedurally generated via the browser's WebAudio API without external network requests or audio licensing restrictions.
- **8 Sound Categories**:
  - *Victory*: Victory Rise, Victory Chime, Victory Fanfare, Power Up, Magic Sparkle, Crowd Cheer, Arena Swell, Mystic Chime.
  - *Arcade*: Coin Cascade, 8-Bit Jump, 8-Bit Game Over, Level Up, Chiptune Run.
  - *Sci-Fi*: Laser Blast, Sub Bass Drop, Digital Glitch, Cyber Glitch Burst, Synth Sweep, Terminal Data.
  - *Action*: Katana Slash, Boss K.O., Impact Strike, Speed Whoosh, Blade Ring.
  - *Dramatic*: Thunder Crash, Dramatic Sting, Heartbeat, Crypt Creak, Vinyl Spin.
  - *Zen*: Zen Temple Gong, Combo Ping, Singing Bowl.
  - *Defeat*: Defeat Down, Defeat Buzz, Access Denied Buzzer.
  - *Comedy*: Sad Trombone, Record Scratch, Airhorn Staccato.
- **Atmospheric Ambience**: Optional ambient background loops for specialized themes (e.g., Space Orbital, Rain Shower, Deep Sea).
- **Polarity Safety Guards**: Runtime safeguards prevent positive fanfare from playing on failed submissions, and prevent defeat buzzers from playing on Accepted solutions.

### 4.4 Theme Library
- **60 Built-in Preset Themes**: Grouped by recognizable tags: Anime, Retro, Cyberpunk, Minimal, Sci-Fi, Sports, Fantasy, and Boss Fight.
- **Surprise Me Mode**: A shuffle mode placed as the first card in the theme gallery. When selected, a random theme is picked on every new submission.
- **Dual Win/Loss Customization**: By default, one theme styles both wins and losses. Enabling "Use different themes for wins and losses" allows users to assign distinct themes to Accepted vs. Rejected outcomes (e.g., Anime Studio for wins, Boss Fight for losses).
- **Per-Verdict Overrides**: Deep customization allowing users to map specific themes or sounds to individual outcomes (e.g., Sad Trombone specifically on Wrong Answer, Terminal Data on Compile Error).

### 4.5 Create Your Own Studio
- **Theme Builder**:
  - Customize banner colors (solid colors or two-color linear gradients).
  - Select typography stacks (Impact, Comic, Cyber, Minimal, Serif).
  - Add speed lines, halftone dot overlays, and accent border widths.
  - Upload custom cut-out character artwork or specify external image URLs.
  - Live Stage Preview updates in real time as sliders and colors change.
- **Custom Sound Recorder**:
  - Record audio directly from a microphone (up to 6 seconds).
  - Upload custom MP3, WAV, or OGG audio files.
  - Waveform visualizer with volume trimming and peak normalization.
- **Voice Studio & Guided Voice Recorder**:
  - Create custom voice personas by specifying persona name, description, and target language.
  - Guided step-by-step recording scripts for Accepted, Hard, First Try, and Failure categories.
  - 12 Voice Effect Presets: Natural, Warm Radio, Deep Bass, Crisp Studio, Helium, Telephone, Robot, Monster, Echo, Reverb, Alien, and Lo-Fi.
  - Fine-tune speech synthesis pitch and speed rates per persona.
- **Theme and Voice Packaging**:
  - Export custom themes as `.lcfx.json` files or theme packs as `.lcfx-pack.json`.
  - Export custom voices as `.lcfx-voice.json`.
  - Drag-and-drop import with collision handling (replace existing or keep both).

### 4.6 Victory Share Card Generator
- **Automatic Solved Pill**: When an Accepted verdict is confirmed, a compact pill toast appears at the bottom-left of the LeetCode interface: `Solved! [Share Win] [x]`.
- **Card Preview Modal**: Clicking "Share Win" opens an overlay presenting a rendered 1200x630 PNG victory card formatted for social platforms.
- **Card Content**:
  - Problem title and problem difficulty badge (Easy in green, Medium in yellow, Hard in red).
  - Theme styling, accent borders, and character artwork.
  - Runtime duration and runtime beats percentile.
  - Memory consumption and memory beats percentile.
- **Privacy Mode**: A dedicated checkbox labeled "Hide problem name (Privacy Mode)" replaces the problem title with "LeetCode Problem", allowing contest participants and interviewees to share milestones without disclosing confidential question details.
- **Action Buttons**: Single-click "Copy Image" to clipboard and "Download PNG" to local disk.

### 4.7 Accessibility and Health Controls
- **Calmer Animations Toggle**: A unified switch that eliminates all screen vibrations, disables screen flash pulses, removes rotating speed lines, hides particle sparks, and shortens the banner display duration.
- **Operating System Motion Detection**: Automatically honors `prefers-reduced-motion` settings configured in macOS, Windows, Linux, or mobile devices.
- **Screen Reader Announcements**: Visually hidden ARIA live regions announce submission outcomes, runtime statistics, and difficulty levels clearly to screen readers without reading irrelevant page markup.
- **Color Contrast Guarantee**: All 60 built-in themes maintain a contrast ratio of at least 3.0:1 for large text, satisfying WCAG AA requirements.

---

## 5. Supported Submission Outcomes

| Outcome / Status | Visual Presentation | Audio Behavior | Voice Commentary Behavior | User Customization |
|---|---|---|---|---|
| **Accepted** | Vibrant diagonal banner with theme background, character artwork, radial speed lines, particle sparks, and runtime/memory percentiles. | Plays positive fanfare, victory rise, or theme-specific success audio. Failure sounds blocked. | Plays "Accepted First Try" (if attempt 1), "Accepted Hard" (if Hard), or general "Accepted" lines. | Can override theme, sound, and voice persona specifically for Accepted. |
| **Wrong Answer** | Desaturated dark backdrop tint, bold slam animation, red accent stripes, and problem details. | Plays defeat down, impact strike, or dramatic sting audio. Success sounds blocked. | Delivers constructive, humorous, or analytical failure lines. Mercy lines trigger on attempt 5+. | Can assign specific defeat sound or distinct theme for Wrong Answer. |
| **Time Limit Exceeded** | Amber/yellow warning glow, pulsating visual rhythm indicating prolonged execution. | Plays clock tick, time pulse, or slow defeat drop. | Delivers commentary noting slow complexity, infinite loops, or algorithmic inefficiency. | Can map unique audio and theme overrides to Time Limit Exceeded. |
| **Compile Error** | Stylized chromatic glitch text effect (cyan/magenta color split), terminal-inspired warning borders. | Plays digital glitch, record scratch, or terminal data burst. | Delivers commentary pointing to syntax errors, missing semicolons, or typing slips. | Can map unique glitch audio and theme overrides to Compile Error. |
| **Runtime Error** | Full-viewport horizontal scanlines, emergency red accent lighting. | Plays alert buzzer, sub bass drop, or impact shock. | Delivers commentary referencing null pointers, out-of-bounds indexing, or stack overflow. | Can map unique audio and theme overrides to Runtime Error. |
| **Memory Limit Exceeded** | Compact, high-pressure visual styling with deep accent saturation. | Plays sub-drop or access-denied audio tone. | Delivers commentary referencing excessive space complexity or runaway allocations. | Can map unique audio and theme overrides to Memory Limit. |
| **Output Limit Exceeded** | Bold high-contrast banner with alert indicators. | Plays digital glitch or buzzer deny sound. | Delivers commentary referencing unbounded print statements or excessive debug logs. | Can map unique audio and theme overrides to Output Limit. |

---

## 6. Complete User Experience and Journey

### 6.1 First-Time Experience
1. **Installation**: The user adds the extension from the Chrome Web Store.
2. **First-Run Welcome**:
   - An options page tab opens automatically, welcoming the user.
   - A clean 3-step introductory row explains how the extension works: "1. Pick a theme · 2. Pick a voice and a sound · 3. Submit on LeetCode and enjoy."
   - A prominent "Currently using" card informs the user of their initial defaults: "Theme: Anime Studio (Surprise me enabled) · Voice: British Woman (muted by default) · Sound: Theme's own sound".
   - The user can press "Play a win" or "Play a loss" right away to audition the celebration without visiting LeetCode.
3. **Audio Safety by Default**: To avoid unexpected loud audio in office, library, or classroom environments, sound effects are active at 80% volume, while voice commentary is muted by default. An informational hint gently informs the user: "Voice is muted by default. Untick Mute voice to hear British Woman on every result."

### 6.2 Normal LeetCode Coding Usage
1. **Opening a Problem**: The user navigates to any LeetCode problem (e.g., `leetcode.com/problems/two-sum/`). The extension remains completely silent and invisible. It does not alter LeetCode's page structure or inject headers.
2. **Submitting Solution**: The user clicks the "Submit" button or presses `Ctrl + Enter` (`Cmd + Enter` on macOS).
3. **Pending State**: The user continues reviewing code or waits. LeetCode displays its native "Pending..." or "Judging..." spinner.
4. **The Verdict Moment**:
   - *If Accepted*: The screen dims slightly, speed lines burst outward, the diagonal banner sweeps across the center displaying "ACCEPTED" and "Beats 84.5%", sparks shower the text, a victory fanfare resounds, and (if unmuted) the British Woman announces: "Brilliant execution! Flawless algorithm."
   - *Dismissal*: The user clicks once or presses Escape. The banner sweeps away smoothly, and keyboard focus returns directly to the code editor.
   - *Share Pill*: A small badge appears at the bottom-left: "Solved! [Share Win]". If the user wants to celebrate with friends, clicking it opens the victory graphic generator.
   - *If Wrong Answer*: A dark desaturated tint settles over the window, a heavy slam banner drops with "WRONG ANSWER", a dramatic buzz sounds, and the voice remarks: "Check your edge cases. You are close." The user taps Escape and immediately starts editing code.

### 6.3 Repeated and Long-Term Usage
- **Surprise Me Mode**: With random mode active, every submission reveals a different theme from the 60-preset collection, preventing visual fatigue.
- **Mercy Support**: When struggling through a difficult problem with 5 or more consecutive failed submissions, the persona's voice tone shifts from playful critique to warm encouragement ("Take a breath. Step away from the screen for a minute. You have got this.").
- **Quick Toolbar Adjustments**: Clicking the extension icon in the Chrome toolbar opens a popup where the user can toggle effects on/off, mute sounds, mute voice, view active selections, or open full customization.

---

## 7. Complete UI/UX Documentation

### 7.1 Toolbar Popup (`popup.html`)

```
+-----------------------------------------------+
| LeetCode Effects       [Active on this page]  |
+-----------------------------------------------+
| [X] Effects on                                |
|     Animation, sound and voice                |
|                                               |
| [ ] Mute sounds                               |
|     Sound effects only                        |
|                                               |
| [X] Mute voice                                |
|     Spoken lines only                         |
|                                               |
| Voice is muted by default. Untick Mute voice  |
| to hear British Woman on every result.        |
+-----------------------------------------------+
| Currently using:                              |
| Theme: Anime Studio (Surprise me)             |
| Voice: British Woman (muted)                  |
| Sound: Theme's own sound                      |
+-----------------------------------------------+
| Preview                                       |
| [  Play a win  ]      [  Play a loss  ]       |
+-----------------------------------------------+
| [Open customization                      ->]  |
|  Themes, voices, sounds and your own          |
+-----------------------------------------------+
```

- **Header**: Shows the product name and a status badge indicating whether the extension is active on the current tab.
- **Three Core Switches**:
  - *Effects on*: Master switch enabling or disabling all submission interventions.
  - *Mute sounds*: Controls synthesized and recorded sound effects.
  - *Mute voice*: Controls spoken commentary.
- **Voice Hint Box**: Appears on initial installs explaining why voice is muted by default.
- **Currently Using Summary**: A live status box displaying active theme, voice, and sound configurations.
- **Preview Actions**: Two side-by-side buttons ("Play a win" and "Play a loss") for immediate auditioning.
- **Open Customization Button**: Direct navigation link opening the comprehensive full-page options interface in a new browser tab.

---

### 7.2 Full-Page Options Page (`options.html`)

```
+-----------------------------------------------------------------------------------------+
| LEETCODE EFFECTS   Themes  Voices  Sounds  Create your own  Settings | [Effects ON] [Preview v] |
+-----------------------------------------------------------------------------------------+
| [How it works: 1. Pick a theme - 2. Pick a voice & sound - 3. Submit on LeetCode] [Got it] |
|                                                                                         |
| Currently using: Theme: Anime Studio - Voice: British Woman - Sound: Victory Rise       |
+-----------------------------------------------------------------------------------------+
| 1. THEMES                                                                               |
| Choose how your submissions look on screen.                                             |
|                                                                                         |
| +---------------------+   +-----------------------------------------------------------+ |
| | [Active Theme Card] |   | [Surprise me] [Anime Studio] [Cyber Neon] [Retro 8-Bit]   | |
| | Canvas preview      |   | Filter: [All] [Anime] [Retro] [Calm] [Sci-Fi] [Sports]    | |
| | "Anime Studio"      |   | [ Search themes...                                      ] | |
| +---------------------+   +-----------------------------------------------------------+ |
|                           [Browse all 60 themes                                     v]  |
+-----------------------------------------------------------------------------------------+
| 2. VOICES                                                                               |
| Choose who speaks when a result comes in.                                               |
|                                                                                         |
| Selected voice: British Woman [Play sample]                                             |
| [Browse all 25 voices                                                               v]  |
|   [X] British Woman    [Play]   Clean English commentary with an encouraging tone.      |
|   [ ] Deep Commander   [Play]   Resonant commanding presence from a sci-fi captain.     |
|   [ ] Senpai Anime     [Play]   Energetic Japanese voice acting.                        |
+-----------------------------------------------------------------------------------------+
| 3. SOUNDS                                                                               |
| Choose the sound effect that plays with your animation.                                 |
|                                                                                         |
| Selected sound: Theme's own sound [Play]                                                |
| [Browse all 29 sounds                                                               v]  |
|   Categories: [Victory] [Arcade] [Sci-Fi] [Action] [Dramatic] [Zen] [Defeat] [Comedy]   |
+-----------------------------------------------------------------------------------------+
| 4. CREATE YOUR OWN                                                                      |
| Build your own themes, upload sounds, and record voice personas.                        |
|                                                                                         |
| +-----------------------+   +-----------------------+   +-----------------------+       |
| | Make a theme          |   | Add my own sound      |   | Record my voice       |       |
| | Custom colors & art   |   | Upload or record mic  |   | 12 voice effect filters |     |
| +-----------------------+   +-----------------------+   +-----------------------+       |
+-----------------------------------------------------------------------------------------+
| 5. SETTINGS & ADVANCED                                                                  |
| Master toggles, volume controls, accessibility, and expert overrides.                   |
|                                                                                         |
| [X] Play effects when I submit                                                          |
| [ ] Mute sounds                                                                         |
| Sound volume: [===========|====] 80%                                                    |
| [ ] Calmer animations (no shaking, flashing, or speed lines)                            |
|                                                                                         |
| [Advanced Settings                                                                  v]  |
|   - Animation duration scale (0.6x to 1.6x)                                             |
|   - Use different themes for wins and losses                                            |
|   - Voice and sound layering (Both / Voice only / Sound only)                           |
|   - Offline device voices only                                                          |
|   - Per-result choices (Assign custom theme/sound per verdict)                          |
|   - Hide problem name on share cards (Privacy Mode)                                     |
|   - Submission simulator & Voice category tester                                        |
|   - Reset all settings to default                                                       |
+-----------------------------------------------------------------------------------------+
```

#### Visual Hierarchy and Design Language
- **Color Palette**: Dark slate theme (`#15161c` background, `#1c1d26` container panels, `#f1efe8` high-contrast body text, `#1f4bff` electric cobalt action buttons, `#ffc01e` amber accent highlights).
- **Typography**: Clean system sans-serif (`system-ui, -apple-system, Segoe UI, Roboto`) for UI readability, with heavy display typography (`Impact, Trebuchet MS, Arial Black`) on celebratory banners.
- **Progressive Disclosure Strategy**:
  - *Level 1 (Always Visible)*: Top navigation bar, currently active summary card, primary switches, volume slider, and "Calmer animations" toggle.
  - *Level 2 (Closed by Default)*: Full theme, voice, and sound galleries start collapsed to prevent overwhelming new users. Users click "Browse all N" to expand.
  - *Level 3 (Studio & Advanced)*: Dedicated creation panels and specialized per-verdict overrides tucked into clean disclosures.

---

## 8. Customization and Personalization

### 8.1 Visual Theme Customization
- **Theme Selection**: Choose from 60 built-in presets or choose "Surprise me" for a random theme on every solve.
- **Dual Win/Loss Mode**: Enable separate themes for wins vs. losses.
- **Custom Theme Creator**:
  - Select background fill: solid colors or linear gradients with customizable angle and color stops.
  - Accent edge styling: choose border color, top/bottom stripes, and drop shadow blur.
  - Main shout text template: define custom victory text (e.g., `VICTORY!`, `ACCEPTED`, `SOLVED!`, `DONE!`).
  - Subtitle metrics template: support dynamic placeholders such as `{runtime}`, `{runtimePercentile}`, `{memory}`, `{memoryPercentile}`, and `{problem}`.
  - Artwork cut-out: select transparent character artwork positioned on the left or right of the banner.

### 8.2 Audio Customization
- **Master Sound Volume**: Continuous slider from 0% to 100%.
- **Sound Assignment**:
  - *Theme's own sound*: Plays the curated sound effect paired with the active theme.
  - *Global sound override*: Forces a specific sound (e.g., Fanfare or Chiptune Run) on all submissions.
  - *Per-verdict sound overrides*: Map specific sounds to individual outcomes (e.g., Sad Trombone on Wrong Answer, Level Up on Accepted).
- **Microphone Sound Recording**: Record custom audio clips up to 6 seconds directly via browser microphone input.

### 8.3 Voice and Persona Customization
- **Persona Pool**: Multi-select any combination of the 25 built-in personas.
- **Speech Tuning**: Configure voice pitch and speed rates individually per persona.
- **Offline Voice Filter**: Option to restrict speech synthesis to offline, local device voices for low-latency or offline environments.
- **Custom Persona Builder**: Write custom text scripts for Accepted, Hard, and Failure events, or record your own voice using 12 audio effect filters (Robot, Deep Bass, Alien, Echo, etc.).

### 8.4 Privacy Customization
- **Hide Problem Name**: Masks specific problem titles on generated victory cards, displaying generic "LeetCode Problem" text to protect confidentiality during ongoing competitions or interview preparation.

---

## 9. Product Value and Differentiation

### 9.1 Engaging Competitive Programming
Traditional algorithm practice is visually sterile. LeetCode Effects transforms routine submissions into an exciting gaming experience. When an algorithm passes all 70 test cases, the user is greeted with celebratory fanfare and praise, reinforcing positive study habits.

### 9.2 Removing Stigma from Failure
Encountering repeated failed submissions on difficult algorithms often leads to frustration. By packaging failures in entertaining, stylized comic banners with encouraging voice commentary, the product reframes mistakes as natural steps in the problem-solving journey.

### 9.3 Why Users Choose LeetCode Effects
1. **Zero Site Clutter**: Other extensions re-skin LeetCode with heavy CSS overrides that break when LeetCode updates its frontend. LeetCode Effects leaves the website untouched, appearing only at the submission moment.
2. **Instant & Respectful**: Built specifically for programmers who value speed. It never locks focus or forces users to wait; any keypress or click immediately returns the user to their editor.
3. **No Unwanted Game Layer**: Does not force users into artificial XP grinds, daily streak anxiety, or redundant level progressions.
4. **Complete Creative Freedom**: Users are not limited to stock options. Full theme creation, voice recording, and sound editing are built right into the extension.

---

## 10. Existing Product Limitations and Feature Gaps

The following observations reflect user-facing product limitations in the current design:

1. **Browser Speech Synthesis Variability**: When using voice personas without pre-recorded audio clips, voice quality depends on the operating system's installed text-to-speech voices. A persona may sound realistic on Windows 11 with natural neural voices, but sound robotic on Linux or older operating systems.
2. **No Cloud Sync Across Devices**: Custom themes and recorded voices are stored locally in the browser's local database. Users working across multiple machines (e.g., work laptop and personal desktop) must manually export and import `.lcfx.json` files.
3. **Popup Theme Switching**: The toolbar popup displays what is currently active, but selecting a different theme requires navigating into the full options page rather than picking from a quick dropdown inside the popup itself.
4. **Desktop Only**: The product operates exclusively as a desktop browser extension on Chrome and Chromium-based browsers; mobile browsers are not supported.
5. **Single-Problem Sharing Scope**: The victory share card currently supports single-submission accomplishments; there is no cumulative summary card celebrating multi-problem contest streaks or daily study sessions.

---

## 11. Future Product Possibilities

The following concepts represent prospective product enhancements that could be explored in future versions:

1. **Community Theme and Voice Hub**: An online repository where developers can browse, preview, and install user-created themes and voice packs with a single click.
2. **Animated Cut-out Artwork**: Support for animated WebP or sprite sheet cut-outs on the banner (e.g., animated retro gaming sprites or anime character reactions).
3. **Post-Contest Milestone Cards**: Automatically generate celebratory recap graphics when completing a LeetCode Biweekly or Weekly Contest (e.g., "4/4 Solved · Rank 412").
4. **IDE & Code Editor Extension Port**: Adapt the core celebration engine into VS Code and JetBrains IDE extensions for developers who solve algorithmic problems locally or through competitive programming plugins.
5. **Sound Pack Expansions**: Curated downloadable retro console packs, orchestral scores, and high-fidelity foley effects packs.

---

## 12. Product Terminology and Glossary

- **Banner / Result Strip**: The angled, high-contrast visual ribbon that sweeps across the center of the screen when a submission concludes.
- **Verdict / Submission Outcome**: The official judgment returned by LeetCode for a code submission (Accepted, Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, Output Limit Exceeded, Runtime Error, Compile Error).
- **Voice Persona**: A distinct character profile with a specific voice, style, and dialogue script assigned to deliver commentary on submission outcomes.
- **Surprise Me Mode**: The automated shuffle mode that randomly selects a different theme for every new submission.
- **Calmer Animations / Safe Mode**: An accessibility feature that disables screen vibration, screen flashes, particle sparks, and rotating speed lines while reducing animation duration.
- **Polarity Guard**: The audio and voice safeguard ensuring celebratory assets never trigger on failed submissions and defeat assets never trigger on Accepted results.
- **Mercy Line**: An empathetic, supportive dialogue line delivered when a user experiences 5 or more consecutive failed submissions on the same problem.
- **Share Card**: A rendered 1200x630 graphic summarizing problem difficulty, runtime speed, memory efficiency, and theme artwork for sharing on social platforms.
- **Privacy Mode**: A setting that masks the problem title on share cards to protect confidentiality during contests or private interview preparation.
- **Pure Effects Philosophy**: The architectural principle dictating that the product delivers audiovisual sensory feedback without injecting external progress tracking, XP, levels, ranks, or site-retheming elements.
