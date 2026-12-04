# 08 — Assembly / Editing

Inputs:
  - documentary-projects/<slug>/script.md (frozen)
  - documentary-projects/<slug>/shots.md (frozen)
  - documentary-projects/<slug>/visual-manifest.md (all assets delivered)
  - documentary-projects/<slug>/voice-manifest.md (all audio delivered)
  - documentary-projects/<slug>/plan.md (music, SFX, transitions)
Output:
  - documentary-projects/<slug>/assets/assembly/timeline.json
  - documentary-projects/<slug>/assets/assembly/mix.wav
  - documentary-projects/<slug>/assets/assembly/draft.mp4
Gate: 09-qa.md is BLOCKED until draft.mp4 exists and plays.

## Goal

Combine visuals + voice + music + SFX into a single timeline, then 
render a draft video that matches script.md timing exactly. This 
stage produces a DRAFT, not the final — QA may reject and send back.

## Before editing anything

1. Read script.md, shots.md, visual-manifest.md, voice-manifest.md.
2. Verify every scene in script.md has:
   - at least one asset in visual-manifest.md (or an approved 
     "unavailable" note)
   - exactly one voice file in voice-manifest.md
3. Verify shot durations in shots.md sum to scene durations ±1s.
4. Verify voice durations match scene durations ±5%.
5. If any check fails → STOP and report to the user before editing.

## The timeline model

Build a single timeline.json that represents the entire video. This 
is the source of truth — the render is derived from it.

Timeline schema:

{
  "project_id": "<slug>",
  "duration_s": 480.0,
  "fps": 24,
  "resolution": [1920, 1080],
  "aspect_ratio": "16:9",
  "tracks": {
    "video": [
      {"start": 0.0, "end": 8.0, "asset": "assets/clips/1.1.1.mp4",
       "transition_in": "cut", "transition_out": "fade", 
       "transition_out_duration": 0.5},
      ...
    ],
    "voice": [
      {"start": 0.0, "end": 44.8, "asset": "assets/voice/1.1.wav",
       "gain_db": 0.0},
      ...
    ],
    "music": [
      {"start": 0.0, "end": 45.0, "asset": "assets/music/theme.wav",
       "gain_db": -18.0, "fade_in": 1.0, "fade_out": 2.0},
      ...
    ],
    "sfx": [
      {"start": 12.0, "end": 13.5, 
       "asset": "assets/sfx/water.wav", "gain_db": -12.0},
      ...
    ],
    "text": [
      {"start": 45.0, "end": 48.0, "content": "The Buriganga",
       "style": "lower-third"},
      ...
    ]
  },
  "transitions": [
    {"at": 45.0, "type": "crossfade", "duration": 0.5},
    ...
  ],
  "metadata": {
    "title": "<working title>",
    "created_at": "<iso timestamp>",
    "script_version": "<hash>",
    "shots_version": "<hash>"
  }
}

## Editing rules

### Rule 1 — Audio leads, video follows
Voice timing is king. Cut video to fit voice, never voice to fit 
video. If voice runs 4.2s and the shot is 4.0s, extend the shot 
(or add a cut) — do not speed up voice.

### Rule 2 — Every cut has a reason
No cut "because it's time". Cut on:
  - a change of scene (script.md marks these)
  - a beat/pause in voice
  - a motion match (boat exits left, next clip enters left)
  - a musical downbeat
If a cut has no reason, it's a mistake — use a transition instead.

### Rule 3 — Transitions are choices, not defaults
- cut — 90% of transitions. Default.
- crossfade — time passing, dream, memory. Use sparingly.
- dip to black — end of act, hard stop.
- match cut — connecting two visually similar moments.
- whip pan — only for energetic short-form.
Never stack 3 crossfades in a row — it feels like a slideshow.

### Rule 4 — Music sits under voice, always
- Voice peak: -3 dBFS
- Music under voice: -18 dBFS to -22 dBFS
- Music alone (no voice): -8 dBFS to -12 dBFS
- Duck music by 6 dB whenever voice starts, restore when voice ends
- Never let music mask consonants

### Rule 5 — SFX support, don't distract
- Every SFX must be motivated by an on-screen event
- Gunshots, explosions, screams: only if in source material 
  (fabricated SFX in documentary = fabrication)
- Ambient SFX (wind, water, crowd) sustain scenes without voice

### Rule 6 — Color and grades are NOT in this stage
Assembly delivers a neutral edit. Color grading (LUTs, curves, 
matching) happens in 09-qa if user asked for it, or skipped entirely. 
Do not grade during assembly — it makes QA harder.

### Rule 7 — No "fix it in post"
If voice says "the dam was built in 1972" but the visual shows a 
1970s photo of a bridge, that's a script/visual mismatch — send 
back to 05, do not patch with a title card.

## Render protocol

### Step 1 — Build timeline.json
Write the complete timeline.json first. Do NOT render yet.

### Step 2 — Build the audio mix
Create assets/assembly/mix.wav:
- Stereo 48kHz 24-bit
- Voice + music + SFX combined
- Apply the gain rules above
- Loudness target: -16 LUFS integrated
- True peak: below -1 dBTP
- Save WAV, not MP3

Use ffmpeg:

    ffmpeg -i voice.wav -i music.wav -i sfx.wav \\
      -filter_complex "[0:a][1:a][2:a]amix=inputs=3:weights=1 0.3 0.5[m]" \\
      -map "[m]" -c:a pcm_s24le -ar 48000 -ac 2 mix.wav

### Step 3 — Render the draft video
Use ffmpeg (deterministic — no GUI editors) to build draft.mp4:

    ffmpeg -f concat -safe 0 -i video_parts.txt \\
           -i mix.wav \\
           -c:v libx264 -crf 18 -pix_fmt yuv420p \\
           -c:a aac -b:a 320k \\
           -shortest draft.mp4

Rules:
- CRF 18 for drafts (good quality, fast)
- Never use CRF < 16 for a draft — wastes time
- mux audio and video in the same pass — avoids drift
- If parts have different resolutions, normalize to the timeline 
  resolution BEFORE concat (ffmpeg scale filter)
- If parts have different fps, normalize to the timeline fps BEFORE 
  concat

### Step 4 — Verify the draft
Before declaring assembly done:
- [ ] draft.mp4 exists and plays (ffprobe returns duration > 0)
- [ ] Duration matches timeline.json duration ±0.5s
- [ ] Audio present (ffprobe shows audio stream)
- [ ] Video stream present and has correct resolution
- [ ] Watch the first 10s and last 10s (spot-check, no obvious issues)
- [ ] No black frames longer than 2s (unless scripted)

If any check fails, fix and re-render — do not proceed to QA with 
a broken draft.

## Output files

- assets/assembly/timeline.json — the edit decision list
- assets/assembly/mix.wav — combined audio, ready to re-mux
- assets/assembly/draft.mp4 — draft video for QA

## Anti-patterns

- Do NOT grade or filter the video here — that's QA-approved later.
- Do NOT add music that isn't in plan.md.
- Do NOT change script or shot decisions silently — any deviation 
  must be logged in timeline.json under "deviations".
- Do NOT use Premiere/DaVinci/GUI tools — the pipeline must be 
  reproducible via ffmpeg. If a user wants GUI editing, that's a 
  separate workflow outside this skill.
- Do NOT proceed to 09-qa.md until draft.mp4 plays cleanly.
- Do NOT "improve" the edit while rendering. Freeze decisions first.

## Handoff to 09-qa.md

When draft.mp4 is ready:
1. Report: "Draft ready: Ns, X cuts, Y music cues, Z SFX."
2. Show the timeline summary (total video/voice/music/sfx durations).
3. Ask: "Review the draft. Proceed to QA?"
4. 09-qa.md will apply the full checklist before delivery.