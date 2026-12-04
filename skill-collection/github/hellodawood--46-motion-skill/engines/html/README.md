# The seek(F) HTML engine (`engines/html/`)

A film is one web page that can draw any frame on request. Use it for launch films, product promos, remakes of a reference, text and UI motion. The step-by-step use is in `playbooks/launch-film.md` and `playbooks/remake.md`; this file is the reference. Setup and environment variables: `setup.md`. Words: `notes/glossary.md`.

## Files

| File | Role |
|---|---|
| `index.html` | The stage template: size, `window.FPS`, `window.LAST_FRAME`, `BRAND` tokens, fonts to wait for, the shot list. Copy it into each film folder. |
| `core.js` | The helpers and the frame registry (table below). Served from the engine if the film folder has no copy. Film code never goes here. |
| `shots/demo.js` | A 4 s two-shot demo (invented brand "Northwind"). It shows snap-settle, the headline build, a slot roll, an accelerating exit into a cut, a shot that arrives already moving, typing, a click, and a never-frozen camera push. Delete it when your first shot exists. |
| `render.mjs` | Renders `frames` (stills), `compare` (stills plus a sheet against the reference), `full`, and `determinism` (sequence against solo). Motion blur, workers, the track gate, the disk check, and `frames/_meta.json`. |
| `mb.py` | The motion-blur helper process: `DIFF` (how much a frame changed) and `AVG` (average the subframes, then delete them). |
| `encode.py` | Frames to H.264 MP4: BT.709 colour, frame count checked, audio padded or trimmed to the exact length, never `-shortest`. Optional film finish. |
| `finish.py` | Film finish per frame: halation, a 1 px colour fringe (edge-clamped), vignette, fresh grain. Presets `ui` and `cinema`. |
| `compare.py` | Contact sheet with reference, ours, and a 50 % overlay per row. |
| `sync.py` | Side-by-side (or stacked) MP4 of reference and render, frame-locked, with your mix. |
| `sheet.py` | Labelled grid of frames, from a folder or straight from an MP4 (exact frames). |
| `audio_data.py` | Per-frame loudness (`window.RMS`) and three bands (`window.BANDS`) into `data/audio.js`, to drive waveforms and light. |

## The page contract (break one and renders stop matching)

1. **Every frame is a pure function of F.** No timers, no `Date`, no `Math.random` (use `hash(i)`), no CSS transitions or `@keyframes`, no state carried from one frame to the next. *Why:* the screenshot does not wait for wall-clock time, and frame 900 rendered alone must equal frame 900 inside a full render. *Check:* `render.mjs determinism 10,50,90` renders each frame after its two neighbours in one page and alone in a fresh page, then compares the PNGs byte for byte. TESTED: PASS on the demo. One run flagged its first frame once and 4 re-runs passed. The cause was not found; web fonts loading over the network are the suspect, so use local font files for final renders.
2. **Every value is continuous in F.** Never `Math.floor` on motion. Subframes (F + 0.25) and 60 fps masters need it.
3. **`window.ready` is set only after `document.fonts` and every image in `EXTRA_IMGS` have loaded.** *Failure:* text measured before the web font arrived came out at fallback-font widths. A bubble's text was cut off and words collided.
4. **Hard cuts sit on whole frames.** `SHOT()` refuses a fractional `f0`, and `seekSub` keeps subframes inside the shot that owns F. *Failure:* a cut inside a frame's shutter window averaged into a grey half-and-half frame.
5. **Wrap each shot file in an IIFE** (`(() => { ... })();`). All shot files share one global scope. A second top-level `const` stops the page, `window.ready` never comes, and the render waits for its 180 s timeout. The renderer prints the `PAGE ERROR` lines: read them first.
6. **Moving positions go in `transform: translate()` with fractional pixels, never `left`/`top`.** `left`/`top` snap to whole pixels. *Failure, MEASURED:* a phone on a slow drift stepped 0.8 / 2.9 px on alternate frames. After the switch, the jerky steps in that range went from 28 to 0. `A(x, y, w, h, style, inner, tf)` does this for you. Put extra transforms in `tf`, never as `transform:` inside the style.
7. **No SVG `<text>` under a scaling camera.** Chrome caches its layout at the zoom it first drew it. *Failure:* chart labels sat at the wrong heights only in sequence renders. They were moved to HTML text, then the sequence and solo renders matched to 0 px.
8. **Switch off `box-shadow`, `text-shadow` and `-webkit-box-reflect` before a camera scale above about 4x.** Chrome draws them at low resolution and they tile into blocks. Big soft glows are radial-gradient divs: a large blurred box-shadow showed tile seams.
9. **Break headline lines by hand (`white-space: nowrap` per line).** *Failure, TESTED in this build:* the swapped word's slot narrowed while the line was wrapping, so "for" jumped up a line on one frame. motion_scan reported it as a one-frame kink.
10. **3D in CSS:** `perspective` on a parent, `transform-style: preserve-3d` on the moving group. A tilted card looks flat when the perspective distance is too large (1400 px gives a mild tilt; smaller is stronger). WebGL inside a page: render with `GPU=swiftshader` or `GPU=gpu`, and create the context with `preserveDrawingBuffer: true`, or the screenshot can catch an empty canvas.

## Helpers in `core.js`

| Helper | Use | Numbers |
|---|---|---|
| `SS(n)`, `ss(F, f0)` | snap-settle entrance (n in 30 fps frames; `ss` converts from film frames) | MEASURED: 0.39, 0.52, 0.63, 0.71, 0.77, 0.82, 0.86; within 1 px after ~14 frames |
| `SSN(n, N)` | the same curve forced to land exactly on frame N | RULE OF THUMB: N <= 12 (400 ms) |
| `snapE(n, eps)` | the same curve with the last fraction dropped, so a landed thing is exactly still | eps 0.002 |
| `EX(n, N, g)` | accelerating exit into a cut | MEASURED: ~1.5x per frame (a tail of 3, 4, 5, 8, 12, 18, 32 px) |
| `LS(n)` | leave rest with continuous speed (accelerate, then a 0.78 tail) | handing over at a fixed 54 % jolted the speed ~3x in one frame |
| `SL(n, N, a)` | slam into a beat: reach `a` (0.9-0.94) on the beat, then settle | |
| `whip(N, na, g, dec)` | a camera move between two holds as a velocity table; `.peak` = the fastest frame (cut or swap content there) | na 7, g 1.5, dec 0.8 |
| `app(F, f0, k)` | arrive fast, land soft: k of the remaining distance per frame | RULE OF THUMB: k 0.12-0.19 |
| `geo(n, N, r)` | geometric fade (each frame's change r times the last) for fades into black | MEASURED failure: an eased cubic fade from a bright frame jumped 1.3, 4.9, 12 in two frames |
| `kf(F, keys, ease)` | piecewise keyframes: for on/off values only | |
| `sk(F, keys)` | monotone cubic spline through keys: no overshoot, no stop at every key. Use it for all motion tables. | MEASURED: a remake went from 51 jerky steps to 17 after switching from piecewise-linear keys |
| `samples`, `tr(F, key)` | measured per-frame arrays and reference tracks (`window.TR`) | run the track gate first |
| `A(...)`, `camera(...)`, `push(z, fx, fy)` | fractional placement; one camera wrapper; push about a focus point | |
| `zoomFor(screenW, worldW)` | zoom for a morph = on-screen width / world width, on the SAME curve as the size | two separate curves made the zoom "pump" |
| `headline(F, f0, words)` | headline build: final layout, words pop on at their offsets and fade in over 2 frames | MEASURED offsets: +0, +3, +7, +10, +13, +17, +20 |
| `slotRoll(F, f0, old, new, {font, ls})` | word swap: old word out -1, -4, -8, -16, -32 px over 5 frames; new word +44, +20, 0; blur abs(offset)/14. Pass `font` and `ls` (letter-spacing) so the slot's width eases instead of jumping | MEASURED |
| `typed(F, f0, text)` | typing with a caret | MEASURED: ~1.4 characters per 30 fps frame; a tick sound on ~70 % of the frames that add one |
| `letterFlash(...)` | the newest 2-3 letters in the accent colour, rising 76 px on snap-settle | MEASURED |
| `washStyle(...)` | a colour band crossing a wordmark | MEASURED: ~8 frames per 5 letters |
| `spinIn(F, f0)` | logo spin-in: -90 degrees, a 26 degree jump on frame 2, decaying while scaling 1.96 to 1 | MEASURED to frame 10 (-15 deg); the tail to 0 at frame 20 is a geometric continuation (RULE OF THUMB) |
| `flyIn(F, f0)` | window fly-in from a CLOSE start pose (+150 x, +300 y, rotateX 58, rotateY -28, scale 0.82, perspective 1600) | MEASURED progress per frame: 0, .3, .7, .9, .97, 1; stagger windows 3-4 frames. A far-away start pose reads as popping in late. |
| `clickScale`, `bubbleScale` | click squash 17 % (4 frames down, 5 up); chat bubble 0.47, 0.86, 1 over 4 frames | MEASURED |
| `rms`, `bands`, `words`, `syncLine`, `liveWave` | sound-driven data (see `audio_data.py`, `tools/transcribe.py`) | the newest word blurs 8 px to 0 over 2 frames |
| `mark(px, src, fill)`, `cursor(x, y, s, rot, blur)` | the official logo as a mask; a macOS-style arrow cursor that lives in scene space | |
| `GRAIN`, `dirBlur`, `blurCss`, `textW(t, font, ls)`, `fitPx` | texture, directional blur, text measurement (only after fonts load; pass the letter-spacing) | |
| `window.SPEED(F)` (yours) to `window.SUBN(F)` | define your fastest on-screen speed and the renderer picks the motion-blur sample count from it | see below |

## Motion blur (`MB=1`)

Each output frame averages subframes across the shutter (`SHUTTER`, default 0.5 of a frame; `SHUTTER_MODE=trail` puts it before F). The sample count N is chosen per frame:
- **Best: your page defines `window.SPEED(F)`**, the fastest on-screen speed in px per frame (camera, every moving layer, a scrolling thread). Then N = 1 below 8 px/frame (crisp), else enough that copies sit at most 1.5 px apart, up to 64. *Failure, MEASURED:* 16 samples on a ~150 px/frame whip put copies ~9 px apart and read as stacked duplicates ("SSSSaaaa"). In a chat scene, sample counts came from the camera only and missed a thread scrolling ~200 px/frame, which left ghost copies of the whole thread.
- **Fallback:** a pixel-difference guess. 4 samples, or 16 when the frame changes by more than 8 grey levels at 192x108. `JOIN=a-b` ranges get 32 and `HI=a-b` ranges get 64.
- Thin type at speed: a 90 degree shutter (`SHUTTER=0.25`) instead of 180. A critic counted 6-8 ghost bands on fast type at 180.

TESTED: `MB=1 WORKERS=2` on the demo. N ran 1 (holds), 7-48 (the exit) and 64 (the cut frames).

## Workers

`WORKERS=4` splits the frame list into 4 contiguous chunks, **one browser process each**. Pages inside one browser share its compositor and capture one at a time. MEASURED: ~65 subframes per minute with 8 pages in one browser, ~450 per minute with one browser per worker. Frame capture goes through the browser's debugging protocol with `optimizeForSpeed`. MEASURED: 198 ms against 644 ms per frame with Playwright's screenshot on a heavy frame. At a device scale other than 1 (`DSF=2`, 4K stills) that capture still came out 1920x1080 (TESTED), so those frames use Playwright's screenshot.

## Encoding

```bash
python3 $SKILL/engines/html/encode.py my-film            # my-film.mp4
TUNE=animation FINISH=ui CRF=18 python3 .../encode.py x   # flat UI tune, grain + vignette, a smaller file
```
- **fps and the frame range come from `frames/_meta.json`**, which `render.mjs full` writes. An MP4 at the wrong fps plays at the wrong speed. Stale frames from a longer cut used to end up in the film; now only 0..LAST is read, and a missing frame stops the encode.
- **Colour:** RGB to BT.709 limited range and tagged BT.709. The default conversion uses the older BT.601 matrix and HD players then shift the colours slightly.
- **Audio:** `audio/mix.wav` is padded or trimmed in numpy to exactly N / fps seconds, then muxed. **Never `-shortest`.** With AAC it dropped the last frames of the video. TESTED: a 3.2 s mix under a 4.0 s film was padded, and ffprobe read 120 frames and 4.000 s of audio.
- After writing, ffprobe counts the decoded frames and the script exits 1 on a mismatch.
- **A short review clip:** render a range into its own folder and encode only that range, with its own slice of the sound: `MB=1 FRAMES=clip node $SKILL/engines/html/render.mjs full 360 480`, then `FRAMES=clip RANGE=360-480 python3 $SKILL/engines/html/encode.py clip-snap`.
- **Re-mux after a late audio change** (`ffmpeg -i film.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy ...`). *Failure:* a sound process rewrote `mix.wav` while the encode was reading it, and the film shipped with a torn track. After a re-mux, the muxed track against `mix.wav` measured correlation 0.9996 at lag 0.

## Film finish (`finish.py`, `FINISH=ui|cinema`)

Applied per frame on float arrays, in this order:
1. Halation (cinema only): luma above 0.72, tinted (1, .42, .18), blurred at quarter size (radius 18), added at 0.16.
2. Colour fringe (cinema only): red 1 px right, blue 1 px left, **edge-clamped**. `np.roll` wraps the last column onto the first and draws a coloured line down both frame edges.
3. Vignette: corners at 65 % (cinema) or 88 % (ui).
4. **Fresh grain every frame**, seeded by the frame number, weighted to the midtones. A fixed bank of 10 grain patterns loops and reads as a static overlay.

RULE OF THUMB: if you can spot the finish in a single still, it is too strong. UI films get vignette and grain only.

## Reference work

`tools/extract_ref.py ref.mp4` writes `ref/full/f0000.jpg ...` at the reference's own fps and `ref/audio.wav`, then prints fps, frame count and size. Set `window.FPS` to that fps: 30000/1001 is not 30, and a 30 fps page drifts one frame every 33 s against a 29.97 reference. Then:
- `TAG=s1 node .../render.mjs compare 16,40,64` gives `out/cmp/sheet_s1.jpg` (reference, ours, overlay).
- `python3 .../sync.py` gives `out/side-by-side.mp4`; `LAYOUT=stacked` gives the 1920x2160 sync check with frame numbers.

TESTED on the demo used as its own reference: extraction (120 frames, 30/1), compare sheet, both sync layouts.
