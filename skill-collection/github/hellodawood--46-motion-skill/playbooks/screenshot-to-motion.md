# Playbook: screenshot to motion

You give it one screenshot of a product screen (or the screen's own HTML). You get a short clip a founder would post: an MP4 at 1920 × 1080, 60 fps, a GIF and a stills sheet. The screen does something real (a total counts up, a chart draws, a sale lands), the camera moves like a person filmed it, and every frame at rest is the real screen, pixel for pixel.

Who it is for: anyone with a dashboard, an app screen or a result screen who wants a 3 to 8 second clip in under an hour. It invents nothing: the motion is built from pieces of the real screen.

Four templates:

| Template | The idea in one line | Packaged as |
|---|---|---|
| Count-up | The total counts up with the chart, and one sale tips it onto the real number | `engines/screenshot/ui2d` (the demo scene is this story) |
| 3D glide | The screen lies in 3D, the UI does things as the camera drifts, then one strike lands it flat as a sale arrives | `engines/screenshot/glide` |
| Exploded view | The screen splits into its real layers in depth and snaps back together on a beat | `engines/screenshot/explode` |
| Build-in | The screen builds itself, money first, and ends on a sale | Not packaged. Write it as a `ui2d` scene with the building blocks in `engines/screenshot/README.md` (B8 has every number) |

This file has three parts:
1. **Start here**: the packaged engine, step by step, with what you should see.
2. **Part B**: the method, every rule with its number and the failures behind it (B1 to B10).
3. **The prompt** (B11, also in `prompts/screenshot-to-motion.md`).

---

## Start here: the fast path with the packaged engine

Do `setup.md` once. Every command runs from your film folder. Commands that start Chromium must run outside Claude Code's sandbox.

**Step 1. The folder, and privacy first (5 minutes).**

```bash
mkdir -p ~/films/screen-film && cd ~/films/screen-film
```

Put the screen in: a PNG taken at 2x is best; a WebP or JPEG keeps its soft edges and ringing in every piece. Before anything else, list what must never be shown: side panels, customer names, emails, avatars, numbers the owner does not want public. Those get painted out in step 2, on every output (rule P2).

To try the engine on the invented demo dashboard that ships with it: `cp -R $SKILL/engines/screenshot/demo . && cp demo/cut.json . && cp demo/scene.ui2d.js scene.js`.

**Step 2. Cut the screen into pieces.**

From the screen's own HTML (cleanest; a local file or a URL you are allowed to capture):

```bash
node $SKILL/engines/screenshot/cut.mjs            # reads cut.json; hide and replace private things in it first
```

From a PNG (when a screenshot is all you have):

```bash
python3 $SKILL/engines/screenshot/unmatte.py shot.png boxes.json          # boxes.json format: engines/screenshot/README.md
```

What you should see: `pieces/base.png`, `pieces/base_empty.png`, one PNG per piece with a transparent background, `pieces/pieces.json`, and for a PNG source `pieces/checks/roundtrip.txt` (worst error should be under about 1/255) and `pieces/checks/contact.png`. **Stop point 1: show the cleaned base at 2x and the piece sheet, and wait for an OK.** Grep every output for the real names you removed.

**Step 3. Write the scene and look at stills.**

Start from a demo scene (`demo/scene.ui2d.js`, `demo/scene.glide.js` or `demo/scene.explode.js`), copied to `scene.js`, and change its framings, steps and event to your screen (the fields are in `engines/screenshot/README.md`).

```bash
node $SKILL/engines/screenshot/render.mjs ui2d frames 0,26,150,342,479    # stills -> out/stills/
node $SKILL/engines/screenshot/check.mjs ui2d                              # numbers before a full render: bobs, odometer reads
```

What you should see: the opening frame is a finished picture, close and big (the hero number at least 8% of the frame height), and the rest frame equals the screenshot. `check.mjs` reports 0 wrong odometer reads. **Stop point 2: a storyboard of 6 key frames (opening, first UI event, busiest moment, the press frame, the climax, the end pose) next to the screenshot; wait for an OK.**

**Step 4. Render and encode.**

```bash
WORKERS=4 node $SKILL/engines/screenshot/render.mjs ui2d full      # glide and explode use the GPU by default
python3 $SKILL/engines/html/encode.py countup                      # countup.mp4 at the fps the render wrote
```

**Step 5. Gates on the MP4, then deliver.**

```bash
python3 $SKILL/tools/motion_scan.py countup.mp4 --fps 60
python3 $SKILL/tools/flash_scan.py countup.mp4
python3 $SKILL/tools/dead_scan.py countup.mp4 --fps 60
```

Read every flag (rule B10): a spinning odometer column scores in its own cell, and a strike's fastest frame can flag while being real motion. Then deliver the MP4, a GIF 960 px wide under 8 MB, and a stills sheet next to the screenshot, with the scope line: what you checked and that nobody has watched it at full speed or listened to it.

Sound: rebuild it music-led with a few designed effects, the climax the loudest moment on its frame (rule B9 and `playbooks/sound-design.md`).

---

# Part B. The method

How to read Part B. Labels: MEASURED means read from the code that made a delivered clip, or measured on its frames or audio. RULE OF THUMB means a default that held up, or a ruling the director gave after watching a render. GUESS means our best inference. The builds: four templates made from one screenshot of a dark creator-payments dashboard. Every money value in this file is invented; the real dashboard's values never appear. Frame numbers are at 60 fps unless a line says otherwise; motion curves count in 30 fps frames.


## B1. What it is

You start with one screenshot of a product screen. You end with a short clip a founder would post: an MP4 at 1920 × 1080, 60 fps with sound, a GIF (960 px wide, under 8 MB), and a stills sheet beside the screenshot. Four templates:

| Template | The idea in one line | Length (as delivered) | Label |
|---|---|---|---|
| **Count-up** | The total counts up with the chart, and one sale tips it onto the real number | 8.0 s loop, 480 frames | MEASURED |
| **3D glide** | The dashboard lies in 3D; the UI does things as the camera drifts, then one strike lands it flat as a sale arrives | 7.42 s, 445 frames | MEASURED |
| **Exploded view** | The screen splits into its real layers in depth and snaps back together on a beat | 4.6 s loop, 276 frames | MEASURED |
| **Build-in** | The screen builds itself, money first, and ends on a sale | 3.18 s, 191 frames | MEASURED |

Status, honestly: each template scored 5 to 6 out of 10 from a motion reviewer on its first build, got one fix round with every fix applied and checked by numbers, and was not re-scored after. Nobody watched them at full speed with sound before delivery, and none of the storyboards was approved before the build. The lead's pick for a first demo was the 3D glide. MEASURED.

## B2. Why the first attempt looked weak, and the fix

The first count-up clip was built quickly by hand, as a 2D canvas over the screenshot. The director called it weak. The diagnosis: it was an animated screenshot, not motion design. The template's first full build, made from a written brief, then scored 5.5 out of 10 with a reviewer and showed the same faults in numbers. MEASURED (frames and code of both).

| Fault | Seen in | Number |
|---|---|---|
| The UI sat small in a big dark frame | quick clip | the shown region drawn at scale 1.0 inside 1920 × 1080; by eye, the content filled about half the screen |
| The camera barely moved | quick clip | a 3.5% push, then 9% at the end |
| No hero moment | both | the total about 50 px tall, 4.6% of the frame height, in the top-left corner the whole time; the end push added only 4.5% |
| It read as a screen recording of a chart filling up | both | one event (the chart) and no climax |
| It counted from $0.00 | template build | the chart's own start line sat well above zero, so most shown values never existed |
| The payoff was never held | template build | the final total rested about 170 ms before a blur and fade |
| The loop dipped to black | template build | F471 to F3 near-black, so frame 0 (the thumbnail) was black |
| The sale changed nothing | template build | it arrived after the count had finished, as a 20 px fade-drop |
| Moves were floaty | template build | camera moves of 450 to 600 ms, speed building over 7 frames, inside the 400 to 750 ms band |

**The fix: camera-led, close and big.** RULE OF THUMB (the direction), MEASURED (what the rebuilt templates did).
1. Open tight on the number, filling the frame. The total's cap height in the close framing: 89 px, 8.2% of the frame height. Target at least 8%.
2. The camera rides the line like a pen as it climbs, step by step.
3. Pull back (or tilt into 3D) to reveal the whole screen.
4. One real UI event is the climax: it lands on one frame with zero tween, with a held press frame before it.
5. Land, hold under 1 s with a slow creep, and loop back to the first frame with no visible join.

## B3. Prep: cut the screenshot into pieces

All four templates use one prep folder. Do it once, by one writer, and look at the output before any motion.

**P1. Ask for the right screenshot.** MEASURED. The dashboard screenshot arrived as a lossy WebP (VP8, colour sampled at quarter resolution) of a 2× capture scaled to 2000 px wide. Edges were soft, text had faint ringing, and thin coloured lines looked less saturated than the real UI. One CSS px of the real page was 1.3889 screenshot px. Ask for a PNG at 2×.

**P2. Privacy cleaning.** MEASURED. The rules that held, as a checklist:

| Rule | How | Check |
|---|---|---|
| Side panels never shown (an AI chat panel here) | crop the canvas to the dashboard; re-centre the top-bar search and move the icon cluster in, as a narrower page would lay out | open the cleaned image at 2× |
| Customer names replaced | repaint the name as background, typeset "New member" in the fitted font (Inter 450, 12 CSS px, −0.01 em, same baseline; fit error 6.2/255) | grep every output file for the real name: nothing found |
| Avatar initials removed | repaint the disc interior with the avatar grey; keep the rim | look at 4× |
| A change line the owner did not want shown | paint its rows with the page background, sparing the anti-aliased edge of the comma above it | no ghost at 12× contrast |
| Money values never changed | nothing to do | max pixel change 0 inside every money value and the chart box |
| The browser tab strip (it shows part of the URL) | cut off | not needed |

Check your own avatar and email in the top bar too; the cleaning kept the account owner's own avatar in the icon cluster.

**P3. Coordinate systems.** MEASURED. Name them and never mix them: screenshot pixels; base pixels (the cleaned canvas, here screenshot y minus 22 after cutting the tab strip); continuous coordinates for traced lines (pixel column i spans i to i + 1, its centre is i + 0.5, the canvas and SVG convention).

**P4. Cut-outs that reproduce the screenshot exactly.** MEASURED.
- Every piece is an RGBA PNG un-matted against the page background (#111111) with the minimum-alpha method. Over #111111 it reproduces the screenshot: worst round trip 0.85/255 over 59 straight cut-outs. Keep that same background under every piece.
- Plates: rows with their amount painted out (a moving number goes on top), cards with their rows removed, a selected tab pill with its label painted out (so the pill can slide), and a base with the whole main column flattened (compose pieces on it).
- 73 pieces in all. A contact sheet of every piece over a checkerboard. MEASURED.

**P5. Trace the chart.** MEASURED.
- Colour-key the line (brightness above the background and blue minus red above 8), then take one weighted centroid per pixel column. Vertical steps get their own points down the step. Simplify with RDP (a standard line-simplifying method) at 0.3 px: 847 points became 61.
- Store the line width (fitted 2.2 px), dash pattern, the fill's top edge, the end dot (centre, radius 3.6 px, a 2.4 px dark ring) and the total length (for drawing it on with a dash offset).
- Two rebuilds: a 4-layer pixel-exact stack (fill, reference dots, line, dot; stacked within 0.79/255 of the screenshot) and a vector rebuild drawn 8× supersampled (mean error 0.47). Draw the line on with the vector; hand over to the pixel stack at rest.

**P6. Fit the fonts of every number that will move.** MEASURED.
- Render candidates in Chromium at device scale 2, downscale by the screenshot's own ratio (here 25/36) with Lanczos, align on the ink box with ±2 px sub-steps, and score the mean absolute error against the real crop. Lowest wins.
- Here: row amounts Inter 600, 13.5 CSS px, −0.01 em (error 5.7); the big total had no exact local match (best 13.1). GUESS: the product uses a display cut of its font that is not installed. Downloading a font needs the director's OK.

**P7. Real pixels at rest. Typeset digits only while they move.** MEASURED.
- Every value at rest is the screenshot's own pixels. Typeset sprites appear only while a digit rolls or shows a value the screenshot does not contain, and the clip cuts to the real piece on the frame the value lands.
- Real glyph cut-outs exist only for the characters in the screenshot (here `$ , . 0 1 4 5 6 9`). Any other digit needs the fitted typeset font.

**P8. Extend the page past the screenshot's edge with real pixels only.** MEASURED.
- The screenshot ended through the last card's row, so end framings cut a text line. The fix built a band below the edge (28 to 64 px) from a clean row repeated (card interior, side borders, sidebar), plus the one descender the edge had cut, recovered by fitting a real font render to the visible pixels (error 2.9 to 8.2/255).
- The top bar's border continued past the crop's side edges. Put that strip inside the world layer, sampled from the same 2× texture; a screen-space strip sat 0.4 px off.

**P9. Stop and show the cleaned base at 2× and the piece sheet.** RULE OF THUMB.

## B4. Rules shared by all four templates

**B-R1. Every frame is a pure function `seekFrame(F)`.** MEASURED. No timers, no randomness, no state between frames. Canvas 2D for the count-up, WebGL2 for glide and exploded view, HTML and CSS for build-in.

**B-R2. One curve family.** MEASURED. Entrances, lifts, settles: snap-settle `p(n) = 1 − 0.61 × 0.78^(n−1)`, n in 30 fps frames (39% of the move on the first frame, then a long soft tail). Exits accelerate about 1.5× per frame into the next move. No smoothstep, smootherstep or cosine brakes on camera moves; a reviewer counted five curve families in the first glide camera and failed it.

**B-R3. Drop the remainder so things are exactly still.** MEASURED. When what is left of a move is under a fraction of a pixel (0.15 page px for lifts, 0.2 px for digits, 0.5 px for the camera), jump to the end. Without it the tail of the curve keeps changing pixels and a hold is never truly still.

**B-R4. Duration law.** MEASURED (from the reference films in `notes/craft.md`). Transitions 400 ms or less, holds 750 ms or more, nothing between. A reviewer failed wipes of 533 ms; they were cut to 367 ms.

**B-R5. Nothing frozen longer than 1 s,** except a final hold under 1 s. Holds keep a slow creep (0.4 to 1.0% scale per second, anchored so the subject stays put). MEASURED.

**B-R6. One climax: a real UI event on one frame.** MEASURED.
- A row mounts, a value flips, a total updates, with zero tween, on one frame. One "press" frame before it: everything seated, nothing changed yet. Sound on that exact frame.
- Never an invented event: confetti, glow, a pop on nothing.

**B-R7. The event must exist.** MEASURED. The sale row in Activity is real UI. Unmount it before the climax and mount it on the climax frame. The money values before it are derived (total minus the sale), labelled GUESS, and never shown at rest.

**B-R8. Framing rules at rest.** MEASURED.
- No text line cut by the frame edge.
- The event row at least 40 px above the bottom edge.
- A chart's end dot at least 80 px inside the right edge, or far outside it.
- A brand watermark fully in or fully out.
- Never show a crop edge of the screenshot floating in space: frame it off-screen or extend the page (P8).

**B-R9. Loops with no visible join.** MEASURED. The last frame flows into frame 0 with the same framing; the audio wraps its tails across the loop point (seam difference 0.0001). Rest across the seam counts as one hold.

**B-R10. Motion blur from subframes, with the count set per frame.** MEASURED.
- Count-up: N = ceil(on-screen motion × 0.5 / 1.5), at most 64, with a 180° shutter (half a frame). 480 frames, 5,466 samples, 187 s on canvas 2D.
- Exploded view: N = ceil(blur length / 0.5) + 1, at most 192, where blur length is the largest on-screen travel of any tracked corner within the shutter, measured on 8 sub-steps. Below 0.5 px between copies, the trail is a smooth smear instead of a comb. 276 frames, 4,364 subframes, 74 s on the GPU.
- Still frames get 1 sample: compare the state at both ends of the shutter.
- Glide: on the strike's first frames (up to about 150 px per frame) the shutter opens to 1.8 frames and closes to 0.7 over 14 frames, at least 32 samples. Flash score at the fastest frame fell from 12.5 to 4.4.
- Halton (2, 3) jitter of ±0.5 px per subframe for edge anti-aliasing, the same pattern every frame, faded to zero as the camera lands so the hold is truly still.

**B-R11. Separate layers, separate motion.** MEASURED. A build-in with every reveal as an in-place wipe on one texture failed review as "a page load". Cards rising 16 to 22 px while they wipe gave it depth.

**B-R12. The cue list comes from the page.** MEASURED. The page exports its own event times (`render.mjs CUES=1` writes `audio/cues.json`), so sound and picture share one timeline.

## B5. Template 1: Count-up

**The story (version 2, as built; values invented).**

| Frames (60 fps) | Time (s) | Camera | What happens | Sound |
|---|---|---|---|---|
| 0 to 23 | 0.00 to 0.38 | total at 2.7×, creeping 0.8%/s | the final total at rest, exactly the screenshot (the second half of the end hold, so the loop has no join) | room tail only |
| 24 to 50 | 0.40 to 0.83 | whip out to the chart framing (fast part 20 frames, 333 ms) | the line rewinds right to left on the camera's own curve; on the whip's fastest whole frame (F31) the total jumps back to the chart's low, $3,180.20 | sweep peaking on F31 |
| 51 to 283 | 0.85 to 4.72 | chart framing at 1.5× (total, whole chart, tabs, next card's title), creeping 0.4%/s | the line draws left to right; each step rolls the total up; crossing a thousand, the new digit rolls in and the comma appears on the frame it lands | a soft sound per step (see B9) |
| 300 to 326 | 5.00 to 5.43 | pull out to the whole screen at 0.89× | total at the top, the sale row's place at the bottom | light swoosh |
| 328 to 342 | 5.47 to 5.70 | whole screen | the "+$49.00" sale drops in, landing on F342; F341 is the press frame: the total and the receiving row dip 3.5% and 6% | |
| **342** | **5.70** | | **the climax, 0 ms**: total $8,191.55 → $8,240.55, the receiving row $4,463.80 → $4,512.80, the chart's last step, flat end and end dot, all on one frame | the loudest moment |
| 378 to 404 | 6.30 to 6.73 | push in to the total (fast part 21 frames) | the total fills the frame: cap height 89 px, 8.2% of the frame | whoosh under the climax |
| 404 to 479 | 6.73 to 8.00 | total, creeping | held 1.27 s (1.67 s counting F0 to F23) | room tail |

**Mechanics.** MEASURED.
- Framings are (scale, top-left corner in base px). A hold creeps at its rate, anchored on the total, so the total keeps its screen spot.
- Whips are built as a velocity table: speed grows 1.5× per frame for 7 frames out of the hold, peaks, then decays 0.80 per frame into the next hold; normalised so position goes 0 to 1 exactly. The camera interpolates scale in log space with a rectangle weight, so a point at the same relative spot in both framings stays put.
- The reset to the low value happens on a whole frame at the whip's peak speed, so no motion-blur sample mixes the two states.
- Odometer on a proportional layout: a narrow "1" takes a narrow slot, as in the real UI. The layout model (pen position = sum of fitted advances, ink offset per glyph) fitted the real total to within 1.0 px.
- Each step: every column that changes, and every column right of the leftmost one, rolls forward. All start on the step's frame and land left to right, 2 frames apart, with a hard stop (an exponential ease-out that ends exactly on its frame, 12 frames for the first column). Measured residual: 0.000 px from the landing frame through the next 6 frames, on the 21 landings with no later re-roll.
- No frame may show a value above the final total. The start is the chart's real low, read from the chart's own scale.
- The end dot pops on each step (scale +0.5, +0.85 on the big jump), decaying on snap-settle.

**Version 1 failures and fixes (all MEASURED).**

| v1 failure | Fix in v2 |
|---|---|
| The number wobbled after every roll: columns landed at different times, baselines 5 to 30 px apart, ghost digits for 10 to 15 frames | Columns land left to right 2 frames apart with a hard stop; residual 0 px within 6 frames |
| A narrow "1" centred in a fixed slot left a visible gap | Proportional layout fitted to the real glyphs |
| A comma appeared next to an empty thousands slot | The comma comes in on the frame the new thousands digit lands |
| A column rolled past 9 and showed a total above the final | Values clamped; higher columns never overshoot |
| Started at $0.00 | Starts at the chart's real low |
| Final total held about 170 ms, then a fade to black | Held 1.27 s, loop with no join |
| Total 4.6% of the frame height | Pushed to 2.7×: 8.2% |
| Camera moves of 450 to 600 ms, soft starts | Whips with accelerating exits, fast part 333 to 350 ms |
| The sale arrived after the count and changed nothing | The sale lands on the climax frame and flips everything |
| The sale row cut by the bottom edge, the end dot 22 px from the right edge | Framing rules B-R8 |

Remaining risks reported after the fix (MEASURED): at 2.7× the real pixels are upscaled and visibly softer than native UI; in the wide climax shot the total is only 29 px tall, so the flip is small until the push; the comma's space opens about 5 frames before the comma; the two late whips peak at 129 and 239 px per frame at the corners.

## B6. Template 2: 3D glide

**The idea.** The real screen lies in 3D, already alive on frame 0: the total spins up, the chart draws itself, cards lift into focus as the camera drifts; then one strike lands the view flat, the camera holds dead still for two frames, and a sale row mounts on one frame. MEASURED.

**Camera.** MEASURED.

| Setting | Value |
|---|---|
| Lens | focal length 4000 px (a 27° horizontal field). The first build's 2400 px (44°) made rows look detached: amounts sat level with the row above |
| Yaw | −1°. Projected, −5° still put an amount 82 px above its label, one full row pitch; −1° gives 16 px |
| Tilt | 50° at the start |
| Beat 1, 0 to 5.6 s | a constant-velocity drift, already moving on frame 0: look point on a straight line from (900, 320) to (940, 930) page px, distance 2817 to 2469 in log scale (a constant zoom rate) |
| Beat 2, from 5.6 s | one strike on snap-settle to the flat end pose: 52% of the move in 4 frames, 96% by 0.40 s; snapped to exact when every point of a 12 × 10 grid on the page is within 0.5 px of the end pose (6.56 s) |
| End pose | flat, the whole window at 0.84×, centred with 44 px margins, the event row fully in frame |
| Focus | on the page point under screen y 700 (a band a little below centre, where the next card arrives), pulled toward the lens by half a typical lift (35 × cos tilt, about 22 px at 50°) so lifted cards and the page both read sharp; no blur in the flat end pose |

**The UI events.** MEASURED.
- Total: every column is already spinning on frame 0 at a constant 1.3 digits per 30 fps frame, then locks on snap-settle, left to right, 0.12 s apart. The lock covers 1.3 / 0.39 digits so the speed is continuous at the hand-over. It reads exactly the final value at 1.17 s, then switches to the real pixels.
- Chart: the real chart revealed left to right behind the real end dot, the head on snap-settle, exact by f85. The last 90 px of line brighten in proportion to the head's speed (a hot end point), zero once the head is slow, so the landed chart is the real pixels.
- Lifts, each timed so its card sits in the focus band (blur at its centre 0.1 to 1.8 px, computed from the lens model, GUESS): label and total 46 px from frame 0; chart 72 px at 1.55 s; tabs 40 px at 2.55 s (added to fill a lull); main card 70 px and 2.5° at 3.33 s, its three rows riding up 20 px each, 4 frames apart; activity card 70 px and 2.5° at 4.83 s.
- Everything comes down when the strike starts, each layer 2 to 8 frames (60 fps) behind the camera, so the cards touch down a beat after the view lands.
- The sale: the camera is dead still for 2 frames (byte-identical), then the event row mounts on one frame. 0.80 s hold after.

**Version 1 failures and fixes (all MEASURED).**

| v1 failure | Fix |
|---|---|
| "A 3D Ken Burns over a still screenshot": nothing in the UI did anything | The odometer, the chart draw, the lifts, the sale |
| Lifts invisible: one at the bottom edge in deep blur, one fully off screen | Each lift timed to the focus band; heights 2 to 3× higher (40 to 72 px); curve at k = 1 (a stretched curve moved 9% on its first frame instead of 39%) |
| Five easing families on the camera; a 2.5 s rise | Two beats: constant drift, one strike under 0.4 s |
| No downbeat; the "landing tap" sound landed while the camera still moved | Two held frames, one-frame mount, sound on it |
| End frame cut the last row's text | 0.84× flat end pose, page extended 28 px (P8) |
| Rows looked detached | Lens 4000 px, yaw −1° |
| Sound: energy at 85 to 163 Hz (phones barely play it), effectively mono, a cue for an off-screen event, silence from 7.6 s | See B9 |
| A dead end: 1.43 s static | Hold 0.80 s |

## B7. Template 3: Exploded view

**The idea.** The flat screen tilts into 3D, its real layers pop up to different heights, contents lift off their cards, and on a beat everything snaps back together flat. It loops. MEASURED.

**Timeline (seconds).** MEASURED. Tilt starts 0.25. Layers pop 1.05 to 1.55, 0.10 apart. Contents lift 2.30 to 2.60, 0.10 apart. Acceleration into the beat over 10 frames (30 fps) from 3.27. Beat 3.60: everything lands flat. Exact rest by 4.22. Loop 4.6 s.

**Mechanics.** MEASURED.
- Two real cameras: one flat at rest (0.9×), one exploded (pitch 44°, yaw 0.8°, scale 1.0, focal length 3600 px, about a 30° field, close to isometric), plus a slow drift while exploded (yaw −0.6°/s, pitch −0.45°/s, zoom 1%/s).
- **Blend the two in clip space, before the perspective divide.** Every point then travels on a straight one-way screen line between its rest and exploded spots, and every flat piece stays a true perspective image. Interpolating pitch and scale instead bent the paths: lower points dipped 20 to 45 px and snapped back up during the landing.
- The landing is carried by the camera blend alone. Dropping the heights separately while the camera returned made lower points sink and snap back, because the two motions nearly cancel.
- Leave rest: accelerate 1.5× per frame over 11 frames, then hand over to a 0.78 geometric tail at the same speed (the hand-over share is solved so speed is continuous). The first version handed over at 54% and the speed fell about 3× in one frame: a visible jolt.
- Return: accelerate into the beat to 94%, hard stop on the beat, the last 6% on snap-settle, the last fraction of a pixel faded so rest is exact.
- Heights fall toward the camera (top bar 262, sidebar 135, cards 80 to 90, total and chart 40 to 55 page px), so a lifted piece never slides over the one behind it. Contents lift 45 to 72 px off their cards.
- Content with no card in the real UI (the total, the chart) lifts as content only, low. Lifted high, the text floated as ghost text over the floor.
- Shadows are clipped to the surface they fall on; light from the back left for rims; shadow offset (0.08, 0.13) per unit of height; floor (246, 246, 245) to (236, 236, 234).
- Drawn at 3840 × 2160 with 4× MSAA (multisample anti-aliasing), subframes averaged, then Lanczos-3 down to 1920 × 1080.
- A framing check runs on every frame: no two pieces overlap on screen, every cut-out stays at least 6 px inside the page, every cropped bottom edge stays below the frame.

**Version 1 failures and fixes (all MEASURED).**

| v1 failure | Fix |
|---|---|
| A dead middle: 4.9 s of slow orbit with one 10 px event, and digital silence for 3.2 s | Beat moved from 6.90 to 3.60 s; loop 4.6 s (4.8 s left 1.07 s of rest across the seam) |
| Content lifts of 10 px, invisible on a phone, with their sounds playing | 31 to 51 px on screen |
| The screenshot's crop line visible in 3D | The camera frames every cropped edge off screen |
| Card shapes the product does not have | Total and chart lift as content only |
| Money beside the wrong rows (10 to 16° yaw tilted every row about 13°) | Yaw 0.8° with drift −0.6°/s sweeping through zero; 3° still put an amount level with the wrong label |
| Comb trails on the landing frame | Subframes from the measured travel, up to 192 |
| A jolt at the hand-over | Speed-continuous hand-over |
| A sound's tail re-attacked after the picture stopped | Cut at 0.4 s with a 0.25 s fade |
| Pops fired while the tilt still settled (a 10 px out-and-back) | Pops start at 1.05 s, once the tilt is under 1 px per frame |

## B8. Template 4: Build-in

**The idea.** The real screen builds itself on the dark page, money first, then the camera pushes in on the activity row and a sale snaps on. MEASURED.

**Timeline (60 fps frames; negative means already under way on frame 0).** MEASURED.
- Top bar and total from −16 to −6. The total's digits roll from −6; digit i stops dead at f26 + 4i (cents last, f46).
- Sidebar slides in from the left 18 px while its rows wipe, 3 frames apart, from −12.
- Chart block from f28 (rises 16 px), line draw f30 to f54 (12 snap-settle steps at 30 fps, 400 ms).
- Main card from f50 (rises 22 px), rows 8 frames apart.
- Activity card from f86 (rises 22 px).
- Camera push to the activity row f94 to f118 (400 ms).
- Press frames f118 and f119 (camera seated, slot empty). The sale amount snaps on at f120 with the settle sound. The camera kicks the last 1.5% in on snap-settle from f119.
- Hold 0.8 s. 191 frames, 3.18 s.

**Mechanics.** MEASURED.
- Each piece reveals with a wipe whose soft edge is 45% of its width (20 to 240 px), on snap-settle, done in 11 steps at 30 fps (367 ms).
- At rest the underlay is the extended base (P8); a piece is hidden by a cover in the page colour until it lands. No grey skeleton blocks: they are invented UI.
- Digits: each column rolls 10 + digit steps on snap-settle, time-scaled so it is half a digit short three frames before its stop; the last 25 px close in 3 frames (25%, 60%, 100%) and the digit stops dead, solid, as the real glyph crop.
- The camera push: speed grows 1.5× per 30 fps frame for its first 4 frames (60 fps), then hands over at the same speed to the 0.78 decay, landing dead. Corner speed ran 47, 57, 70, 85, 88 px per frame, then decayed to 7.5 and 0. The 39% first step of snap-settle is left out for whole-frame camera moves: at 60 fps it caused a 107 to 38 px per frame speed drop and a 250 px single-frame jump that looked like a glitch even with blur.
- Camera moves get 8 to 34 subframes with a trailing 0.6 shutter, so the press frame stays sharp.

**Version 1 failures and fixes (all MEASURED).**

| v1 failure | Fix |
|---|---|
| "A page refresh": skeleton bars, in-place wipes, then a 3.8% zoom | Money first from frame 0, layers that rise while they wipe, a push to the event, a 0 ms sale |
| Odometer columns sagged below the baseline as ghosts for up to 30 frames | Last half digit closes in 3 frames and stops dead |
| The "land" sounds fired while digits were still 8 to 11 px low | Cue on the dead-stop frame; every sample trimmed to start at its onset |
| The sale was a 15 px label revealed by the same soft wipe, on a row the frame cut | Framed whole, aimed push, 0 ms snap with a press frame |
| 2.6 s (39% of the clip) of a decelerating zoom; 1.25 s pixel-identical | Push of 400 ms, hold under 1 s, clip cut from about 6.7 s to 3.18 s |
| The top-bar border stopped dead in the void | Border extension on by default, inside the world layer |
| Opening framing: empty band at the top, card cut at the bottom | Centred opening |
| 533 ms wipes | 367 ms |

## B9. Sound for the templates

MEASURED unless marked.
- Cue times come from the page's own timeline (B-R12).
- Put energy above 300 Hz: phone speakers barely play 85 to 163 Hz, so a glide whose whooshes sat there was effectively silent on a phone.
- Real stereo: keep the source's own left and right, pan by screen position, decorrelate the room. The first glide mix measured left/right correlation 0.97 to 1.00, effectively mono.
- Only sound what is on screen. One cue sonified a lift that happened off screen.
- Keep a decaying tail under the final hold; no digital silence before the clip ends.
- Cut tails that outlive the picture.
- Make the climax the loudest sound. One first build had its whoosh louder than its sale.
- On a loop, wrap tails and reverb across the loop point.
- The templates used a soft sound per step or reveal. That predates the fly-over's version 3 ruling (no click on every element). RULE OF THUMB: rebuild template sound music-led with a few designed effects, as in A16. NOT CHECKED on the templates.

## B10. Checks and delivery

MEASURED unless marked.
- Run the flash scan and the dead scan on frames decoded from the final MP4, not on the renderer's PNGs. Decoded and rendered frames differed by a mean of 1.06.
- The shared scripts were hard-wired to another film's frame count and folder; every builder had to make a parameterised copy. Pass frame count, folder and frame rate as arguments, and check the seam on loops.
- The dead scan's 30-frame limit is 0.5 s at 60 fps; judge in seconds.
- Read every flash flag. Two were real motion (a strike's fastest frame, a bar's first pop frame, tracked as one-way moves), not glitches.
- At-rest fidelity: the rest frame against the cleaned base, mean difference 0.1 to 1.4/255 across the four templates.
- Privacy on every frame: no pixels where removed panels were, the hidden line's band clean, the placeholder name from its first frame.
- A `readNumber(F)` function that returns the value a viewer would read off frame F (per column, the digit nearest the centre if at least half opaque). It must never exceed the final value.
- GIF with Pillow (the ffmpeg build in use had no palette filters): 960 px wide, under 8 MB.
- Colour tags at encode (`engines/html/encode.py` tags BT.709; see `playbooks/landing-flyover.md` M1).
- Keep each template folder small: delete PNG frames after the encode, keep stills.

## B11. The prompt (screenshot to motion)

**Status.** Assembled from the four briefs that ran, the shared prep brief, and every critic fix above. NOT RUN AS WRITTEN.

```text
<inputs>
Ask me for: the screenshot (a PNG taken at 2x if I can; a compressed WebP or JPEG loses edge detail); anything that must never be shown (side panels, customer names, emails, avatars, a stat I don't want seen); which numbers are real and must never change; the one real event worth celebrating that is already on the screen (a sale row, a signup, a total); the size (1920x1080 by default, or 1080x1080 or 1080x1920); and which template: count-up, 3D glide, exploded view or build-in (default 3D glide).
</inputs>

<prep>
One writer cuts the screenshot into pieces before any motion. Crop away everything I said never to show. Replace names with a neutral placeholder like "New member", typeset in the screenshot's own font (find it by rendering candidates at device scale 2, downscaling to the screenshot's scale and comparing pixels), clear avatar initials by repainting the disc, and paint hidden lines with the page's background colour. Never change a money value; prove it with a pixel diff of zero inside every value. Grep every output file for the real names. Save base_clean.png and every piece as its own PNG with alpha, un-matted against the page background so it reproduces the screenshot exactly over that colour. Make plates: rows with their amount painted out, cards with their rows removed. Trace any chart line to one point per pixel column with its colour, width and end dot. Fit the font, size and spacing for every number that will move. Write PIECES.md with every box, colour and font. Show me base_clean.png at 2x and a sheet of every piece on a bright pink background, and wait for my OK.
</prep>

<direction>
Camera-led, close and big: the screen fills the frame, never a small UI in a big dark frame. When the hero number matters it is at least 8% of the frame height. At rest every frame shows the screenshot's real pixels; typeset digits appear only while they move, and the clip cuts to the real pixels on the frame a value lands. One curve for entrances and lifts: p(n) = 1 - 0.61 x 0.78^(n-1), n in 30 fps frames. Exits accelerate about 1.5x per frame. Every transition 400 ms or less, every hold 750 ms or more, nothing in between. Nothing frozen more than 1 s except a final hold under 1 s, with a slow creep. One climax: the real event lands on one frame with zero tween, with one held press frame before it and its sound on that frame. No frame ever shows a value above the real final value. No text line cut by the frame edge; the event row at least 40 px above the bottom; a chart's end dot at least 80 px inside the frame edge; never a crop edge of the screenshot floating in space (extend the page below its edge with real repeated pixels if you need room). Banned: grey skeleton blocks, glows, particles, confetti, card shapes my product doesn't have, counting from zero, fading to black.
</direction>

<templates>
Count-up (8 s loop): open on the final total at 2.7x; whip out to the chart (fast part about 330 ms) and on the whip's fastest frame jump to the chart's real low; the line draws left to right and every step rolls the total up on an odometer laid out with the real font's widths, columns landing left to right 2 frames apart with a hard stop; pull out to the whole screen; the sale drops in and on its landing frame the total, the receiving row and the chart's last step flip at once; push back in to the total and hold.
3D glide (about 7.5 s): the screen in 3D, focal length 4000 px, tilt 50 degrees, yaw about -1 degree; a constant-speed drift already moving on frame 0 while the total spins up and locks left to right, the chart draws behind a hot end point, and each card lifts 40-72 px as it enters the focus band; then one strike on the curve to a flat end pose (whole screen, 44 px margins), cards touching down 1-4 frames behind; 2 frames dead still; the event row mounts on one frame; hold 0.8 s.
Exploded view (about 4.6 s loop): tilt into 3D, the real layers pop up one by one 0.1 s apart (heights falling toward the camera so nothing slides over what is behind it), contents lift off their cards, then accelerate into a beat where everything lands flat at once. Blend the rest camera and the exploded camera in clip space so every point travels on a straight line. Lift only real cards; content with no card lifts as content only. Yaw under 1 degree so every amount stays level with its label.
Build-in (about 3-4 s): money first from frame 0 (the total's digits roll and stop dead left to right), the sidebar slides in while its rows wipe, each card rises 16-22 px while its contents wipe in (each wipe under 400 ms), the chart line draws on, the camera pushes to the event row in 400 ms, two press frames, the event amount snaps on with zero tween and the camera kicks the last 1.5% in; hold 0.8 s.
</templates>

<build>
One HTML page per template; every frame a pure function seekFrame(F) with no timers and no randomness. Render with Playwright, WebGL templates on the real GPU. Motion blur from subframes, the count chosen per frame from the fastest on-screen move (about one sample per 0.5-1.5 px of travel), one sample on still frames. The page writes its own cue list for the sound.
</build>

<sound>
Music carries it, with at most a few designed effects, never one per step. The climax is the loudest moment, on its frame. Energy above 300 Hz so phones play it, real stereo, only sounds for things on screen, a decaying tail under the final hold, tails wrapped across the loop point on loops. No constant hiss. Ask me before spending credits on generated audio.
</sound>

<checks>
Run the flash scan and the dead scan on frames decoded from the final MP4. Compare the rest frame with base_clean.png (mean difference about 1.5/255 or less). Check privacy on every frame at 6x contrast. Check the value a viewer reads on every frame never exceeds the real final value. Count the frames. Then show me 8 stills next to the screenshot and tell me what nobody has checked yet (nobody has watched it at full speed or listened to it).
</checks>

<start>
Work in a new folder called screen-film/. Ask me for the inputs. Do the prep and wait for my OK. Write a storyboard of 6 key frames (opening, the first UI event, the busiest moment, the climax's press frame, the climax, the end pose), render them as stills next to the screenshot, and wait for my OK. Then build, render and deliver the MP4, a GIF 960 px wide under 8 MB, and a stills sheet.
</start>
```

---
