---
name: trip-narrated-video
description: Turn a folder (or zip) of trip photos and clips into a narrated, subtitled travel video in a nature-documentary voice. Reads GPS/EXIF to identify places, writes the narration, voices it with TTS, builds a HyperFrames composition (Ken Burns, crossfades, place labels, optional translated subtitles) and renders an MP4. Use when the user uploads trip photos/videos and asks for a narrated trip video, a nature-documentary-style travel narration, or subtitles/translation for such a video.
---

# Trip photos -> narrated, subtitled video

Pipeline: **locate -> look -> script -> approve -> voice -> build -> check -> render -> verify**.
Everything runs locally except text-to-speech (ElevenLabs) and music generation. Output is HyperFrames HTML rendered to MP4 (1920x1080, 30 fps).

Helper scripts live in `scripts/` next to this file (call them by absolute path: `~/.claude/skills/trip-narrated-video/scripts/...`). Read `/hyperframes` and `/hyperframes-core` first if the HyperFrames CLI or lint rules are unfamiliar.

## 0. Before you start
- **Project folder:** if the session is in a scratch workspace, ask the user for a permanent folder (use `request_directory`; if they pick a general place like Movies, create a named subfolder and `change_directory` to it). Photos are large (100 MB+) and renders are ~1 GB. Work inside that folder.
- **Zip input:** unzip into `photos/` inside the project.
- **Requirements:** Node 22+, FFmpeg (`brew install ffmpeg` - a download, ask first). Check with `node -v; ffmpeg -version`.
- **Keys:** the ElevenLabs key is read from `ELEVEN_API_KEY` only. Never write it to a file, never repeat it in replies. If the user pastes it in chat, use it in the command's environment and tell them to rotate it afterwards. Free plan: library voices are blocked (402), use premade voices (George `JBFqnCBsd6RMkjVDRZzb`, Brian `nPczCjzI2devNBz1zQrb`, Sarah `EXAVITQu4vr4xnSDxMaL`, Adam `pNInz6obpgDQGcFmaJgB`); about 10k characters per month, and the key may lack `user_read`/`models_read` (401 on those endpoints does not mean the key is bad - test with a real TTS call). Alternatives: local Kokoro (`npx hyperframes tts`, free) or HeyGen via `/media-use` (needs sign-in).

## 1. Locate
`sh scripts/gps_table.sh photos/` lists file, latitude, longitude (photos via Spotlight `mdls`; clips via the ffprobe `location` tag). Group by date and coordinates, then name the places from your own geographic knowledge. Only state facts you are sure of; if a coordinate is ambiguous, describe the scene instead of naming a landmark (or ask).

## 2. Look
`python3 scripts/prep_media.py photos/ [--clip some.mp4]` resizes (EXIF rotation baked in), writes `dims.json`, `order.txt` (index -> file; chronological) and contact sheets `sheets/sN.jpg` (4x3, row-major, unlabeled). Open every sheet with Read. Match each tile to its place, note duplicates (skip them) and portrait or panorama shots. Extract a frame from each clip (`ffmpeg -ss 8 -i clip -frames:v 1`) to see what it shows.

## 3. Script (get approval before building)
- Write 10-14 chapters, each 11-27 s of narration (about 15 chars per second at speed 0.92). Whole film: 3-4 minutes is typical; say the real length when you propose it.
- Style: calm, curious, dry documentary narration that treats the travellers as an observed species ("two small, warmly dressed travellers"), short precise facts about each place, one gentle joke per chapter at most. Do **not** imitate a real person's voice; use a premade voice with a similar warm British register and say so.
- **People:** use the names the user gave, but never assign a name or pronoun to a person in a specific photo unless the user said who is who. Write "one traveller", "each of our travellers". Use they/them or names, never guess gender.
- **Facts:** keep to well-established facts (heights, origins, legends); no dates of recent events. Prefer vague-but-true to precise-but-doubtful.
- **Phonetics:** TTS mangles non-English names. Put respellings in each chapter's `tts` field (for example Kerið -> "Kerith", Hvítá -> "Kveeta") and keep correct spellings in on-screen labels.
- Show the user the itinerary table (date, place, what is in the photos) and the full script. Ask once: language, voice, music, length, permanent folder. Do not generate audio before they confirm (it costs credits).

## 4. Config: `trip.json`
```json
{ "title": "Trip title", "subtitle": "Traveller A &amp; Traveller B · Month Year", "outro_subtitle": "...",
  "video": {"src": "assets/clip.mp4", "len": 12}, "music": "assets/music.mp3", "music_volume": 0.13,
  "subs_lang": "he", "subs_dir": "rtl",
  "chapters": [ {"id": "c01", "place": "Place name", "date": "17 September",
     "images": ["V", 0], "lead": 2.5, "narration": "...", "tts": "...phonetic...",
     "subs": [["English clause (used only for timing)", "Translated subtitle"], ...] } ] }
```
`images` are indices from `order.txt`; `"V"` places the clip first. The English fragments in `subs` must concatenate to the chapter's spoken text; they set the proportional timing, which is snapped to pauses detected in the audio. `lead` is seconds of picture before the voice starts (use 2.5 on chapter 1 for the title, 0.6 elsewhere). Omit `subs` for no subtitles.

## 5. Voice and music
`ELEVEN_API_KEY=... python3 scripts/tts.py trip.json [--voice ID] [--only c03]` -> `assets/vo/<id>.mp3` (existing files are kept; delete one to redo it). Measure with ffprobe.
`ELEVEN_API_KEY=... python3 scripts/music.py <total seconds>` -> `assets/music.mp3` (22 s ambient clip looped with crossfades). Total seconds = sum of chapter lengths + about 15; run `build.py` once to see the total, then rerun music if it is shorter.

## 6. Build, check, look
`python3 scripts/build.py trip.json` writes `index.html` (+ `subtitles.srt`). Then:
- `npx hyperframes check` must show 0 errors (info/warnings about nested structure and overflow are expected: Ken Burns and the blurred backdrop overflow on purpose).
- Keep **one** root HTML with `data-composition-id` in the project (move backups to a subfolder and rename them `.txt`), otherwise lint errors with `multiple_root_compositions`.
- `npx hyperframes snapshot -o snaps --at 4,60,150 --no-end` then Read `snaps/contact-sheet.jpg`. Check title, place label, subtitles (wrapping, orphan words, contrast), crossfades.
- Layout rules baked into build.py: photos 16:9-ish use cover; 4:3 and portrait use contain over a blurred copy; panoramas (>2.2:1) pan; place labels top-left, subtitles bottom-center.

## 7. Render and verify
`npx hyperframes render . -q standard -o renders/<name>.mp4 --quiet` runs in the background (about 8 minutes for 4 minutes of video; do not poll, wait for the notification). Make a share copy: `ffmpeg -i in.mp4 -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart share.mp4` (~150 MB vs ~450 MB). Verify duration, resolution and audio (`ffprobe`, `volumedetect`), reveal/open the file for the user and tell them the path. Say honestly that you could not hear the audio or watch every frame; ask them to report mispronounced names and subtitle timing.

## Known pitfalls
- FFmpeg from Homebrew may lack `drawtext`: do not label contact sheets with it.
- `.scrim` needs `top:auto` or `.clip{inset:0}` stretches it over the whole frame.
- Do not tween `.clip` elements' visibility; fade inner wrappers. Every `<audio>` needs an `id`. Never put `crossorigin` on media.
- The first TTS run for a voice you have not tested can return 402 (library voice) - switch to a premade voice.
- Subtitle timing is estimated (proportional + pause snapping), not forced-aligned; for exact timing use `npx hyperframes transcribe` on the voice files (downloads a local model; ask first).
- Re-voicing everything spends the user's monthly character quota; fix single chapters with `--only`.
- Deleting the scratch session deletes unmoved files; always confirm the project lives in the permanent folder.
