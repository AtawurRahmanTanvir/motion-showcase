# Rendering & QA checklist

Render defaults: **1080×1920, 9:16, 30 fps, H.264 + AAC, 48 kHz.**

## Render

```bash
npx remotion render src/index.ts <Comp> <project>/render/video.mp4 --codec h264 --crf 16

ffmpeg -y -i <project>/render/video.mp4 -i <project>/audio/mix.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 \
  <project>/render/final.mp4
```

Set a big temp dir first (Remotion bundles `public/` into TEMP every render):

- macOS/Linux: `export TEMP=/path/big-drive/remotion-tmp TMP=/path/big-drive/remotion-tmp`
- Windows PowerShell: `$env:TEMP="D:\remotion-tmp"; $env:TMP="D:\remotion-tmp"`

## Validation (every check, no skipping)

```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration -of json <project>/render/final.mp4
ffmpeg -i <project>/render/final.mp4 -map 0:a:0 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
```

| # | Check | Pass condition |
|---|---|---|
| 1 | Video codec | H.264 (h264) |
| 2 | Audio codec | AAC |
| 3 | Resolution | 1080×1920 |
| 4 | Frame rate | 30 fps |
| 5 | Duration | within ±0.1 s of `timings.json.totalSeconds` |
| 6 | Audio stream present | 1 audio stream, 48 kHz, non-silent (mean > −60 dB) |
| 7 | A/V sync | narration beats match picture (spot-check ≥3 beats) |
| 8 | Frame QA | `templates/scripts/short_qa.py` finds no blocking black/white/frozen/pop frames (planned flashes/crossfades excluded via shots.json) |
| 9 | Loudness | ~−14 LUFS integrated, peak ≤ −1 dBTP |
| 10 | Subtitles | first cue of every scene legible, above the UI band, inside margins |
| 11 | Character consistency | same character across shots matches the spec (side-by-side sheet) |
| 12 | Narration completeness | every scene has a validated take, total voice length matches |

```bash
# frame-by-frame QA (needs numpy + Pillow)
python3 templates/scripts/short_qa.py <project>/render/final.mp4 out/qa shots.json
```

`shots.json` is `[{"id":1,"a":0,"b":130}, ...]` plus optional
`{"flash":[a,b], "xfade":[[a,b], ...]}` so planned flashes/fades are not
reported as white/black errors.

## The honesty rule

Do not claim a video is complete unless:

1. `final.mp4` actually exists,
2. ffprobe confirms the specs above,
3. `short_qa.py` ran and its blocking findings were fixed or explained.

A render that "should work" is not a render. A missing check is an unfinished
video.
