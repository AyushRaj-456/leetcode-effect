# 10-Minute Usability Test Script: LeetCode Effects

This usability test evaluates whether a brand-new user who has never seen "LeetCode Effects" can understand the product in 5 seconds and perform key tasks smoothly without reading documentation.

---

## Facilitator Guidelines

- **Duration:** 10 minutes total.
- **Participant:** A software engineer or student who practices on LeetCode but has never used this extension.
- **Role of Facilitator:** Silent observer. Do not guide, prompt, or explain controls unless the user is completely stuck for over 45 seconds. Encourage the participant to "think aloud" as they look at the screen and interact with controls.
- **Environment:** Fresh extension installation loaded in Chrome. Open `options.html` with default settings.

---

## Part 1: The 5-Second Test (Initial Impression)

### Prompt
> "Please look at this screen for 5 seconds without clicking anything. Then look away and tell me: what does this extension do?"

### Success Criterion
Participant states the core proposition in their own words:
- *"When I submit a solution on LeetCode, it plays an animation, sound effect, and speaking voice for the result."*

### What to Note
- Does the participant immediately notice the one-line explanation and the 3-step guide?
- Do they understand that this extension is for submissions on LeetCode?
- Do they notice the "Currently using" card and know what is active?

---

## Part 2: Hands-On Tasks

### Task 1: "Make the animation use a different theme"

#### Prompt
> "Change the animation to use a different theme that you like."

#### Expected Path
1. Participant looks at Section 1 ("Themes") or uses the top nav link "Themes".
2. Sees the active theme card and clicks the clearly highlighted "Browse all 39" button.
3. The gallery expands smoothly. The participant browses presets (or filters by a tag like Anime or Retro).
4. Clicks the "Use this theme" button on their preferred theme card.
5. Observes the instant "In use" badge on the card and the quiet "Saved" confirmation indicator.

#### Success Criterion
A new theme is selected as active for submissions.

#### What to Note When Someone Hesitates
- If the user hesitates before clicking "Browse all 39", check if the disclosure button's accent underline and label clearly convey an expandable gallery.
- If the user looks for a "Save" button at the bottom of the page, note whether the quiet "Saved" notification was noticed.

---

### Task 2: "Hear what a voice sounds like"

#### Prompt
> "Find a voice you might like and listen to what it sounds like."

#### Expected Path
1. Participant navigates to Section 2 ("Voices").
2. Sees the active voice overview and clicks "Browse all 35" (or clicks the red "10 new" badge).
3. Browses the voice cards and clicks any "Win", "First try", "Hard", or "Loss" audition button on a voice card.
4. Hears the audio sample play immediately.

#### Success Criterion
Participant auditions at least one voice line.

#### What to Note When Someone Hesitates
- Do they notice the single plain rule at the top: *"Tick one voice and it always speaks. Tick several and one is chosen at random."*?
- Do they understand that ticking a checkbox selects the voice for their submissions, while clicking sample buttons merely tests audio?

---

### Task 3: "Turn the sound off"

#### Prompt
> "You are in a library or quiet study room and want to silence all audio while keeping the animations."

#### Expected Path
1. Participant clicks "Settings" in the top bar or scrolls to Section 5.
2. Directly sees the four Level 1 core controls.
3. Checks the "Mute sounds" checkbox (or toggles "Mute sounds" in the toolbar popup).
4. Observes the instant state update and "Saved" indicator.

#### Success Criterion
The `muted` setting is checked; all sound effects and voice lines are silenced.

#### What to Note When Someone Hesitates
- Did they find "Mute sounds" immediately in the 4 core settings, or did they search inside the closed Advanced dropdown? (It should be immediately visible in Level 1).
- Did they try using the volume slider instead of the mute toggle?

---

### Task 4: "Make a theme of your own"

#### Prompt
> "You want to design a custom animation of your own."

#### Expected Path
1. Participant clicks the amber "Create your own" nav link or scrolls to Section 4.
2. Sees the 3 choice cards at the top and clicks "Make a theme".
3. Chooses a starting preset from "Start from an existing theme" dropdown or edits colors and text directly.
4. Watches the live interactive stage preview update in real time beside the controls.
5. Clicks "Save Theme" and sees the confirmation banner with "Use it now".
6. Clicks "Use it now" to immediately activate their custom theme.

#### Success Criterion
A custom theme is saved and set as active.

#### What to Note When Someone Hesitates
- Did the 3 choice cards clarify where to begin?
- Did "Start from an existing theme" prevent intimidation from a blank canvas?
- Was the "Use it now" action obvious after saving?

---

### Task 5: "Make it less flashy"

#### Prompt
> "The default animations have energetic screen vibrations and flashes. Make the animations calmer and less intense."

#### Expected Path
1. Participant navigates to "Settings" (Section 5).
2. Sees the 4 core controls in Level 1.
3. Finds the checkbox labeled "Calmer animations (no shaking or flashing)".
4. Ticks the checkbox.
5. Hits "Preview" in the top bar or "Play" on the first screen to verify that shaking and flashing are disabled.

#### Success Criterion
`calmAnimations` is enabled, disabling screen shake, speed lines, and bright flashes.

#### What to Note When Someone Hesitates
- Did the single combined toggle "Calmer animations" make sense immediately compared to having three separate confusing toggles (Safe mode, Reduce motion, Screen shake)?
- Did the helper line under the label clearly explain what happens?

---

## Part 3: Post-Test Debrief (1 Minute)

Ask the participant:
1. *"On a scale of 1 to 5 (1 = very confusing, 5 = effortless), how easy was it to find what you were looking for?"*
2. *"Was there any setting or label that felt like technical jargon or confused you?"*
3. *"Did you miss having any manual Save buttons, or was the automatic saving clear?"*
