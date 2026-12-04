# Tools: the gates and the measuring kits

Numbers catch what a still frame hides: one-frame flashes, frozen frames, speed kinks, bad measurements, dead holds, a mix you cannot hear. Every tool here is a small Python script (numpy and Pillow only) or a Node script, with no other packages. Each one prints what it can and cannot see.

In every command, `$SKILL` is the folder this skill lives in (`export SKILL=~/.claude/skills/46-motion-skill`, see `setup.md`). Run tools from your film folder.

## Which kit do I use?

| You are | Use | Why |
|---|---|---|
| Checking any film you rendered (original, fly-over, screenshot clip) | `tools/*.py` (the gates below) | They read a folder of frames or the MP4, work with stripped ffmpeg builds, and know nothing about a reference |
| Remaking a reference frame for frame | `tools/remake/*.py` | They read `ref/full/` next to your `frames/`, compare against the reference, skip what the reference also does, and handle a 60 fps master of a 30 fps reference (`--ratio 2`) |
| Making or checking the sound | `tools/sound/*.py` | Copy them into `my-film/audio/` (`cp $SKILL/tools/sound/*.py my-film/audio/`); they import each other and write next to themselves |

Some names exist in both `tools/` and `tools/remake/` (`validate_tracks.py`, `flash_scan.py`, `cuts.py`). They do the same job with different inputs: the general one reads `data/tracks.js` or any frames folder or MP4; the remake one reads `measure/*.json`, compares with the reference, and takes reference frame numbers. `engines/html/render.mjs full` calls `tools/validate_tracks.py data/tracks.js` by itself before every full render.

## The gates (`tools/`)

Every tool reads a folder of `fNNNN.png|jpg` frames or an MP4 (decoded through PNG, so stripped builds work). Each prints what it can and cannot see.

Every script prints its usage with `--help`, or when a required argument is missing, and exits 2. A gate that finds no frames or no tracks exits 1 with `no frames found` (or `no tracks`); it never prints PASS for something it did not see.

| Tool | What it catches | Thresholds | The failure behind it |
|---|---|---|---|
| `validate_tracks.py [data/tracks.js] [--tol k=a,b] [--cuts] [--allow] [--fix]` | one-frame outliers in measured tracks (far from both neighbours while they agree), and bad first/last reads (against a straight line through the next two) | tol 40 per component by default; scales ~0.02 | every "random lag" in a remake was ONE wrong measurement (a logo x=4 on one frame, a text top on another). `render.mjs full` refuses to render while it fails. Never smooth a track with a generic curve: fix single bad reads. |
| `flash_scan.py FRAMES [--ref] [--cuts] [--skip a-b]` | an element that jumps away for one frame and comes back, per cell of an 8x8 grid | score > 6 grey levels (RULE OF THUMB) | a strobing element on a strike scored 12.5 (MEASURED). Limits, TESTED: whips over ~50 px/frame give false flashes (scores 27-40) because neighbouring frames never agree, so `--skip` them and check by eye. Spinning odometer digits score in their own cell. |
| `dead_scan.py FRAMES [F0 F1] [--fps] [--hold-ok]` | nothing moving for more than 1 s (frames 10 apart, under 0.35 grey levels at 480x270) | 1 s (house rule) | dead holds read as "the film stopped". Small changes (one row mounting) can sit under the threshold: look at every reported run. |
| `motion_scan.py FRAMES\|film.mp4 [--fps] [--cuts] [--hold-ok]` | FAIL: frozen runs (3+ frames under 0.02 = identical after encoding), jumps (over 25 not on a cut), one-frame speed spikes/dips (over 2.2x both neighbours). WARN: near-still runs (under 0.2), static holds over 1.5 s. Also prints cut candidates. | as listed | one remake went from 30 frozen runs and 51 jerky steps to 0 and 17 (MEASURED, counted with a stricter consecutive-ratio rule). This build's scan only fails ONE-frame spikes, because a steady 1.5x-per-frame acceleration out of a hold (the whip) is intended. |
| `flow_check.py FRAMES [--step 2]` | the IMAGE cross-check of a glide: speed dips over 4 % / 0.6 px, runs of zoom-in steps, on one row of the frame | | built for the fly-over's "never dips, never zooms in" rule. TESTED limit: on a page that is mostly blank between pieces, a card standing up through the measured row flags a dip (the demo, 3.1-3.3 s), and so does a product video playing in a card on that row (the demo, 1.67-2.23 s), while `cam_check.mjs` passes. Use cam_check as the gate and this as a cross-check. |
| `track.py F0 F1 [--ref] [--down]` | a reference camera (scale and translation per frame) from patch matching | patches with texture only; 3 rounds of outlier rejection | below 1080p the numbers are noise. Track each shot separately ('nomatch' on cuts and blank frames, TESTED). |
| `cursor.py F0 F1 TF TX TY [--cam]` | a cursor tip on any background (dark body and light outline maps) | keep score > 0.8 | the cursor lives in scene space: under a zoom its size follows the camera, so the template is scaled by the tracked camera |
| `gradedge.py F0-F1` | a soft colour-field edge: height and softness per column | | a premium colour field is a ramp under a soft wavy edge (sigma ~60-70 px at 1080p) whose crests drift a few px per frame; a static gradient reads as cheap |
| `cuts.py FRAMES\|video` | hard cuts: d over 10 and over 2.5x the local median | | check every cut by eye on its frame +-1. TESTED limit: a cut in the middle of a whip pair is not detected (the demo's f60). |
| `extract_ref.py ref.mp4` | every frame at native fps, the audio, a warning below 1080p | | see `engines/html/README.md`, "Reference work" |
| `audio_analyze.py AUDIO [--fps]` | loudness arc, onsets and low-band hits as frames, tempo, beat grid, voice share | | storyboard on the sound: cuts and hits land on onsets and beats. A sidechain-ducked mix fooled the onset phase by 20-35 ms; measure on the drum stem or with a matched filter when you can. TESTED: 119.7 BPM found for a 120 BPM test pulse. |
| `loudness.py FILE` | integrated LUFS and true peak, PASS/FAIL against -14 / -1 | | says which method it used (ebur128, loudnorm, or numpy APPROX); LUFS NOT CHECKED if none worked |
| `cue_plot.py AUDIO CUES.json [--loudest T]` | loudness picture with every cue, plus: each cue is an audible event (+3 dB over the 0.5 s before), the loudest moment is where it should be, the start is quiet, no hiss-like bed between cues | flatness over 0.45 and level over -55 dB = hiss | the director rejected a constant air bed; a mix's de-esser, ducks and EQ silently disappeared after a script edit (a slice-replace deleted every block appended above one line: after any slice-replace of a script, grep that each named step still exists) |
| `transcribe.py AUDIO [--fps]` | word times into `data/words.js` (needs `pip install faster-whisper`) | islands split on gaps over 0.35 s | Whisper word times drifted up to ~0.8 s across long pauses (MEASURED), so each speech island is transcribed on its own. NOT TESTED in this build (not installed here). |
| `imgdiff.py A B [--save]` | how different two images or two frame folders are | 0 = identical | after an edit that should change nothing, render the same frames before and after: any difference above 0 means the picture changed |
| `framesrc.py` | shared frame loader (folders or MP4, ranges) | | |

**What no tool can see:** lag, float, rhythm, whether it "feels cheap", and the sound. Stills and numbers are not a watch. Report every result with the tool that produced it, and end with one line on what nobody has checked yet ("stills and scans only; nobody has watched it at speed with sound").

## The remake kit (`tools/remake/`)

All in `tools/remake/`, numpy + Pillow only. Run them from the film folder as `python3 $SKILL/tools/remake/<tool>.py`. REF frames default to `ref/full`, your frames to `frames`. Each writes to `measure/` or `out/`.

| Tool | Measures or makes | Can it see the thing? |
|---|---|---|
| `cuts.py DIR FPS` | cut candidates, weak candidates, holds, stepping; `measure/diff.npy` | Finds candidates; only your eyes decide cuts |
| `around.py OUT DIR F...` | sheet of f-2..f+2 around each frame | Yes, for cuts |
| `camera.py F0 F1 [--mask] [--anchor] [--work]` | per-frame zoom and pan of a shot | Yes on textured backgrounds; no on flat ones (use bbox) |
| `bbox.py NAME F0 F1 --box [--color]` | element box per frame | Yes if the search box holds only that element |
| `tmatch.py NAME ANCHOR BOX F0 F1` | template position and size per frame | Yes for elements that keep their look |
| `cursor_tip.py NAME F0 F1 X Y` | cursor tip per frame | Yes on clear backgrounds; check by eye near black text |
| `blur_sigma.py SHARP F0 F1` | blur sigma and direction per frame | Yes within one shot's content |
| `fit_move.py TRACK IDX F_REST F_END` | one move's curve: a, r (arrival) or g (exit) | Numbers only: confirm on a stacked sheet |
| `validate_tracks.py FILES` | outliers, bad ends, gaps; exit 1 blocks the render | Yes, numerically |
| `audio_grid.py WAV FPS [--side]` | tempo, phase, onsets as frames, loudness | Timing yes; what each sound is, no |
| `stack.py OUT F0 F1 [--n or --step] [--blend]` | REF over ours sheets with onion skin | Yes, for positions; not for motion between the frames shown |
| `gate.py --cuts ... [--ratio]` | cut offsets; per-shot lag and correlation | Yes, for timing; not for looks |
| `flash_scan.py DIR --ref --cuts` | one-frame flashes per grid cell | Yes, numerically |
| `scan.py DIR --ref --cuts` | frozen runs, jerky steps, jumps, stepping | Yes, numerically; not feel |
| `brand_scan.py DIR HEXES` | leftover REF colours per frame | Colours only; logos and words need eyes |
| `side_by_side.py OUT --fps [--layout] [--ratio] [--audio]` | side-by-side or stacked comparison MP4 | It is the thing a person watches |

What no tool here can see: lag, float and rhythm at full speed; whether the sound feels right; whether the film looks expensive. Those need a person watching the side-by-side with sound (`playbooks/remake.md` R52).

---

## The sound kit (`tools/sound/`)

Copy the kit into `my-film/audio/` and run it from there. Full method: `playbooks/sound-design.md`. Requirements: Python 3 with numpy, Pillow for the plot, ffmpeg to read mp3 files (or set `FFMPEG=/path/to/ffmpeg`).

| Script | What it does |
|---|---|
| `sound_tools.py` | Shared helpers: read and write audio, zero-phase filters, place an effect by its onset or its peak, equal-power pan, one shared room, BS.1770 loudness, true peak, a look-ahead peak limiter, the master chain, low-end analysis, loops that wrap, voice ducking and the voice margin. Every other script imports it |
| `find_drop.py MUSIC PLANNED_S [BPM]` | Where the drop kick really is, to 10 ms, how quiet the low end was in the 150 ms before it, and the file's beat grid |
| `beatmap.py BPM PHASE FPS DUR [t:name ...]` | The beat grid as a table in seconds and frames, and how far each picture event sits from its nearest beat |
| `screen_sfx.py FILES` | Length, rise time, energy under 150 Hz and over 6 kHz, the anchor to use (onset or peak) and a verdict, before anyone listens |
| `key_of.py MUSIC [EFFECT]` | The notes the music uses, and the resample factor that moves a tonal effect onto one of them |
| `mix.py` | The music-led mix. Edit only its CONFIG block. Writes `mix.wav`, `music_only.wav`, `stems/sfx.wav` and `cues.json` |
| `check_mix.py [--effects-only]` | Six checks for a mix you cannot hear (loudness, cue timing, climax margin, gaps, drop, a plot). PASS or FAIL per check |
| `eleven.py` | ElevenLabs effects, music plans and voice, one call at a time. Dry run unless you pass `--yes`: it costs money, so ask first. Key from `ELEVENLABS_API_KEY`, never printed |
| `kokoro_vo.py` | Free local voice-over with Kokoro-82M (Apache-2.0), with a pitch audit of the voices |
