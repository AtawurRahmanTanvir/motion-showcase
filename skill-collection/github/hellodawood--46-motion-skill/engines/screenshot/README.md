# The screenshot-to-motion engine (`engines/screenshot/`)

A product screen (its HTML or a PNG) is cut into pieces, then animated in one of three templates: `ui2d` (count-ups, chart draws, rows dropping in, whip cameras), `glide` (the screen as a 3D page with lifts and one strike to flat) and `explode` (real layers floating in depth that slam back on a beat). This file is the reference for the packaged code. The method, the story of each template, the failures and the prompt are in `playbooks/screenshot-to-motion.md`.

## Getting pieces

**From HTML (`cut.mjs` + `cut.json`)**: the cleanest source. It renders the screen at `scale` 2 and writes `pieces/`:
- `base.png` (everything) and `base_empty.png` (every piece hidden: the floor).
- Each piece alone on a transparent background. A piece's child pieces are hidden in it, so a card image is its frame and its rows are separate pieces.
- `pieces.json`: boxes in layout px.
- For `"number": true` pieces: each character's box (from a text Range), the baseline (a zero-size inline-block probe sits exactly on it), and **glyph sprites**: every digit and symbol rendered in the piece's own font, size and colour, then captured. A rolling odometer then matches the real pixels without shipping the font.
- For `"chart": "<path selector>"`: the line sampled every 1 px along its length, in page coordinates.
- `hide` and `replace` handle privacy (remove or retype anything private before cutting).

*Failure, TESTED:* the computed `font` shorthand comes back **empty** when `font-variant-numeric` is set, and the glyph sprites rendered at the default 16 px. The cutter copies the longhand properties instead.

**From a PNG (`unmatte.py SHOT.png boxes.json`)**: when all you have is a screenshot.
- **Un-matting** against the flat page colour: for each pixel, the smallest opacity that can produce its colour as some colour over the background, then un-premultiplied. Over the same background a piece reproduces the screenshot exactly. MEASURED on a real dashboard capture: worst round trip 0.85/255 over 59 pieces; TESTED here: 0.00 on a clean PNG. Over a different colour, grey anti-aliased text shifts tone slightly, so keep the stage background equal to the page colour.
- `privacy` rectangles are painted out first, on every output.
- `--trace NAME #hex tol` finds a chart line's centre per pixel column.
- A lossy screenshot (WebP or JPEG) keeps its soft edges and ringing in every piece. Get a PNG of the real page if you can.
- Digits the screenshot does not contain are typeset in `font`. Fit that font first: render candidates, downscale like the capture, compare. MEASURED on one dashboard: the closest font scored a mean error of 5.7/255 against 11.1 for the runner-up.

Rule for every template: **at rest, show the real pixels.** Typeset digits only while they move, and cut back to the real piece on the frame the value lands.

## Running

```bash
cd my-film                                  # holds pieces/ and scene.js (copy a demo scene to start)
node $SKILL/engines/screenshot/render.mjs ui2d frames 0,26,150,342,479
node $SKILL/engines/screenshot/check.mjs ui2d          # numbers before a full render
WORKERS=4 node $SKILL/engines/screenshot/render.mjs ui2d full
python3 $SKILL/engines/html/encode.py countup
```
`render.mjs` serves your film folder first, then the template, then the engine, so a `scene.js` in your folder drives the template. `REF=1` draws the real screenshot under the same camera for rest-frame comparisons. `CAM='{"s":1,"cx":720,"cy":450}'` pins the camera.

## `ui2d`: Canvas 2D (`ui2d/ui2d.js`, `lib/ss.js`)

`scene.js` calls `SCENE({fps, frames, setup(api), camera(F), layers(F, api)})`. `layers` returns draw operations in base coordinates: `api.floor()`, `api.piece(name, {dx, dy, a, scale, clip})`, or custom `{draw(ctx), id, mx, my, speed}`.

`lib/ss.js` building blocks:
- **`track(framings, steps)`**: holds that creep, and whips between them. During a hold the camera creeps in, **anchored on one base point**, so the important thing keeps its screen position and nothing drifts out. Whips scale in log space with position weighted so the frame does not swing out and back. `.peaks` gives each whip's fastest frame: swap content there (the page "goes back 30 days" on the fastest frame, so no subframe mixes two states).
- **`makeChart(path, {F0, F1, keys})`**: the line's head moves on a speed profile you design (a fast run, bursts, a crawl into the big step), integrated and normalised to land exactly. `.steps` finds the vertical jumps in the line.
- **`makeOdometer(number, v0, steps, opts)`**: on each step, the leftmost changing column and every column right of it roll forward (a column whose digit does not change turns a full 10). They all start on the step's frame and **land left to right**, 2 frames apart, with a hard stop. MEASURED defaults at 60 fps: settle 12 frames, stagger 2, ease strength 4, pitch ~1.1x the glyph height. A leading zero is blank and the `$` slides left as a new column fades in. `flip: true` changes the value on one frame with zero tween (the climax). `.read(F)` returns the number a viewer reads off a frame. `.speed(F)` returns the spin speed for motion blur.
- **`samplesFor(px)`**: the motion-blur count from on-screen speed (copies at most 1.5 px apart, up to 64).

The engine measures every operation's on-screen speed (and any `speed` it reports), and the frame corners, per frame, and averages that many subframes. Two failures in this build, both TESTED and fixed:
1. The estimate returned px per shutter instead of px per frame, which halved the samples.
2. A spinning odometer column moves while its box stands still, so its digits strobed until the odometer reported its own speed.

Demo story (`demo/scene.ui2d.js`, 8 s at 60 fps): the total at rest, a whip out while the chart rewinds, the count-up as the line draws, a pull-out to the whole dashboard, the new sale drops in (the rows below slide down to make room), **the flip on one frame** (total, last chart step and sale row together, with a press frame before it), and a push back in. Hold creep: at 60 fps a creep under ~1 %/s rendered **identical consecutive frames after encoding** (TESTED: frozen runs at 0.4-0.8 %/s), so the demo holds creep 1.5-2 %/s. TESTED: 480 frames, 4180 samples, 68 s with 4 workers.

## `glide`: the screen as a 3D page (`glide/gcam.js`, `glide/glide.js`)

`scene.js` fields: `camera {foc, tilt, yaw, strike, from {look, dist}, to {look, dist}, endScale, focusY}`, `lifts {name: {up, h, th, down, lag, parent}}`, `cards {name: radius}`, `odometer`, `chart`, `mount {piece, after}`, `floor`, `pageRadius`, `pageShadow`, `hairline`.

- **Two camera beats.** First a DRIFT at constant velocity (no easing at all), already moving on frame 0. Then ONE STRIKE to the flat end pose on snap-settle: 52 % of the move in 4 frames, 96 % by 0.4 s. From the first moment the page is within 0.5 px of the end pose (`TCUT`) the camera is set exactly to it, so the hold is truly still.
- Pieces touch down 2-8 frames behind the camera (separate layers).
- The mount comes 2 dead-still frames after rest, on ONE frame.
- **Long lens:** 4000 px focal length (~27 degrees). A 2400 px lens (44 degrees) distorted the page.
- **Yaw -1 degree, not -5.** At -5, a row's right end sat a whole row pitch higher than its left end (MEASURED by projecting one row), so an amount lined up with the row above.
- Lifts rise and land on snap-settle with the last 0.15 px dropped, so a landed piece is exactly flat. Rows ride on their card. Time each lift so the card sits in the focus band as it crosses it (check with stills).
- **Depth of field:** blur = 100 x (focus - d) / d in front and 23 x (d - focus) / d behind, capped at 64 px. Focus is a little below the frame centre, pulled toward the lens by half a lift.
- **At rest, Lanczos-3 sampling**, widened to the pixel footprint, so the landed frame matches a Lanczos resize of the real screenshot. Everything is composited in the screenshot's own sRGB space for the same reason.
- **The strike's first 14 frames open the shutter to 1.8 frames** (at least 32 samples), then close it back to 0.7. MEASURED: flash_scan scored 12.5 on the strike frame with a 0.7-1.0 shutter, 4.4 with this.
- One sample when nothing moves inside the shutter. The subframe anti-alias jitter uses the same Halton pattern every frame, so holds stay byte-still.

TESTED: 443 frames, 6563 samples, 61.5 s with 3 workers; motion_scan PASS, flash_scan 0. check.mjs FLAGS out-and-back paths of 28-41 px on the top bar and sidebar corners during the strike (f333-341). Interpolating tilt, distance and look point together bends screen paths. The fix that worked in `explode` is to blend two real cameras in clip space; it is NOT ported to glide yet. Nobody has watched it at full speed: the strike frames are heavily blurred, and whether the bend is visible is NOT CHECKED.

## `explode`: floating layers that slam back on a beat (`explode/xtl.js`, `explode/explode.js`)

`scene.js` fields: `slabs [{id, piece, rect, radii, z, subs, content}]`, `subZ`, `subOrder`, `subWith`, `beats {tilt, lift0, liftDt, sub0, subDt, beat, slamN}`, `exploded`, `drift`, `floor`, `wall`, `plateRadii`, `contentShadow`.

- **The camera is two real projections blended in clip space**: flat rest and tilted-plus-drifting. Every point travels on a straight, one-way screen line, and flat pieces stay true perspective images. *Failure, MEASURED:* interpolating pitch and scale instead made lower points dip 20-45 px and snap back up during the slam.
- **The landing is carried by the camera blend alone.** Heights fade only for shadows, walls and rims. Dropping the heights separately made points sink and snap back.
- **Leave rest with `LS`**: speed stays continuous at the hand-over. A fixed 54 % hand-over dropped speed ~3x in one frame, which read as a jolt.
- **Layers pop once the tilt is under 1 px/frame** (lift0 1.05 s). Starting at 1.00 against the settling camera made a 10 px out-and-back on the top bar.
- **Heights fall toward the camera**: the back of the screen is highest, the front cards lowest. *Failure, TESTED with check.mjs:* cards lifted higher than the chart behind them overlapped it on screen.
- **Slabs are solid cards.** A sidebar cut from the DOM is see-through, and a see-through slab showed its own walls and shadow through its face as a grey block (TESTED). Slab textures are now drawn over the page colour.
- **On a light UI, content shadows must be weak** (`contentShadow` .2). At .45 a lifted number cast a ghost copy of itself below it (TESTED).
- **Short.** The source film was cut from 8 s to 4.6 s: 4.9 s of slow orbit where nothing happened.
- Drawn at 2x with 4x MSAA, Catmull-Rom sampling when a texel covers at least one output pixel (crisp text at rest), averaged in float, Lanczos-3 down to 1080p. One sample on static frames; otherwise copies at most 0.5 px apart, up to 192 samples.
- `xtl.js cues()` gives the sound cues from the same timeline (tilt swoosh, a click per layer, a tick per sub group, the rush into the beat, the snap on the beat).

TESTED: 276 frames, 4387 samples, 61 s with 3 workers; check.mjs PASS (0 bobs, 0 overlaps); motion_scan flags the 15-frame flat opening (by design: the tilt starts at 0.25 s; pass `--hold-ok 0-15`); flash_scan flags f214, the top bar's shadow band sweeping one grid cell during the slam (looked at: real motion, not a pop).

## `check.mjs` (no browser)

`node .../check.mjs ui2d|glide|explode`:
- **BOBS**: out-and-back spikes of any tracked point (beyond both f-4 and f+4, the smaller side at least 30 % of the larger and over 1.5 px).
- **ODOMETER**: after each roll lands, the number a viewer reads equals the step's value (TESTED: 27 landed frames, 0 wrong).
- **OVERLAP** (explode): projected boxes from different slabs never overlap more than at rest.
- **LANDING** (glide): the camera is still after TCUT.

It also flags the ui2d demo's creep-in to whip-out hand-over: the frame corners reverse 1.5 px at f18. Visible at speed: NOT CHECKED.

## Not packaged from the source projects

- **The "hot end point"**: the last 90 px of the chart line brighten with the head's speed, then cool back to the real pixels.
- **The build-in film**: the screen builds itself piece by piece. It combined staggered wipes, layers sliding in, digits landing 4 frames apart, a 400 ms camera push to the sale row with a trailing shutter, 2 still press frames, and the sale snapping on a downbeat with a 1.5 % camera punch. Every one of those moves can be written as a ui2d scene with these building blocks.
- **An 8 s loop with no visible seam**: the end hold continuing across the loop point.
