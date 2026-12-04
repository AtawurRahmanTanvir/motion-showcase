# Video automation runbook (copy-paste order)

All paths absolute. `T = C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools`, projects in
`C:\Users\Ahmad\.kiro\crew\workspace\videos\<name>`.

## A. Stickman history (60 s, ~20 min)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File $T\scaffold.ps1 -Format stickman -Name <name>
# edit <proj>\script.json (6-8 segments, hook first, ~160 words, rate +15%)
python $T\tts.py <proj>\script.json --out <proj>\assets
python $T\words.py <proj>\assets\timing.json
python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out <proj>\assets --duration <len+1> --mood epic
python $T\get_image.py "<real place>" --out <proj>\assets --name photo1      # optional real photo board
# edit <proj>\index.html: boards, Stick figures/armies, HFW.camera keys, GSAP pops keyed to words
powershell -NoProfile -ExecutionPolicy Bypass -File $T\finish.ps1 -Project <proj>
node $T\thumbnail.mjs --project <proj> --at <s> --words "<2-4 WORDS>" --big "<year>" --side right
```

## B. 3D how it works (30-45 s, ~25 min)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File $T\scaffold.ps1 -Format 3d -Name how-<x>-works
# script.json: hook + one segment per stage + payoff, rate +5%
python $T\tts.py ... ; python $T\words.py ... ; make_audio.py --mood dark
# index.html: replace BUILD THE MACHINE + camera keys + labels + renderAt per-part motion
powershell -NoProfile -ExecutionPolicy Bypass -File $T\finish.ps1 -Project <proj>
```

## C. AI news (45-60 s, ~20 min)
```powershell
cd C:\Users\Ahmad\.kiro\crew\skills\ai-news-video\tools
python news_pipeline.py --list
python news_pipeline.py --pick <N> --name ai-news-<slug>
# the pipeline already made index.html (from index-auto.html) and a TODO script.json for THIS paper.
# Do NOT copy templates again (two roots = check error). Copy manually only if you skipped the pipeline.
# script.json ONLY from <proj>\source\facts.md. Length: words = target seconds x 2.4 (45 s ~ 110 words, 60 s ~ 145).
# Run tts.py, measure, cut once if long. Then words.py, make_audio.py --mood dark --duration <root duration>
# index.html: follow the RE-POINT header comment (every cue word from words.py, or HFW.cue throws)
powershell -NoProfile -ExecutionPolicy Bypass -File $T\finish.ps1 -Project <proj>
```

## D. Vertical short (20-30 s, ~10 min)
Copy `C:\Users\Ahmad\.kiro\crew\skills\video-automation\template-vertical\index.html`, 1080x1920 boards, `rate +18%`,
captions at `top:1250px`. Thumbnail with `--vertical`.

## E. Map / places
See `C:\Users\Ahmad\.kiro\crew\skills\map-video\SKILL.md` (bake takes ~14 min per 60 s; start it first, build the rest meanwhile).

## Always
1. Read the contact sheets `finish.ps1` prints. Fix, run again (2 rounds is normal). Even spacing can miss key
   moments: pass `-At` with the cue times from `words.py` (arrow draw-ons, zooms, counters, the end card).
1b. Music: run `make_audio.py --duration <root data-duration>` (the voice total `tts.py` prints, rounded the same way)
   and give the music clip that SAME `data-duration`. Longer music trips `clip_ends_past_root_duration`, shorter trips
   `clip_media_fit`; equal satisfies both.
1c. A cue word that does not exist silently falls back to the segment START (`HFW.cue` throws, the 3D template's
   `cue()` does not). Always pick cue words from `words.py` output.
2. Deliver `renders\<name>-share.mp4` + thumbnail + title (formula in SKILL.md 3f).
3. Sound: aim -16 LUFS, peak <= -1 dB. Say it was measured, not heard.
