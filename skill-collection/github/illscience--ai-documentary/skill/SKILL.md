---
name: ai-documentary
description: End-to-end pipeline for 5-minute Nat Geo-style AI documentaries — script → MiniMax H3 video clips → ElevenLabs narration/SFX/score → ffmpeg assembly, captions, and Twitter cut. Use when the user asks for a documentary, nature film, or "Nat Geo style" video about a place or topic, especially one assembled from many short AI clips with narration and music.
---

# AI Documentary Pipeline — Nat Geo-style films, one shot

End-to-end system for producing a compelling 5-minute National Geographic-style
documentary entirely from AI: story → script → video clips → narration → SFX
ambience → score → professional mix → titles → captions → Twitter cut.

Proven on `SANIRAJAK` (Hall Beach, Nunavut): 20 × 15s MiniMax H3 clips at 2K,
ElevenLabs narration/score/SFX, ffmpeg assembly. The companion scripts in this
directory are the working implementation — copy them into the project folder and run.

## When to use

User asks for a documentary / nature film / "Nat Geo style" video about a place
or topic, especially when it must be assembled from many short AI clips with
narration and music.

## Setup on a new machine

1. **Install this skill**: copy this whole folder to `~/.claude/skills/ai-documentary/`.
2. **API keys** (each film's project folder gets a `.env`; NEVER commit or share it):
   - `FAL_KEY` — from https://fal.ai dashboard (video, music, fallback TTS/SFX).
   - `ELEVENLABS_API_KEY` — from https://elevenlabs.io (strongly recommended:
     narration voices + SFX). Without it, narration falls back to Orpheus TTS on
     Fal (sounds fast/Australian — user rejected it).
   ```
   # project/.env
   export FAL_KEY=...
   export ELEVENLABS_API_KEY=...
   ```
   Run `source .env` before any script.
3. **Python**: `python3 -m venv .venv && .venv/bin/pip install fal-client requests pillow`
4. **ffmpeg**: `brew install ffmpeg` (macOS) / `apt install ffmpeg` (Linux).
   NOTE: Homebrew's build has NO drawtext/subtitles filters; all text is burned
   via Pillow-rendered PNG overlays, so any standard build works.
5. **Fonts**: scripts auto-find Arial (macOS/Windows) or DejaVu Sans (Linux);
   override with `FONT=/path/to/font.ttf`. Captions encode with hardware
   `h264_videotoolbox` on macOS, `libx264` elsewhere (override with `VCODEC`).
6. **Workflow**: create a project folder per film, copy the `.py` scripts into it,
   write `script.json` next to them, and run the pipeline there. Title cards,
   captions, and output filenames all derive from `script.json` — no script
   editing needed per film.

## Costs

- ~$100 for a 5-min film: 20 × 15s 2K clips ≈ $78 (MiniMax H3 is $0.26/s),
  5-min score ≈ $4 (ElevenLabs Music $0.80/min), SFX/narration a few dollars.
  CLIPS ARE THE EXPENSIVE PART — never regenerate them to fix audio/edit issues;
  fix everything downstream in assembly (trim, re-mix, re-concat).

## Pipeline order (one-shot checklist)

1. Research the subject (place, wildlife, history, human story, phenomena).
2. Write `script.json`: 20 shots, 5-act arc, per-shot narration + SFX prompt + video prompt.
3. Generate ONE test clip first (validate prompt style + output schema), then all 20 in parallel.
4. Generate narration (ElevenLabs, slowed soothing settings).
5. Generate per-shot SFX ambience beds.
6. Generate the 5-minute score (one call, 5 sections matched to acts).
7. Assemble: video-only concat + title cards; audio rebuilt 100% in sequential file passes.
8. Captions version (burned PNG overlays).
9. Twitter cut (no black first frame, title visible at frame 1).
10. Audition loops (voice / music A/B) before committing.

## Step 1 — Story craft (what made it compelling)

- 5 acts over 20 shots: (1) frozen world / awe, (2) animals + predator tension,
  (3) return of light / joy, (4) the people / heart, (5) resolution + full-circle callback.
- Give it a THROUGH-LINE (e.g. "everything waits for the ice"), a tension beat
  ("one splash, one mistake — and the hunt is on"), a tender beat (mother + calf),
  and an ending that echoes the opening line.
- Narration: present tense, 1–2 sentences per shot, ≤ ~13s at read speed,
  ~400–500 words total for 5 min. Leave silence to breathe.
- Pacing: if the opening feels long, TRIM the clip in ffmpeg (`-t 8`) — free; don't regen.
- VARY SHOT LENGTHS — a wall of identical 15s clips reads flat. Use per-shot
  `duration` (5–15s at generation time, also cheaper: H3 bills per second) and
  `trim` (free, at assembly). Editorial rhythm: long 12–15s holds for awe beats
  (aerials, landscapes), 5–8s cuts for action/tension sequences, and cut faster
  as tension builds. Feature films cut far shorter still (blockbuster ASL is
  ~4s) — 5s is this pipeline's floor, so let trims do the fast cutting.
- Variety keeps it "fun": aerials, close-ups, underwater, behavior, human moments.

## Step 2 — script.json schema

```json
{ "title": "MAIN TITLE: subtitle for the opening card",
  "subtitle": "(optional) overrides the opening card's second line",
  "end_title": "(optional) end card main line, defaults to main title",
  "end_subtitle": "(optional) end card second line, e.g. coordinates",
  "style_prefix": "Photorealistic National Geographic nature documentary cinematography, shot on large-format digital cinema camera, natural available light, rich natural color grade with deep cool shadows and crisp detail, real-world physics, no text, no watermark, no subtitles.",
  "shots": [ { "id": 1, "duration": 15, "trim": 8, "title": "...",
               "narration": "line spoken over this shot",
               "sfx": "field-recording description of ambience",
               "prompt": "shot prompt" } ] }
```

- `duration` (optional, 5–15, default 15): generation length in seconds — vary it
  for pacing; shorter clips also cost less. `trim` (optional, seconds): cuts the
  clip further at assembly, free, works on ANY shot. Narration must fit the
  FINAL length (trim if set, else duration) minus ~1s.

- Title cards (titles.py), the final filename (assemble.py), and the captioned
  cut (captions.py) all derive from `title` — `"SANIRAJAK: The Shoreline..."`
  becomes the card text and `SANIRAJAK_final.mp4`.

- Prepend `style_prefix` to EVERY video prompt (visual consistency across clips).
- Shot prompt recipe: camera move ("slow push-in", "aerial glide") + subject behavior +
  lighting ("golden hour raking light") + mood words + audio cues (harmless; we mute it).

## Step 3 — Video (generate.py)

- Model `minimax/h3/text-to-video`; args: `prompt`, `duration` (integer 5–15, from the
  shot's `duration` field, default 15), `resolution: "2K"`, `aspect_ratio: "16:9"`.
  Output 24fps MP4 WITH native stereo audio — DO NOT USE THE NATIVE AUDIO AS YOUR
  SCORE (see gotchas).
- Queue API: POST `https://queue.fal.run/{model}` → poll `status_url` → GET `response_url`
  → `result["video"]["url"]`. Submit all shots, poll in a loop, persist `state.json`
  (resumable). ~10 min/wallclock with parallel queue.

## Step 4 — Narration (narrate.py)

- ElevenLabs: model `eleven_multilingual_v2`; voice **Daniel** `onwK4e9ZLuTAKqWW03F9`
  (steady British broadcaster — the approved voice). Settings that read "soothing doc":
  `stability 0.55, similarity_boost 0.85, style 0.3, speed 0.85`.
  Alternates auditioned: George `JBFqnCBsd6RMkjVDRZzb` (warm storyteller),
  Lily `pFZP5JQG7iQjIQuC4Bku` (velvety female). Avoid Charlie (Australian).
- Orpheus fallback (`fal-ai/orpheus-tts`, voices tara/leah/jess/leo/dan/mia/zac/zoe)
  only if no ElevenLabs key.
- After generating, PROBE each line's duration; it must fit `clip_duration - 1s`.

## Step 5 — SFX ambience (sfx.py)

- Best: ElevenLabs direct `POST /v1/sound-generation` with `model_id: eleven_text_to_sound_v2`,
  `duration_seconds` ≤ 22. (Fal's `fal-ai/elevenlabs/sound-effects` is BROKEN — it hardcodes
  the deprecated v0 model; do not use.)
- Fallback: `fal-ai/stable-audio` — prompt `"field recording, {shot.sfx}, no music, no melody"`,
  `seconds_total: 16`, result key `audio_file.url`.
- One bed per shot; they replace the clips' native audio entirely.

## Step 6 — Score (music.py / music_options.py)

- `fal-ai/elevenlabs/music` with `composition_plan` ONLY — passing `music_length_ms`
  together with a plan is a validation error; section durations define the length.
- 5 sections × 60000ms mirroring the acts; each needs `section_name`,
  `positive_local_styles`, `negative_local_styles`, `duration_ms`, `lines: []`.
  Global negatives: vocals/singing/electronic/edm/pop/rock/drums/synth.
- For "the opening isn't right", generate alternates by changing ONLY section 1's
  styles (solo cello / airy high strings / french horn all worked as hooks) and
  audition 60s cuts over voice+bed (audition.py) before rebuilding.

## Step 7 — Assembly (assemble.py)

Video:
- Hook cold-open (proven on BESPIN): shot 1 plays clean (fade-in only, no title,
  no narration) and the opening title lands on shot 2 (`TITLE_SHOT=2` env). The
  hook is the film's money shot — a breach/attack/reveal — so the film opens on
  action, not branding.
- Per shot: video-only, ALL segments re-encoded to identical params (libx264 crf 16,
  `-r 24`, yuv420p) — NEVER stream-copy H3 clips into the concat (see gotcha 15).
  Shot TITLE_SHOT gets the title (Pillow PNG overlay), last shot end card + `fade=t=out`.
- Title-card overlay MUST use `loop=loop=-1:size=1:start=0,fps=24,format=rgba` BEFORE
  `fade=...:alpha=1` (a single PNG frame is at t=0 → fades evaluate at t=0 → invisible),
  and `overlay=...:eof_action=endall` (else the encode never terminates).
- Concat with the concat demuxer (`-c copy`).

Audio (sequential FILE passes — never one giant filtergraph):
1. Per-clip SFX: two-pass LINEAR normalize to I=-23 (measure with
   `loudnorm=print_format=json`, apply `volume={gain}dB,alimiter=level=false:limit=0.95`),
   then concat trimmed to each clip's exact duration → `sfxbed.wav`.
2. Narration master: concat of `anullsrc` silence gaps + narration segments at
   `shot_start + 0.6s`; upmix mono with `pan=stereo|c0=c0|c1=c0` (NOT aformat — it
   attenuates −3 dB).
3. `bed.wav` = sfx + score summed via `amerge=inputs=2,pan=stereo|c0=c0+c2|c1=c1+c3`
   (NEVER amix — it applies hidden renormalization that ate the narration).
   Targets: sfx mean ≈ −23 dB, score mean ≈ −25 dB.
4. `ducked.wav` = `sidechaincompress=threshold=0.05:ratio=7:attack=120:release=900:level_sc=1.5`
   (bed ducked under narration).
5. Sum ducked + narration (amerge+pan); narration gain `g_narr = −10 − narr_max`
   (user iterated: −1 → −4 → −7 → −10; −10 = "voice sits in the mix").
6. Master: measure integrated LUFS, apply LINEAR gain to −15, `alimiter=limit=0.9`.
   Single-pass loudnorm is DYNAMIC — it pumps quiet sections up; never use it.
- Mux with `-c:v copy`.

## Step 8 — Captions (captions.py)

- Render each narration line as a transparent PNG (Arial 50px, white, black shadow,
  bottom-centered; wrap to 2 lines at the punctuation nearest the middle).
- Overlay each with `enable='between(t,start,end)'` in ONE re-encode pass
  (`h264_videotoolbox -b:v 24M` for speed), mux existing audio master.

## Step 9 — Twitter cut (twitter.py)

- Re-encode shot 1 WITHOUT the fade-from-black; title alpha from t=0 (~0.4s fade).
  Twitter shows frame 0 as the preview — a black frame kills click-through.
- If the hook's money shot lands mid-clip, set `HOOK_IN=<sec>` to start the hook at
  that frame (frame 0 = the breach/reveal). twitter.py trims the audio master by the
  same offset so the whole film stays in sync.
- Re-concat + mux. Keep the cinematic fade in the main final.

## Step 10 — Auditions

- Voice: 2–3 voices × 2 representative lines, same settings, into `auditions/`.
- Music: full-length alternates + 60s video cuts with voice+bed at identical gains,
  so comparisons are apples-to-apples.

## Gotcha checklist (every bug we hit — verify before shipping)

1. MiniMax native audio contains per-clip generated music → jarring switches at cuts.
   Mute it; build score + SFX + narration separately.
2. Fal `fal-ai/elevenlabs/sound-effects` broken (deprecated model id).
3. `music_length_ms` + `composition_plan` mutually exclusive.
4. ffmpeg build lacks drawtext/subtitles → Pillow PNG overlays.
5. Single-frame PNG + fade = forever transparent → loop+fps trick.
6. overlay without eof_action/end or -t = infinite encode.
7. amix hidden attenuation → amerge+pan sums.
8. Single-pass loudnorm dynamic pumping → two-pass linear.
9. Mono→stereo aformat −3 dB → pan upmix.
10. One giant filtergraph ate the narration → sequential file passes.
11. Per-clip SFX loudness varies → normalize per clip, not globally.
12. Black first frame on social previews → Twitter cut without fade-in.
13. Narration longer than its clip → probe and trim text or speed.
14. Regen'd clips to fix mix issues → wasted money; fix in assembly.
15. H3 native clips have timebase 1/24000; libx264 re-encodes 1/12288. Mixing them in a
    `-c copy` concat corrupts the timeline (247s of segments → 454s output). Re-encode
    every segment to uniform params before concat.
16. Hook clip's money shot often lands mid-clip → frame 0 of the Twitter cut shows empty
    clouds. Probe frames, set HOOK_IN to the breach/reveal moment.

## Taste targets (final approved mix)

- Narration window ≈ −17..−20 dB mean; bed gaps ≈ −20..−24; integrated −15 LUFS.
- Voice clearly on top during lines (bed ducks ~9 dB) but sitting IN the mix.
- Score is the only continuous music; SFX beds carry place; silence is allowed.
