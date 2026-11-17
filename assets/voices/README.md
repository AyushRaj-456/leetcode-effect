# Recorded voice clips (optional)

Personas work with text-to-speech out of the box. To upgrade a persona to real recorded audio, add mp3/ogg clips here and point a line at it:

```json
{ "id": "deep-commander-accepted-1", "text": "Mission accomplished.", "src": "assets/voices/deep-commander/acc-1.mp3" }
```

If `src` is present it plays instead of text-to-speech; `text` stays as a caption and fallback.
Only add clips you recorded, commissioned with a commercial/redistribution license, or generated with a service whose terms allow redistribution. Log every file in `assets/LICENSING.md`.
Keep clips under 3 seconds, mono, about 64 kbps (roughly 20-50 KB each), loudness-normalized.
