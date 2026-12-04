# Example Workflow: Two-Character Developer Explainer Episode

This example demonstrates a complete end-to-end workflow for producing an animated developer storytelling reel (e.g., *Episode 03: Publishing on the Play Store*).

## Phase 1: Concept & Audience
- **Topic:** Step-by-step process of publishing an Android app on Google Play Console.
- **Audience:** Mobile app developers, CS students, and indie builders on Instagram Reels, TikTok, and YouTube Shorts.
- **Format:** 40–45 second vertical video (`1080x1920`, `30fps`) featuring a solo developer (`Fahad`) and an AI desk companion (`Cloudy`).

## Phase 2: Script Design (`episodes/ep03.py`)
Write concise, conversational dialogue alternating between the companion asking practical questions and the developer answering with concrete steps:
- **Line 00 (`buddy`, `wide`):** Introduces the question (*"How do I publish my app on the Play Store?"*).
- **Line 01 (`fahad`, `face`):** Explains the `$25` one-time Google Play Console fee with a `checkout` card and sequential green ticks.
- **Line 03 (`fahad`, `face`):** Covers developer account, profile, and organization name setup.
- **Line 05 (`fahad`, `face`):** Contrasts `.APK` vs `.AAB` upload requirements.
- **Line 07 (`fahad`, `face`):** Lists app declarations (`Payments`, `Ads`, `Age Rating`).
- **Line 09 (`fahad`, `face`):** Explains identity verification and `14 days` of closed testing with `12 testers` using an animated progress bar.
- **Line 11–13 (`fahad`, `face` -> `wide`):** Covers the production form, Google review, public launch, and next-episode tease.

## Phase 3: Character & Asset Preparation
- Maintain a single approved 3D low-poly character reference (`public/char.jpeg`) showing both characters at the desk so lighting, clothing, and proportions stay identical across shots.
- Measure exact pixel coordinates for each character's mouth (`FAHAD_MOUTH`, `CLOUD_MOUTH`) relative to the source image dimensions (`IMG_W`, `IMG_H`).

## Phase 4: Voice & Lip-Sync Generation (`make_voice.py`)
1. Generate per-line `.mp3` audio files into `public/voice/ep03/line_00.mp3` ... `line_13.mp3` using distinct neural voices for each speaker.
2. Measure exact audio duration with `ffprobe` and compute frame counts (`ceil((duration + GAP_SEC) * FPS)`).
3. Extract per-frame RMS audio amplitude via `ffmpeg` (`16kHz mono s16le`) so mouth opening scales deterministically with speech loudness.
4. Export typed episode metadata to `src/reel/data/ep03.ts` and register it in `src/reel/episodes.ts`.

## Phase 5: Remotion Composition (`src/reel/Reel.tsx`)
- Render each dialogue line inside a `<Sequence from={line.start} durationInFrames={line.frames}>`.
- Apply smooth `Easing.inOut(Easing.sin)` camera zooms (`wide`, `face`, `buddy`) and reduce zoom automatically whenever `line.card` is present so the speaker's face stays unobstructed.
- Position `Subtitle` (`top: 168px`) and `InfoCard` (`bottom: 335px`, `right: 142px`) inside Instagram-safe margins.
- Animate word-by-word captions, floating brand SVGs (`simple-icons`), and sequential green checkmarks (`✓`) with deterministic `spring()` curves.

## Phase 6: Preview, Render & Verify
1. Preview framing and safe zones in Remotion Studio: `npx remotion studio src/reel/index.tsx`
2. Render the final MP4: `bash render.sh 3`
3. Verify `out/ep03.mp4` for audio sync, clean mouth movement, unobstructed faces, and readable captions before publishing.
