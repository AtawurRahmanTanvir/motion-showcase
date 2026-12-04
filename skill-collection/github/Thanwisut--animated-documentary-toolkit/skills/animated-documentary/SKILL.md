---
name: animated-documentary
description: Produce a short (~50-70 s) vertical animated documentary — 2D ink-style cartoon characters in a painted 3D world, cinematic cameras, real verified true stories, automatic Thai/English narration via the gemgen CLI (Google AI Studio browser automation), original synthesized music/SFX, burned-in Thai subtitles, 1080x1920 H.264 render, and frame-by-frame QA. Use when the user asks for an animated documentary, animated history short, or "use the animated documentary skill".
---

# Animated documentary short (Three.js + Remotion + gemgen narration)

You are producing a short animated documentary video. Everything runs locally:
Three.js inside Remotion for the picture, the installed `gemgen` CLI for
narration (it drives the real Google AI Studio "Generate speech" page in a
visible browser — no API key), Python + FFmpeg for sound, subtitles and QA.

**This skill is self-contained.** You do not need any prior conversation. Follow
the phases in order and save your work after every step.

## 0. Project layout (create this first)

```text
<project>/                     # one folder per episode, e.g. documentary-tama
├── research/
│   └── RESEARCH.md            # facts + sources + open questions
├── script/
│   └── SCRIPT.md              # the narration script with per-scene timestamps
├── audio/
│   ├── narration/
│   │   ├── scene01.txt        # each scene's narration lines, one per line
│   │   ├── narration0101.wav  # gemgen takes (highest number = newest)
│   │   └── narration-plan.json
│   ├── sound/                 # mix stems
│   ├── mix.wav                # final 48 kHz mix, exact video length
│   └── voice.wav              # concatenated narration (from make_timings.py)
├── subtitles/
│   └── subtitles.srt
├── animation/
│   └── timings.json           # master timeline (from make_timings.py)
└── render/
    ├── video.mp4              # silent picture render
    └── final.mp4              # muxed with audio
```

In the Remotion project, copy the animation stack
(`skills/animated-documentary/templates/animation-stack/`) to
`src/videos/<name>/` and register a composition next to the others in
`src/Root.tsx`. `timings.json` goes into that folder too.

Cross-platform rule: never write shell-only syntax into project files or
instructions. Prefer the provided scripts (`scripts/make_timings.py`,
`scripts/narrate_segments.py`) and file copies over `cp`/`mv` commands, which
differ between macOS and Windows.

## 1. Story research

Pick **one true story** that is unusual, emotional, wholesome, funny, or
inspiring, and that has a visible physical chain of events (things you can
*show*). One surprising fact carries the whole short.

- Search reliable sources (news organizations, encyclopedias, official
  histories, academic pages, primary documents).
- Write `research/RESEARCH.md` with, per fact: the claim, the source URL, and
  whether it is CONFIRMED or ASSUMED.
- **Never invent** events, quotes, dialogue, statistics, names, or dates. If a
  detail is not confirmed, either drop it or mark it ASSUMED and make the
  visuals clearly impressionistic (e.g. silhouettes, "artist's impression" in
  the storyboard, not the script).
- Distinguish visual reconstruction from authentic historical footage: this
  workflow has no historical footage at all — everything is reconstruction.
  Never present a reconstruction as archive footage.
- A good fact has: a protagonist (person or animal), a place, a date, an
  escalation, a surprising cause, and a consequence that still matters today.

## 2. Script

Write `script/SCRIPT.md`. Target **50–70 seconds** at ~3.7 words/s (Thai
syllables count similarly; check the final duration after narration).

Beat formula (proven):

1. **Hook** (first 3 seconds — this decides retention): the most absurd,
   surprising true fact in one line. State it as a claim the viewer cannot
   dismiss. No greetings, no "let me tell you a story".
2. **Setting**: year, place, one humanizing detail.
3. **Action**: escalation over three or four beats, each a little bigger.
4. **Snap**: the moment everything changed.
5. **Aftermath**: what happened next, plainly.
6. **Explanation** (if the story has a "why"): one idea through an everyday
   analogy.
7. **Consequence**: the rule / monument / change it created.
8. **Callback twist**: end by returning to the hook image with new meaning.

Rules:

- Natural spoken language. Read it aloud; if a sentence can't be spoken in one
  breath, split it.
- Never describe on screen what the viewer already sees; the narration should
  add information the picture cannot show.
- Split the script into **scenes** (5–8 scenes for 60 s). Each scene becomes
  one narration segment and one storyboard entry. Give every scene an id and
  list its narration lines — the lines are the subtitle cues.
- Scripting language: support **Thai and English** narration. Write the script
  in the narration language. Keep proper names accurate (romanized or native
  script) — never translate a person's name into a nickname you invented.

Save the per-scene narration into `audio/narration/sceneNN.txt` (one line per
subtitle cue) and the plan into `audio/narration/narration-plan.json`:

```json
[
  { "id": "scene01", "text": "line one\nline two", "voice": "Kore",
    "prompt": "Warm cinematic storytelling", "language": "th-TH" }
]
```

## 3. Character design

Before animating, fix every character's look in a short spec (put it in
`research/RESEARCH.md` under "Character sheets"):

- **Proportions**: this style uses bean-shaped heads (~0.94 height/width),
  stick limbs ~0.055 of head width, adults 3.5 head-heights tall. Real animals
  (cats, dogs, horses) are drawn **anatomically plausible** — check silhouettes
  and gait, a real animal must be recognizably its species.
- **Colors**: body palette, clothing palette, ink color (plum `#241726`).
- **Faces**: keep a small expression library (eyes .26 head-widths apart, no
  blush, no eye highlights).
- **Personality → pose**: 2–3 signature poses per character.
- Separate the **narrator character** (a fictional figure who may appear as a
  listener/guide) from **real historical subjects** — the real people get
  documented, plausible designs; the narrator may be stylized. Never blend
  them in the same frame without purpose.
- Use reference images when available (photos of the real subject), and match
  distinguishing features (uniform, hat, whiskers, wheelchair) in every scene.
- Consistency: draw every character from the same spec in every shot. Check
  side-by-side stills of the same character across shots before rendering.

## 4. Storyboard

Break the script into shots (`story.ts` in the copied animation stack):

- `SHOTS`: id, scene, a/b frames (from `timings.json`), light `day`/`golden`,
  `cInf` (lens-blur focus distance in metres).
- `CAMS`: per-shot camera keys `{ u, pos, look, fov, roll }` with symmetric
  smootherstep glides of 18–40 frames; **every hold creeps** (a static hold of
  ≥4 frames reads as a freeze); hard cuts only on big reframes or place changes.
- Impact flips/shakes decaying over 7 frames, landing 0–3 frames **before**
  their narration word.
- `FOREGROUND`: near framing props in ~1/3 of shots.
- Every shot serves the narration. If a shot doesn't illustrate or advance a
  narration line, cut it.
- Lighting per beat: `day` for information, `golden` for emotional beats.
  Sun is frozen per shot and camera-relative.

## 5. Animation production

Use the shipped stack — do not introduce new frameworks; it already solves
everything.

Stack: **Three.js (via @remotion/three) inside Remotion**, React, 2D ink-style
characters drawn on Canvas2D billboards, painted 3D environments
(HD Canvas2D textures painted with seams), cinematic camera movement, lighting
and shadows, fog = horizon color, atmospheric particles, environmental
animation (flags, water, trees), lens blur (DOF on ~1/3 of screen time, focus
on eyes), bloom on HDR emissives only, NEUTRAL tone map, grade, MSAA 4.

Key files (copy from `templates/animation-stack/` and rename):

| File | Owns |
|---|---|
| `story.ts` | shot plan, camera keys, kicks, DOF, foreground |
| `world.ts` + `lights.ts` + `shade.ts` | sky, fog, ground, sun, palettes |
| `build.ts` + `paint.ts` | the environment geometry and painted textures |
| `toon.ts` + `cast.ts` + `cardshade.ts` | characters, crowds, blink/walk, card lighting |
| `ink.ts` + `lensblur.ts` + `grade.ts` + `Bridge.tsx` | outline pass, composer, grade |

Working rules:

- Every pixel-sized post parameter scales with output height / 1920.
- Character cards go on the `NOINK` layer (they carry their own plum ink);
  the world ink pass never outlines them.
- Paint seams and material breaks as darker tints in the textures.
- Cull anything blocking a camera ray (the stack includes a sight-line culler).
- Render **stills first** at half scale (`--scale 0.5`) and iterate the look
  before any full render. Stills take seconds; a full render takes ~10 min.
- Set a big temp dir for Remotion before rendering (`TEMP`/`TMP` env vars on
  macOS/Linux, `TEMP`/`TMP` on Windows): every bundle copies `public/` into
  the temp folder and old bundles can eat tens of GB. Delete old
  `remotion-webpack-bundle-*` folders only when nothing is rendering.

## 6. Automatic narration (gemgen)

gemgen is the **default narration engine**. It automates the real Google AI
Studio → Generate speech page in a headed browser window. No API key, no Cloud
TTS. The user signs in once, in their own browser profile
(`~/.gemgen/chrome-profile` on macOS/Linux, `%USERPROFILE%\.gemgen\chrome-profile`
on Windows); gemgen never reads credentials.

Run it through the toolkit root (adjust the path separator for Windows, or use
an installed `gemgen` command):

```bash
# from the toolkit root
deno run -A gemgen/cli.ts tts --text "สวัสดีครับ" --out <project>/audio/narration/narration01
```

Per-scene generation (recommended — retry-safe, skips finished segments):

```bash
python3 scripts/narrate_segments.py \
  --plan <project>/audio/narration/narration-plan.json \
  --out-dir <project>/audio/narration \
  --voice Kore --prompt "Warm cinematic storytelling" --language th-TH
```

Voice direction:

- Choose one voice and keep it for the whole episode (steady tone). gemgen
  reports the page's available voices in error messages if a name is wrong.
- Write the style prompt (`--prompt`) as voice direction, not content: mood,
  pace, character ("Warm cinematic storyteller, unhurried, a little amused").
- You can embed inline direction in the text with brackets: `[whispering] ...`.
- Thai: any voice works; the page detects the language from the text
  (`--language` is recorded in the JSON but is advisory).
- English: same CLI; switch `--language en-US` if you record it in metadata.

Rules:

- **One gemgen run = one WAV.** For narration with many scenes use
  `narrate_segments.py` (one segment per scene) — multi-turn multi-speaker mode
  produces a single mixed file, not per-turn files.
- gemgen reports success **only** after validating the downloaded WAV
  (RIFF/WAVE header, fmt chunk, non-empty data). Never treat a run as finished
  because the browser clicked something.
- Output files are never overwritten: `<stem>0001.wav`, then `0002`, … The
  **highest take number is the final one** unless a take sounds broken — listen
  (or transcribe) before promoting a take.
- If gemgen fails with `login-required`: a browser window is open; ask the user
  to sign in, then re-run. `captcha-timeout`: ask the user to solve it in the
  window. `generate-timeout`: quota or an error message in AI Studio; re-run
  after it clears. Never retry in a tight loop; wait for the user.
- Don't run two gemgen processes against the same profile at once.

After all scenes exist:

```bash
python3 scripts/make_timings.py --project <project>
```

This trims/squeezes silence, maps every script line to real audio segments,
and writes `animation/timings.json`, `subtitles/subtitles.srt`, and
`audio/voice.wav`. The animation is timed against `timings.json` — **lock the
picture's time constants before making the music**, any later timing change
means re-running the sound.

## 7. Audio production

- Narration is the master. Duck everything under it.
- Music + SFX: use `templates/audio/` (pure-Python synthesizers, original
  score + ambience + event SFX). Everything is original — **never use
  copyrighted music or sound libraries without a license you can verify.**
- Build the event table from the shot plan (impacts, UI-free cues, ambience).
- Mix to `audio/mix.wav`: 48 kHz, exact video length, narration unchanged,
  music ≈ −6…−3 dB relative to voice, SFX ≈ −6 dB, peak ≤ −1 dBTP (no
  clipping), then loudness-normalize the final mux to about −14 LUFS.
- `voice.wav`, `music.wav`, `sfx.wav` stems stay in `audio/sound/` so a mix can
  be redone without re-synthesizing.
- Copy the mix into the Remotion `public/` folder (as `staticFile`) or mux it
  after rendering (preferred: see QA phase).

## 8. Subtitles

- Source of truth: the narration lines in `timings.json` (one cue per line).
  `make_timings.py` already writes `subtitles/subtitles.srt` synchronized to
  the audio.
- The animation burns in subtitles via `Subtitles.tsx` (from the Tama/Nora
  pattern): one line at a time on a soft dark plate, fade in/out 0.13–0.16 s,
  positioned above the platform-UI band (bottom ~15% kept clear for YouTube UI).
- Thai font: **Noto Sans Thai** (700). Load the .woff2 via Remotion
  `staticFile` and wait with `delayRender`/`continueRender`.
- Readability on mobile: ≥57 px at 1080-wide for Thai, max ~2 lines, `textWrap:
  balance`, contrast ≥ 4.5:1 against the plate.
- Export the .srt alongside the video for platforms that accept sidecar files.
- If subtitles are English, same layout; keep line length ≤ 42 chars.

## 9. Rendering and QA

Defaults: **1080×1920 (9:16), 30 fps, H.264, AAC, 48 kHz.**

```bash
# picture render (silent)
npx remotion render src/index.ts <Comp> <project>/render/video.mp4 --codec h264 --crf 16

# mux with the mix (Remotion writes a silent audio track)
ffmpeg -y -i <project>/render/video.mp4 -i <project>/audio/mix.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 \
  <project>/render/final.mp4
```

Validate with ffprobe/ffmpeg — every check, no skipping:

- container/streams: H.264 + AAC, 1080×1920, 30 fps, duration within ±0.1 s of
  `timings.json.totalSeconds`;
- audio present and not silent (`volumedetect` mean not below −60 dB);
- sync: narration event at word-time matches the picture (spot-check 3 beats);
- frame-by-frame QA: run `templates/scripts/short_qa.py final.mp4 out/qa
  shots.json` — it checks every frame for black, white, frozen and pop frames,
  loudness (EBU R128), silences, and produces per-shot stats + contact sheets;
- subtitle readability: still-frame the first cue of every scene and confirm
  the text sits above the UI band and within safe margins;
- character consistency: compare the same character across shots
  (`templates/scripts/sbs_sheet.py` makes side-by-side sheets).

**Never claim the video is complete unless the actual final.mp4 exists, ffprobe
confirms the specs, and short_qa.py reports no blocking issues.** Fix what QA
finds, re-render, re-run QA.

Save after every step. If a phase produces files (research, script, timings,
renders), they are the deliverables — keep them in the project folder.
