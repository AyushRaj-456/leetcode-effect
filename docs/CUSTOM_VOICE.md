# Custom Voices: Guided Recorder and Voice Effects

LeetCode Effects allows users to record their own voice or import custom voice packs so that their personal lines play when a solution is submitted.

The custom voice system runs entirely in the browser: all audio processing, speech cleanup, voice effects, and clip storage happen locally on the user device without any network requests or third-party servers.

---

## 1. Guided Voice Recorder

The Guided Voice Recorder provides a step-by-step wizard to guide anyone through recording their own victory and retry lines in minutes.

### Step 1: Voice Setup
- **Voice name**: A friendly label for the voice pack (defaults to "My voice").
- **Language**: Language selection (defaults to English `en-US`).
- **Privacy note**: Clear disclosure that recordings remain 100% local on the device and are never transmitted to any external server.

### Step 2: Set Length
- **Quick (8 lines, ~2 minutes)**: Covers the essential outcomes: Accepted, Accepted on first try, Hard problem solved, Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded, Runtime Error, and Mercy (after multiple losses).
- **Full (about 30 lines)**: Includes context-aware variants, streak/combo celebrations, and granular verdict reactions.

### Step 3: Prompter & Recording
- **Large prompt display**: Presents the line to read with clear phonetic guidance and emotional delivery notes (e.g. confident, encouraging, relieved).
- **3-2-1 Countdown**: Visual countdown before recording begins to prevent clipping the start of speech.
- **Auto-stop**: Takes automatically stop after 6 seconds to keep clips punchy and compact.
- **Live level meter**: Visual microphone input meter to confirm optimal speaking volume.
- **Keyboard shortcuts**: Spacebar to Record/Stop, Enter to Keep and advance, R to Retry.
- **Audio quality feedback**: Real-time analysis that advises the user if the take was too quiet, clipped, or contained excessive background silence.
- **Microphone lifecycle**: The browser microphone is accessed only when the user explicitly clicks Record, and the media stream is immediately released once recording stops or the page is hidden. No background microphone access occurs.

### Step 4: Review and Adjust
- **Clip review table**: Listen to any take, re-record individual lines, or delete takes.
- **File size indicator**: Displays clip duration, individual size, and total pack footprint (with advisory warning if total size approaches 5 MB).
- **Missing lines behavior**: Unrecorded lines remain silent and are skipped during playback; recorded personas never borrow lines from other voices or fall back to text-to-speech.

### Step 5: Save and Activate
- **Consent verification**: Required confirmation checkbox: "This is my own voice, or I have written permission to use this voice." Saving is disabled until confirmed.
- **Validation**: Requires at least one Accepted line and at least one Rejected line.
- **Immediate activation**: "Use this voice now" button sets the newly recorded voice as the active voice immediately upon saving.
- **Draft autosave**: Unfinished recordings are saved automatically in IndexedDB (`saveVoiceDraft`), allowing users to leave the settings page and resume later via a prominent resume banner.

---

## 2. Audio Cleanup Pipeline

Every recorded take is processed through an automated audio conditioning pipeline in `src/voice/audio-cleanup.js`:

1. **DC Offset Removal**: Subtracts channel mean amplitude to center the waveform and eliminate pops.
2. **Silence Trimming**: Detects voice activity threshold (0.015 RMS) and trims leading/trailing silence while preserving a natural 100 ms padding cushion.
3. **Loudness Normalization**: Normalizes loudness to approximately -16 LUFS (RMS 0.158) with a strict peak cap at 0.95 to prevent digital clipping.
4. **Click-Free Edge Fades**: Applies 5 ms linear attack and release ramps to guarantee zero click artifacts.
5. **Mono Conversion**: Collapses stereo input to mono to halve storage consumption.
6. **24 kHz 16-bit WAV Encoding**: Produces clean, broadcast-ready WAV audio at 48 KB/s. A 6-second take occupies under 288 KB, well below the 400 KB per-take ceiling.

---

## 3. Voice Effects

Users can apply real-time or offline Web Audio effects to modify their custom recordings. Voice effects are available both during creation and from the custom voice card via the "Adjust" button.

### 12 Plain-Language Presets

| Preset | Description | Audio Transformation |
|---|---|---|
| Natural | Clean original voice | Transparent passing of clean audio |
| Deeper | Lower pitch | -3 semitones pitch shift, slight low-shelf warmth |
| Higher | Brighter pitch | +3 semitones pitch shift, high-shelf boost |
| Warm | Intimate proximity | +3 dB low-shelf at 250 Hz, smoothed highs |
| Bright | Crisp articulation | +3.5 dB high-shelf at 3.2 kHz |
| Radio | Vintage communications | Highpass 450 Hz, Lowpass 3200 Hz |
| Telephone | Band-limited phone call | Highpass 550 Hz, Lowpass 2800 Hz |
| Megaphone | Piercing horn speaker | Bandpass 1600 Hz, Q 1.8 |
| Big hall | Cavernous reverb | Procedural impulse response, 1.8s decay |
| Small room | Natural studio space | Procedural impulse response, 0.5s decay |
| Robot | Modulated synthesis | Granular pitch transposition and tight delays |
| Announcer | Broadcast master | Depth boost, bright clarity, compressed volume |

### Fine-Tune Sliders

- **Pitch**: -8 to +8 semitones without changing speech speed or tempo (time-domain granular pitch shifting).
- **Speed**: 0.8x to 1.25x duration scaling.
- **Depth**: Low-frequency shelf filter (-20 dB to +20 dB at 250 Hz).
- **Brightness**: High-frequency shelf filter (-20 dB to +20 dB at 3200 Hz).
- **Room**: Acoustic reverb blend (0% dry to 100% wet).
- **Volume**: Output gain multiplier (0.2x to 1.5x).

### Reversibility and Scoping

- **Reversible**: Every processed line retains its `originalSrc` in the database. Clicking "Reset to natural" restores the unedited take at any time.
- **Scope selector**: Apply effects to "All lines" across the persona or target a single specific line.
- **Before / After audition**: Dual play controls allow instant comparison before committing changes.

---

## 4. Storage, Export, and Portability

- **Storage**: Audio blobs are stored in local IndexedDB under the key namespace `idb:<uuid>`.
- **Export**: Custom personas can be exported as standalone `.lcfx-voice.json` files containing base64-encoded audio clips for easy backup or transfer between computers.
- **Import**: Dragging or opening a `.lcfx-voice.json` file automatically checks for ID collisions, offering options to replace or keep both versions.
- **Gallery Integration**: Custom personas appear in the Voices gallery with a distinct "Mine" badge, support the "My voices" filter chip, and feature one-click Edit, Adjust, and Delete controls (with complete IndexedDB clip cleanup on deletion).
