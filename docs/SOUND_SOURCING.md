# Sound Sourcing & Audio Synthesis Architecture

## 1. Procedural WebAudio Synthesis First

All 65+ sound effects and ambient beds in LeetCode Effects are 100% synthesized procedurally using the Web Audio API (`AudioContext`). This architecture achieves:
- **Zero latency**: Sounds generate in real time with zero network roundtrips or disk decode delays.
- **Zero bundle bloat**: 0 KB of bundled binary audio files; no bandwidth overhead.
- **Zero licensing risk**: All sound parameters, noise buffers, and frequency slides are purely mathematical and synthesized in code.
- **Dynamic modulation**: Ambience beds (e.g. rain, ocean waves, city drone, rocket thrust) loop seamlessly without repeating sample artifacts.

### Synthesis Techniques Used
1. **Lowpass and Bandpass Filtered White Noise**: Used for rain showers (`weather-rain`), crashing ocean waves (`ambience-ocean-waves`), wind howls (`weather-wind-howl`), and sandy desert hisses (`weather-sandstorm`).
2. **Sub-Bass Oscillators (20Hz–80Hz)**: Exponentially ramped sine and sawtooth waves for rocket liftoff rumble (`space-rocket-rumble`), seismic ground collapse (`impact-earthquake`), and volcanic caldera eruptions (`impact-volcano`).
3. **Resonant Bandpass & Harmonic Partials**: Singing bowls and temple gongs (`zen-bell-wind`, `zen-gong`), metallic sword clash deflections (`samurai-blade-ring`), and brass fanfares (`fanfare`).
4. **Frequency Stepping & Chiptune Generators**: Square and triangle oscillators with rapid arpeggiation for retro arcade runs (`chiptune-arpeggio`, `coin-cascade`).
5. **Analog Synthwave Oscillators & Lowpass Sweeps**: Dual sawtooth chords with gentle filter opening for dusk Miami-style aesthetics (`city-neon-sunset`, `city-getaway-rev`).

## 2. Audio Ducking & Master Limiting
- **Master Limiter (`DynamicsCompressorNode`)**: Threshold at -12 dB, knee 10 dB, ratio 12:1, attack 3ms, release 250ms. Thunder crashes and rocket roars remain punchy and cinematic without harsh clipping or jump-scares.
- **Ambient Bus Ducking**: When a voice persona line speaks (via recorded audio or TTS), the ambient bus smoothly drops by 10 dB over 80ms, maintaining pristine vocal clarity. When speech concludes, the ambience smoothly recovers over 150ms.

## 3. Potential Future CC0 Sample Upgrades

While procedural synthesis fulfills all requirements cleanly, if recorded acoustic samples are desired in future versions, only Public Domain (CC0) recordings meeting the following strict criteria should be integrated:
- **Maximum file size**: Under 150 KB per sample.
- **Channels**: Mono, 44.1 kHz / 16-bit or Opus compressed.
- **Licensing**: CC0 1.0 Universal or dedicated in-house recordings. Every sample must be logged in `assets/LICENSING.md`.

Candidate recording categories:
1. **Field-Recorded Thunder Crack**: High-dynamic-range distant lightning strike in open field (CC0 / Freesound).
2. **Launch Vehicle Engine Test**: Public domain NASA/ESA open telemetry recording of rocket test stand exhaust.
3. **Natural Ocean Breakers**: Coastal wave break on rocky sand (CC0).
