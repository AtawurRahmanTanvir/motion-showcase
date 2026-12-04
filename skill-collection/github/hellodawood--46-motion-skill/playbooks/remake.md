# Playbook: remake a reference frame for frame, with all-new content

A remake takes a video that already works (the reference) and rebuilds it so that every cut, move, camera push, typing burst and sound hit lands on the same frame, while every picture, word, colour, face, logo and sound is yours. This file is the whole method: getting a clean source, pulling every frame, finding the cuts, measuring every moving thing, checking the numbers, fitting each move with its own curve, rebuilding shot by shot, and proving the result with side-by-side and stacked sync checks. Every rule has a number, the reason it works, how to apply it, and the failure that taught it.

Read it before you open the reference. Keep sections 4 to 9 open while you build.

## How to read this file

**Labels.** Every number carries a label.

| Label | Meaning |
|---|---|
| **[MEASURED]** | Read off the pixels or the audio of a real film with code (numpy, frame by frame), or counted on a real render. |
| **[RULE OF THUMB]** | A threshold or target we set after repeated builds, or a ruling the director gave after watching a render. It worked in practice; nobody measured it from one film. |
| **(arithmetic)** | Follows from the numbers given, no guess involved. |

**Words used everywhere.**
- **Frame:** one still picture of the video. "f120" is frame 120, counted from 0.
- **REF:** the reference video you are remaking. **Ours:** your render.
- **Cut:** a frame where one shot ends and the next begins.
- **Track:** a list of measured numbers, one per frame (for example a card's left edge on every frame).
- **Hold:** frames where nothing changes.
- **Still:** one rendered frame saved as a picture. **Contact sheet:** a grid of small frames on one image.
- **Keyframe:** a frame where you set a value; the frames between are filled in by a curve.
- **Whip:** a very fast camera move that smears into a cut. **Drop:** the moment the full music kicks in.
- **BPM:** beats per minute. **Beat phase:** the time of the first beat. **Onset:** the start of a sound.
- **Subframes:** several renders inside one frame, averaged together to make real motion blur.
- **Mux:** put the audio and the video into one file.
- **d:** the mean absolute difference between a frame and the one before it, measured on a small grey copy (192x108), on a 0 to 255 scale. It is how the tools see motion.
- **The director:** the person who judges the film and gives notes. Their word beats any rule here.

**Units.** Positions are in REF pixels unless a line says otherwise. Frame numbers are REF frame numbers at REF's own frame rate unless a line says otherwise.

**The toolkit.** Every `$SKILL/tools/remake/*.py` command below is a small numpy + Pillow script (no other Python packages). Run them from the film folder. `tools/README.md` lists them all with what each one can and cannot see. `$SKILL` is the skill folder (`setup.md`).

---

## 0. The remake on one page

1. Get the best copy of REF you are allowed to use: 1080p or more, its native frame rate (R5 to R7).
2. Pull out every frame, 0-based, and the audio (R8).
3. Find cuts, holds and stepped frames with `cuts.py`; confirm every cut by eye with `around.py` (R9 to R12).
4. Measure every moving thing per frame into `measure/*.json`: camera, element boxes, cursor, text, blur, typing, beat grid (R13 to R20).
5. Run `validate_tracks.py` and fix every single bad reading by hand (R21 to R23).
6. Fit each move with its own curve, or interpolate through clean samples; never smooth a whole track (R24 to R28).
7. Write the keep / change / ban brief with a slot table for every word; rewrite all copy (R29 to R36).
8. Build the engine yourself; split shots across builders only for long films; verify every shot against REF before the next (R37 to R46).
9. Prove sync with numbers and with your eyes: `gate.py`, `stack.py`, `scan.py`, `flash_scan.py`, the stacked sync video (R47 to R53).
10. Deliver the remake, the side-by-side, the stacked sync check and the list of every remaining difference (section 10).

### Set up the film folder (5 minutes)

```bash
export SKILL=~/.claude/skills/46-motion-skill
mkdir -p ~/films/my-remake/ref && cd ~/films/my-remake
cp /path/to/the/reference.mp4 ref/src.mp4                      # a copy you are allowed to use (R2)
python3 $SKILL/tools/extract_ref.py ref/src.mp4                 # every frame 0-based in ref/full/, ref/audio.wav, fps and size printed
cp $SKILL/engines/html/index.html . && mkdir -p shots data measure out
```

What you should see: `ref/full/f0000.jpg` onward, as many files as the reference has frames, and a line with the exact frame rate (for example 30000/1001). Below 1080p the script warns you: stop and read R5.

The engine you build on is `engines/html/` (reference: `engines/html/README.md`). Its `render.mjs compare` mode makes the REF | ours | overlay sheets, and `full` refuses to render while `data/tracks.js` has outliers.


---

## 1. What a remake is

### R1. Two tests at once: clearly synced side by side, unrecognisable alone [RULE OF THUMB]

**Rule.** A finished remake passes both:
1. Played next to REF, frame-locked, it is obviously the same film: same cut frames, same moves, same timing, same layout slots, same camera, same beat grid.
2. Played alone, nobody can tell what it was made from: every image, object, word, colour, texture, background, interface, logo, face, font, piece of music and sound effect is different.

**Why.** Fail test 1 and the side-by-side looks sloppy, which is the version people share. Fail test 2 and it is a rip-off.

**How.** Write both tests into the brief (R29) and check both at the end (R35, R47).

**Taught by.** The director's bar for a synced remake, in their words: "If they're side by side you can tell they're clearly synced, but if they're not together you can't recognize that it's referenced from this video." On the launch-ad remake, the side-by-side became the most-viewed post of its series; the remake alone was not what people rewatched. The side-by-side is part of the product, not a by-product.

### R2. Copy structure and motion only [RULE OF THUMB]

**Rule.** Study only references you can legitimately watch and keep for study. Never ship any of REF's footage, music, voice, logos, product screens or words. REF pixels are used for measurement and for the comparison videos, nothing else. REF audio is never muxed into a deliverable. Name the original when you post a side-by-side.

**Why.** Timing and choreography are craft you can learn from. The assets are someone's work.

**How.** Many platforms' terms do not allow downloading their videos. If you cannot get the file legitimately, ask the creator for it or pick another reference.

**Taught by.** The timing-locked mixed-media remake wrote this into its spec as its originality rule: "REF supplies frame numbers, motion curves and the kind of each event. Nothing visual is traced or sampled from REF."

### R3. Learn the idea, never copy the decorations [RULE OF THUMB]

**Rule.** From any reference, take the idea, the camera, the motion and the level of design quality. Do not copy its decorations (glows, blobs, particles, badges, ornaments). Every element on screen must come from your real product, site or brand, or have a clear reason to be there. When unsure, remove it.

In a frame-locked remake (the director asked for "1:1" or "frame by frame") every timed slot stays, but what fills it is yours and must earn its place. If a slot exists only to decorate and your world has nothing that belongs there, leave it out: the sync is read through the moving elements, so a removed static ornament does not break it.

**Why.** A decoration lifted from someone else's film is the part that looks pasted on, and it makes the copy recognisable.

**Taught by.** A landing-page fly-over followed a reference prompt's line about "two huge soft blurs" drifting into the end card. The director's note: "What are these things? Learn, don't copy."

### R4. Write down what every copied effect does, or drop it [RULE OF THUMB]

**Rule.** For every effect you take from REF, write one line on what it does and why. If you cannot explain it, do not build it.

**Why.** An effect copied without its purpose turns into a stray shape in your frame.

**Taught by.** A "gooey press" (the box edge bulging under the send button) was copied without understanding it. In the render a white half-oval popped out under the prompt box at the click. It was only caught because zoomed-in stills of the press were checked.

---

## 2. Get a clean source

### R5. 1080p or better, or state the measurement ceiling before you start [MEASURED]

**Rule.** Measure only from a reference at 1080p or above, at its native frame rate. If the only copy is smaller, look for a better one (the creator's own upload, a press kit, a higher-quality mirror you are allowed to use). If there is none, tell the director the measurement ceiling before you start and do not promise a frame-locked result.

**Why.** The acceptance tolerance is 1% of the frame: 19 px across and 11 px down at 1920x1080 (arithmetic). On a 736x414 copy scaled to 1920 wide, one source pixel is 2.6 px and one 8x8 compression block is 21 px (arithmetic). The noise is bigger than the tolerance, so every track is noise.

**Taught by.** A 49-second agent-launch remake measured from a 736x414, heavily compressed copy. Every measurement was noise, the tracks had to be smoothed to be usable, and the result read as a mushy glide (R24). The remakes that worked were measured from clean HD and 4K sources: a 1920x1080 launch ad, a 3840x2160 desktop ad, a 1920x1080 tool promo.

### R6. Probe the file exactly, and keep its frame rate as a fraction [RULE OF THUMB]

**Rule.** Read width, height, frame rate and frame count with ffprobe before anything else. Write the frame rate as the exact fraction it reports (30000/1001, not 30; 24000/1001, not 24) and use that fraction for every encode.

```bash
ffprobe -v error -select_streams v:0 \
  -show_entries stream=width,height,r_frame_rate,avg_frame_rate,nb_frames,duration -of default=nw=1 ref/src.mp4
```

**Why.** At 30 instead of 29.97 the picture runs 0.1% fast: 0.6 frames off by the end of a 20 s film, 1.8 frames by the end of a 60 s film (arithmetic). Sound hits slide off their frames.

**How.** If `r_frame_rate` and `avg_frame_rate` differ, the file has a variable frame rate (common in screen recordings and re-uploads). Extract with `-fps_mode passthrough` (older ffmpeg: `-vsync 0`) so you get the frames that are really stored, and check the count.

**Taught by.** Every reference we remade had its own rate: 29.97 (a 4K desktop ad, a square sting), 30 (a tool promo), 24 (a launch ad), 23.976 (a mixed-media piece), 60 (a 3D launch film). [MEASURED]

### R7. Render at REF's rate, or an exact multiple of it [RULE OF THUMB]

**Rule.** Your film has the same frame numbers as REF. If you want a smoother 60 fps master of a 30 fps reference, our frame 2n is REF frame n, and every value in the page must be a continuous function of the frame number so the in-between frames are real motion, not repeats.

**Why.** A frame-locked comparison needs a frame-to-frame mapping you can compute. A continuous page gives you the 60p frames for free: the same page asked for frame n/2.

**Taught by.** The voice-agent remake rendered 60 fps from a 30 fps reference ("ref frame n = our frame 2n"). Its early 60 fps cut placed 30 fps footage inside the 60 fps film, so every other frame was identical and the film read as choppy (R45).

### R8. Pull every frame, 0-based, and the audio [MEASURED]

**Rule.** Extract every frame, numbered from 0, plus the audio. Check the count.

```bash
mkdir -p ref/full
ffmpeg -i ref/src.mp4 -start_number 0 -q:v 2 ref/full/f%04d.jpg      # f0000.jpg is frame 0
ffmpeg -i ref/src.mp4 -vn -ac 2 -ar 48000 ref/audio.wav
ls ref/full | wc -l                                                   # must equal nb_frames from ffprobe
```

Use `f%05d.jpg` (and `PAD=5` for the engine tools) when the film has more than 9,999 frames. The `tools/remake` scripts accept 4, 5 or 6 digits.

**Why.** A frame-locked remake is checked by frame number. If your numbering starts at 1 and REF's at 0, every cut you build lands one frame late.

**Taught by.** One teardown wrote frames as `f_0001.jpg` for frame 0 (1-based files, "file name = frame + 1"), others as 0-based files. Mixing the two shifts every cut by one frame without any error message. Off-by-one cuts do happen: in the 4K desktop ad, two cuts were built 1 frame late and had to be found and moved on the comparison sheets. [MEASURED]

---

## 3. Teardown: cuts, holds and stepping

### R9. Find cuts from numbers, then confirm every one by eye [RULE OF THUMB thresholds, used in close variants on 6 teardowns]

**Rule.** Compute d for every frame. A cut candidate is d > 8 and more than 2.5 times the median of its 13 neighbours. Then open the frames around each candidate and decide.

```bash
python3 $SKILL/tools/remake/cuts.py ref/full 29.97          # cut candidates, holds, stepping; writes measure/diff.npy
python3 $SKILL/tools/remake/around.py out/cuts.jpg ref/full 52 76 94    # rows of f-2..f+2 around each candidate
```

**Why.** Numbers find every candidate; only eyes can tell a cut from a fast entrance.

**How.** `cuts.py` also lists weak candidates (d > 3 and more than 6 times the local median): a cut between two similar frames can have a low d. One reference had a visual cut at f36 that barely moved the number. [MEASURED]

**Taught by.** Every remake that worked started with this list. Our own test clip shows why the eye check matters: `cuts.py` flags f6, which is the first frame of a card flying in, not a cut.

### R10. Sort candidates into four kinds [RULE OF THUMB]

**Rule.** Label each candidate as one of:
- **hard cut** (new shot),
- **in-shot swap** (content changes, camera continues),
- **fast entrance** (a big element arrives in one frame),
- **flash or glitch frame** (one frame of a different picture, part of the edit).

Only hard cuts become shot boundaries. Flash frames are reproduced as single frames on the same numbers.

**Why.** Treating a fast entrance as a cut breaks a continuous move into two shots, and the move restarts.

**Taught by.** A 22-second tool promo had a glitch montage in f1 to f11 where every frame differed, an "echo" frame at f114 showing four ghost copies, and a held end card from f619. Each needed its own label before building. [MEASURED]

### R11. Find REF's holds and stepping, then keep the holds and drop the stepping [MEASURED]

**Rule.** `cuts.py` lists held frames (d < 0.15) and checks whether single repeats occur on a fixed period inside motion.
- **Holds** (REF stops to let you read): keep their start and end frames. Inside the hold, either reproduce it as a hold (strict frame lock) or carry a slow push of about 0.25% scale per frame so the frame never goes dead. Two later remakes chose the push. Choose once per film and write it in the brief. [RULE OF THUMB]
- **Stepping** (REF animates at a lower rate inside its file, for example every third frame repeats in a 30 fps file = a 20 fps animation): never copy it. Render smooth motion and match the timing of each move.

**Why.** Holds are part of the timing; stepping is a property of how REF was exported, and copying it makes yours look cheap at full speed.

**Taught by.** The voice-agent reference turned out to animate at 20 fps: every third 30 fps frame was a duplicate through the whole film (pan difference 0, correlation about 1.0 at f31, f34, f37 ...). [MEASURED] The agent-launch reference had reading holds at f245 (10 frames), f350 (14), f755 (14), f770 (9), f786 (10) and f1453 (7); the remake kept the timing and replaced pixel-dead holds with a slow drift. [MEASURED]

### R12. Read every frame, not every second frame [MEASURED]

**Rule.** Build the shot table and the event timings from all frames: contact sheets at 2 per second for the overview, then every frame around each event.

**Why.** Events in launch films happen on single frames: a word lands, a flash fires, a card snaps. Sampling every second frame halves your timing accuracy and misses one-frame events.

**Taught by.** The mixed-media remake's first spec took its event timings from contact sheets that showed every second frame, plus whole-frame numbers (mean colour and global shift per frame). A fresh motion critic counted 51 timing errors in it and scored it 3/10. The second spec re-timed every event and added per-object tracks. [MEASURED]

---

## 4. Measure everything that moves

### R13. Measure, don't describe. REF frames are the truth; the spec is a guide [RULE OF THUMB]

**Rule.** Every number in the spec comes from code reading pixels: positions, sizes, colours, blur, timings. Never "about half a second". Store long per-frame arrays in `measure/*.json` (one file per element or camera), not in prose. When the spec and a REF frame disagree, the frame wins.

**Why.** A described film is a guess, and the model's guess is the average version. Measured motion is the reason remakes look premium while from-scratch films look generic.

**How.** The spec header says how each kind of number was measured and how far to trust it, for example "cursor tip = top-left-most black pixel, plus or minus 4 px".

**Taught by.** "Copy this video" without measuring produced a rough version that felt off everywhere: the model watched and described, like recalling a film from last week. Every remake that worked measured first.

### R14. The camera: track the background, mask what moves on its own [MEASURED]

**Rule.** Measure each shot's camera (zoom and pan per frame) from the background, with the moving interface masked out.

```bash
python3 $SKILL/tools/remake/camera.py 0 51 --mask 600,700,3300,1500          # chained frame to frame
python3 $SKILL/tools/remake/camera.py 94 117 --anchor 94 --work 768           # every frame against f94: no drift
```

Output `measure/cam_F0_F1.json`: `[s, tx, ty, peak]` per frame. A point p of the shot's first frame sits at `s*(p - C) + C + (tx, ty)` on frame F (C = frame centre). For a CSS transform with `transform-origin: 0 0` (as in R39), convert once: `tx0 = tx + Cx*(1 - s)`, `ty0 = ty + Cy*(1 - s)`.

**Why.** The camera is what makes a film feel shot rather than animated. Phase correlation (a Fourier-transform method that finds how far one picture is shifted from another) reads it to about one working pixel.

**How.**
- Readings are good to about one working pixel: 5 px on a 1920 frame at the default `--work 384`; use `--work 768` for slow drifts. Peak (match quality, 0 to 1) under about 0.2 means the reading may be unreliable: look at those frames [RULE OF THUMB: one remake trusted phase correlation only above 0.2]. [MEASURED on test clips: a known pan was recovered within 1.2 px, a known 1.14x zoom within 0.002]
- Chained readings drift a little per frame; `--anchor` registers each frame straight against one frame and does not drift, for shots that zoom less than about 1.3x.
- A plain flat background has nothing to lock onto. Track the element's box instead (R15).
- If the residual rises mid-shot, two layers are moving separately: measure them separately (R39).

**Taught by.** In the 4K desktop ad, the camera tracker was fooled on a dark window over a flat warm page; the window's measured box replaced it. In the same film the residual rose on a shot where the window and the wallpaper moved separately; measuring the layers separately revealed two cameras. [MEASURED]

### R15. Elements: a box per frame, by colour key, by background difference or by template [MEASURED]

**Rule.** For every element that moves, measure its box on every frame of its life.

```bash
# by colour: a card, a pill, a button whose fill you sampled
python3 $SKILL/tools/remake/bbox.py card 246 330 --box 0,300,1920,900 --color '#1F2430' --tol 30
# by difference from the background of the search box
python3 $SKILL/tools/remake/bbox.py headline 189 224 --box 300,380,1620,620 --thr 28
# by template: anything that keeps its look while it moves or scales (logo, window, icon)
python3 $SKILL/tools/remake/tmatch.py logo 300 820,420,1100,660 281 334 --smin .4 --smax 2 --sstep .02
```

**How, per kind of element.**
- **Search box:** tight around the element's whole path, free of other moving things.
- **Clipped by the frame edge:** while an element enters or leaves, track the edge that stays inside the frame. A box clipped at the frame edge reports a false width.
- **Text:** the ink box of a word gives its left edge, cap top and baseline. Font size in px is about cap height / 0.72 for Inter-like grotesks [MEASURED on a launch ad: cap 59 to 64 px read as 82 to 89 px type; cap 236 px as about 330 px]. Text colour is the mean of the darkest 4% of the word's box (anti-aliasing makes thin strokes read lighter).
- **Flat colours:** the median of a flat patch, with the frame and region written next to the hex.
- **Rotation:** the angle of the long axis of a colour-keyed mask (principal component analysis, PCA, on the mask's pixel coordinates). A spinning logo's rotation was read this way, from -90 degrees at f281 to 0 by about f300. [MEASURED]
- **Corner radius:** fit a circle to the first edge pixel of each row near a corner; fit error under 0.8 px. [MEASURED]
- **Blur:** `blur_sigma.py` gives the Gaussian sigma that makes a sharp frame of the same content match the blurred one, plus the direction from the x and y gradients. Under about 0.35 px it is compression noise. [MEASURED on test frames: 2 and 9 px blurs read as 2.0 and 9.25 px]
- **Wipes and transitions:** coverage per frame = the share of pixels already showing the incoming shot. Drive your transition from that array, whatever its shape.
- **Soft colour fields:** for each of 33 columns, the y where saturation reaches 50% of the field's full value, and the softness (distance from 15% to 85%). A Gaussian edge's softness is 2.07 sigma. [MEASURED on a 4K ad's moving gradient]

**Why.** "Same pose on every frame" needs a number per frame for every moving thing. Prose positions are only good for the frames you happened to look at.

**Taught by.** The launch-ad remake measured positions and sizes from ink bounding boxes per frame and was built against the stacked check, with its few drifts listed; the agent-launch remake pinned positions at 0.5 s samples and interpolated between them, and its node graph and canvas layouts stayed approximate. [MEASURED]

### R16. The cursor: tip per frame, press curve, and which space it lives in [MEASURED]

**Rule.** Measure the cursor tip on every frame, the press frames and the press scale curve.

```bash
python3 $SKILL/tools/remake/cursor_tip.py cur 15 44 3599 1565        # start from the tip you read by eye on f15
```

**How.**
- An arrow cursor's tip is the top-most, then left-most pixel of its black body. On clean frames this is good to about plus or minus 2 px; on a launch ad a connected-blob detector gave plus or minus 4 px. [MEASURED]
- Check whether the cursor lives on the screen or in the scene: in the 4K desktop ad it scaled with the camera ("scene space"), so its template had to be scaled by the camera's zoom on each frame. [MEASURED]
- Measure the press: in one reference the icon under the cursor squashed 17% (440 to 366 px tall) over 4 frames down and 5 up, the running dot appeared on the press frame, and the click sound sat one frame before the squash peak. In another the cursor itself went 1, 0.52, 0.75, 0.9, 1.05, 1.0 over about 7 frames. [MEASURED]
- Where the cursor leaves the frame, write the gap and say how you filled it (the desktop ad interpolated f0 to f15 and listed it as a known residual).

### R17. Typing: characters per frame, as an array [MEASURED]

**Rule.** For every typed field, record the character count on every frame, the first and last frame, and the caret's blink period.

**Why.** Typing rhythm is one of the first things a viewer reads. A constant rate looks robotic; REF's bursts and pauses are the human feel.

**How.** Read the count from the ink box's right edge against the measured width of each prefix, or by eye frame by frame for short lines. Measured rates: about 1.4 characters per frame in a 4K ad's composer, about 0.75 per frame with a 1-frame pause every 2 to 3 characters in a sting, about 0.8 per frame in a tool promo (25 characters over f78 to f108). [MEASURED] If your line is a different length, keep the start frame, the end frame and the burst pattern, and stretch the per-frame counts.

### R18. Sound: the beat grid, every hit, every word [MEASURED]

**Rule.** Measure REF's tempo and beat phase, the drop, the silences, every sound-effect hit as a frame, and word timestamps for any voice.

```bash
python3 $SKILL/tools/remake/audio_grid.py ref/audio.wav 29.97 --side     # --side: L-R only, the centred narrator cancels out
```

**How.**
- Write the grid as a formula in the spec: beat k = t0 + k x 60/BPM s. A launch ad: 0.34 + k x 0.5767 s (104.05 BPM). A sting: 0.048 + 0.4838 x k s (124 BPM). [MEASURED]
- Tempo from onset autocorrelation can land on half or double the true tempo (one promo read 71 BPM for a 142.5 BPM track). Check against the picture. [MEASURED]
- Phase from the onset envelope can sit 20 to 35 ms off. For a tighter phase, slide one isolated kick along the audio (a matched filter). [MEASURED]
- A narrator mixed dead-centre disappears in the side channel (left minus right), so tempo and hits can be measured without the voice. [MEASURED on a launch ad]
- Time a whoosh by its loudest point, which is where the cut is; its first rise starts 100 to 600 ms earlier. [MEASURED: a remake whose whoosh files peaked late made every whip hit read about 0.6 s late]
- Speech-to-text word times drift up to 0.8 s across long pauses. Split the audio into speech islands (stretches between silences) and transcribe each one separately. [MEASURED]
- The tools cannot hear. Which hit is a click, a whoosh or a drum is a guess from numbers: label it a guess.
- Your own music goes on REF's grid: measure your licensed track's BPM, stretch it with ffmpeg's `atempo` filter by REF BPM / track BPM, and cut it on its own beats so its drop lands on REF's drop frame. A launch-ad remake measured its track at 110.00 BPM, stretched it by 0.945909 to 104.05 BPM and landed the drop on the film's button press. [MEASURED] `playbooks/sound-design.md` covers the mix.

### R19. Write the units on every track [MEASURED]

**Rule.** Every track file says which pixel space it is in, and you convert once, when you build `data/tracks.js`.

**Why.** Measurements are often taken on shrunk copies. Forgetting one scale factor moves everything by 2x or 6x.

**Taught by.** The mixed-media remake's spec had a units check: the extracted frames were 1440 px wide, phase-correlation shifts were measured at 480 px and multiplied by 6, so the tracks were in 2880 px units, the same as the stage. A 4K reference measured at 3840 px went onto a 1920 px stage rendered at device scale 2, so every track was halved once on import. [MEASURED]

### R20. SPEC.md: the format [RULE OF THUMB]

Write `SPEC.md` before building. Sections:

1. **Header:** file, resolution, exact fps, frame count, duration, audio format. "Truth lives in ref/full; this file is a guide." How each kind of number was measured and its accuracy.
2. **The film in one paragraph.**
3. **Style tokens:** colours sampled as hex (frame and region next to each), type sizes from cap height, the closest font family for each use, radii, shadows.
4. **Motion motifs** that repeat (M1, M2 ...), each with its measured numbers, built once and reused. Example from a launch ad: "Ember word reveal: each word enters 2 to 3 frames apart; frame 0 opacity 0, blur 8 px, x +24 px; frames 0 to 4 opacity to 1 and blur to 0; colour cools from hot orange to near-black over 10 frames." [MEASURED]
5. **Shot table:** id | f0-f1 | content | transition in | transition out | camera | luminance.
6. **Per-shot detail:** per-frame numbers for every move (or the track file that holds them).
7. **Verbatim on-screen text in order, with character counts.** These are slots to replace, never to reuse.
8. **Audio:** beat formula, drop, loudness per section, hit table (frame, kind as a guess), voice line table.
9. **NOT PINNED:** every estimate you could not measure, and the biggest measurement gap. Example: "Per-element tracks were not extracted for the node graph; positions pinned at 0.5 s samples."

A launch-ad spec at this level ran to about 630 lines for 65 s and 40 shots, with 7 motion motifs. [MEASURED]

---

## 5. Validate every number before anything uses it

### R21. One bad data point is one visible glitch [MEASURED]

**Rule.** Before every render, check every measured track for one-frame outliers. The render does not start while any exist. Fix each single bad reading by hand (or with `--fix`, which replaces it with the mean of its neighbours). Never smooth a whole track to hide them.

```bash
python3 $SKILL/tools/remake/validate_tracks.py measure/*.json data/tracks.js --tol 25 --cuts 52,76,94 --only 0,1,2,3
```

An outlier is a value that jumps away from both neighbours by more than the tolerance while the two neighbours agree with each other: a real fast move changes steadily, a bad reading spikes and comes back.

**Why.** The director reads a one-frame jump as a "random glitch". It is never the easing; it is always one number.

**Taught by.** The 4K desktop ad had three visible glitches, all single data points or a bad start pose:
- "Lags for a minute between 09 and 010, goes sideways": one logo x reading of 4 at f299 made the lockup lurch sideways.
- The prompt showed above its position for a moment, around 16 to 17 s: one polluted text-top reading at f515 made a line flash above its place for one frame.
- Windows popped in late: the fly-in start pose was measured too far away (R22).
[MEASURED] After that, the render script ran the validator first and refused to start on any outlier.

### R22. Check first and last readings, and measure start poses close [MEASURED]

**Rule.** The validator also checks each track's first and last value against the line through the next two. When a move starts with a real sharp jump, look at it, then allow it explicitly with a reason (`--allow card.json@f246`).

**Why.** Endpoints are where trackers fail most: the element is half hidden, blurred, or still entering.

**How.** Start poses for fly-ins are measured on the first frames the element is visible, and fitted on overlay sheets (R40). A far start pose makes the element appear late.

**Taught by.** The desktop ad's window fly-ins used a far start pose; the windows popped in late. The fitted close pose was +150 px x, +300 px y, rotateX 58 degrees, rotateY -28 degrees, scale 0.82, perspective 1600 px, with progress 0, .3, .7, .9, .97, 1 over 5 frames and 3 to 4 frames of stagger between windows. [MEASURED] The same film's allow-list carried entries like "REF real slide start (ease-out from 1080)", each with its reason.

### R23. A gap is a question, never a silent fill [RULE OF THUMB]

**Rule.** When a tracker finds nothing on a frame, it writes null. You look at that frame and decide: the element is hidden, off frame, or the tracker failed. Write what you decided in the spec.

**Taught by.** The mixed-media remake's letter tracks had gaps filled linearly and jump flags left "to be confirmed by eye". Writing them down is what made them checkable later. [MEASURED]

---

## 6. Fit each move with its own curve

### R24. Never blanket-smooth measured motion [MEASURED]

**Rule.** Do not run a smoothing filter or a generic easing curve over measured tracks. Smoothing moves the measured samples; that kills the snap (the big first frames of an entrance) and leaves a mushy glide.

**Why.** Premium launch motion is a fast start and a soft settle. A smoother averages the fast start into its neighbours.

**Taught by.** The agent-launch remake failed this way. Its tracks came from a 736x414 copy, were pinned at 0.5 s samples, and were cleaned with a local cubic regression over an 11 to 15 frame window plus forced monotone runs. The timing lined up, the scores missed it, and the motion read as a mushy glide. The director's diagnosis: the motion came from a formula, not from the reference. [MEASURED]

### R25. Clean tracks: interpolate through every sample, never across a cut [MEASURED]

**Rule.** When a track is clean (a 1080p+ source, validated), use the measured value on every whole frame, unchanged. Between frames (for subframe motion blur and 60 fps masters), interpolate with a curve that passes through every sample: Catmull-Rom (a smooth curve through each point in turn) through the samples, or a monotone cubic (Fritsch-Carlson, which never overshoots between points) through sparse keys.

Three exceptions:
- **Never interpolate across a cut.** Between the last frame of a shot and the cut, continue the outgoing shot's motion (extrapolate) instead of blending toward the next shot's values.
- **Stepped content stays stepped.** Typing, counters and per-frame glitch montages use the whole frame they belong to, so subframes never blend two characters or two numbers.
- **Accelerating exits into a cut keep their authored ease-in.**

**Why.** Interpolating through the samples keeps every measured pose; it only adds the in-betweens.

**Taught by.** The tool-promo remake's 60 fps layer did exactly this and kept its 30 fps measured motion intact at 60 fps. [MEASURED]

### R26. Noisy tracks: fit each move separately: start, shoot-out, settle [MEASURED]

**Rule.** When a track is noisy, cut it into moves (each from its last rest frame to its settle frame) and fit each move with its own curve. Arrivals use the snap-settle family; exits into a cut use an accelerating curve. Check the worst error against the 1% tolerance and look at the stacked sheet.

```bash
python3 $SKILL/tools/remake/fit_move.py measure/card.json 0 245 265 --target 1080      # an arrival
python3 $SKILL/tools/remake/fit_move.py measure/cam_0_51.json 2 43 51 --exit           # an accelerating exit
```

- **Arrival:** p(0) = 0, p(n) = 1 - a x r^(n-1). 1 - a is how much of the move happens on the first frame; 1 - r is how much of the remaining distance is covered on each later frame. `fit_move.py` prints the per-frame table, a and r, the worst error in px and a JavaScript line to paste.
- **Exit:** p(n) = (g^n - 1) / (g^N - 1), g = growth per frame.

**Why.** One curve per move keeps each move's own start, speed and landing. One curve for the whole film is the same as smoothing.

**Taught by.** On a test clip moved by a = 0.61, r = 0.78, `fit_move.py` recovered a = 0.605, r = 0.786 (worst error 2.75 px on a 500 px move) and an exit's growth of about 1.6 per frame. [MEASURED] After the agent-launch failure, the rule became "hand-chosen curve per move: start, shoot-out, settle; check it by watching, not only by the score".

### R27. The numbers measured so far [MEASURED]

Use these to judge your fits, and as defaults where a remake has a gap. In a remake, REF's own numbers always win.

| Move | Measured numbers | Source |
|---|---|---|
| Entrance (snap-settle) | p(n) = 1 - 0.61 x 0.78^(n-1): 0.39, 0.52, 0.63, 0.71, 0.77, 0.82, 0.86 ... within 1 px after about 14 frames | 4K desktop ad, 30 fps |
| Same curve, three elements | window rise .38 .53 .64 .73 .80 .85; headline settle .39 .55 .66 .73 .79 .84; card slide .54 .64 .70 .75 .78 (a harder 2-frame snap, then the same tail) | 4K desktop ad |
| Arrival share per frame | 11 to 19% of the remaining distance per frame | square sting, 29.97 fps |
| Exit into a cut | last 6 to 10 frames accelerate about 1.5x per frame: 3, 4, 5, 8, 12, 18, 32 px | 4K desktop ad |
| Window exit | 2, 2, 4, 4, 4, 8, 8, 12, 18, 24, 42 px per frame (3840 px units) | 4K desktop ad |
| Whip pan | ease-in over about 30 frames from -4 to a -380 px/frame peak, then a mirrored ease-out of about 25 frames inside the next shot | voice-agent launch, 30 fps, 1920 px |
| Camera U-shape | 30, 22, 16, 12, 10, 10, 12, 16, 20, 28, 40 px per frame across a screen | launch-film reference |
| Motion-matched cut | lockup width 1231 to 908 px accelerating over f24 to f36; next shot enters at scale 1.31 and decelerates to 1.0 by f44 | 65 s launch ad, 24 fps |
| Word pops | every 3 to 4 frames (+0, +3, +7, +10, +13, +17, +20), each fading in over 2 frames | 4K desktop ad |
| Slot roll | old word -1, -4, -8, -16, -32 px over 5 frames; new word +44, +20, 0; blur = offset / 14 px | 4K desktop ad |
| Logo spin-in | -90, -64, -52, -43, -36, -30, -25, -21, -18, -15 ... 0 degrees by about frame 20, scale 1.96 to 1 on the same decay | 4K desktop ad |
| Dock build | empty pill on frame 0; icons on frames 1, 3, 4, 6, 7, each landing 18 px right and settling in 2 frames | 4K desktop ad |
| Holds | drift 0.3 to 0.6% scale per frame, or pan 2 to 12 px per frame, on every hold | 65 s launch ad |

### R28. Sparse keyframes: a monotone cubic through the keys, not straight lines [MEASURED]

**Rule.** When you author a move as a few keyframes (not a per-frame track), connect them with one monotone cubic spline. Do not use piecewise-linear keyframes or an ease that stops at every key.

**Why.** Straight segments change speed suddenly at each key; at 60 fps that kink reads as judder. An ease that returns to zero speed at each key makes the move stop and start.

**Taught by.** The voice-agent remake's second version was called "choppy". Causes found: piecewise-linear keyframe tables, an ease that stopped at every key, a lightly smoothed pan interpolated linearly, 30 fps footage played inside a 60 fps film, and hard on/off flashes and wipe edges. After switching to monotone cubic splines, a Gaussian plus Catmull-Rom pan, crossfades between adjacent footage frames, eased fades and slow drifts on every hold, the scan of the encoded film went from 30 frozen runs to 0 and from 51 jerky steps to 17. [MEASURED]

---

## 7. The swap brief: keep, change, ban

### R29. Write the KEEP list as numbers [RULE OF THUMB]

**Rule.** KEEP, measured, not eyeballed:
- every cut frame and shot length,
- every layout slot, element size and position per frame,
- every entrance, settle and exit frame, and its easing,
- every camera move,
- typing cadence (characters per frame), cursor path and press frames,
- transition coverage per frame,
- luminance per shot (dark where REF is dark),
- blur on or off per move,
- REF's holds,
- the beat grid, the drop frame and every sound hit time.

**Why.** Each of these is something a viewer lines up between the two halves of a side-by-side.

**Taught by.** The voice-agent remake inverted the tone of one shot (white where REF was dark), and a critic flagged that it hurt the sync read even though every move was on time; "tone matches the reference" became a rule for every later round. [MEASURED]

### R30. Write the CHANGE list: everything you can see or hear [RULE OF THUMB]

**Rule.** CHANGE, completely:

| Slot | How |
|---|---|
| Brand name, logo, product | Yours |
| Colours | Your palette by role: REF's accent becomes your accent, REF's ink your ink |
| Words | Your lines, fitted to each slot (R33) |
| Product screens | Your real screens, rebuilt in HTML from screenshots. Never invent UI; if a screen is missing, ask |
| Faces and names | Fictional personas (for example Marlow Reeve, Priya Nair) with photos you have the right to use. Never a real public figure, never the director's own name |
| Apps and objects in the frame | Invented ones that read as unfamiliar (one remake replaced a real dock with "Murmur", "Loupe", "Folio", "Cache" and "Stacks", each with its own icon) |
| Photos and footage | Your own frames, CC0 or public-domain photos, or objects drawn in code |
| Music, effects, voice | A licensed library track, recorded library effects, your voice or a premade text-to-speech voice. Never REF's |
| Fonts | A different family of the same kind (a neo-grotesk for a neo-grotesk) |
| Spelling and accent | Decide once (US or UK English), apply to every word and the voice |

**Why.** Anything left from REF makes yours recognisable, and anything invented to fill a gap makes it look fake.

**Taught by.** A tool-promo remake replaced every asset with an invented product ("Potato Studio" by an invented company) and characters drawn in code: no photo was downloaded, and nothing from the reference brand survived. It is one of the remakes that worked. [MEASURED]

### R31. A recolour is not a redesign [MEASURED]

**Rule.** Changing the colours of REF's signature shot is not enough; it stays recognisable. Change the shape family, material or object, and keep the timing, coverage and tone.

**Why.** People recognise a film by its signature shapes (a block mosaic wipe, an orb on black, a dotted wave field) more than by its colours.

**Taught by.** In the voice-agent remake, critics flagged "ref signature shot recoloured" on the circle-on-dark shot and "the ref's block wipe recoloured" on rounded-tile transitions. The fix that passed kept the measured coverage curve and replaced the shape family: film-strip slides and light leaks instead of tiles. [MEASURED]

### R32. One recolour filter over every frame, so the old brand cannot leak [MEASURED]

**Rule.** Put every colour in one palette object. For a brand swap, also run one filter over the rendered HTML of every frame that re-hues every colour in the old brand's band into your family, keeping lightness. Photos are left alone.

**Why.** Shots hard-code colours. A single filter catches the ones nobody remembered.

**How.** The launch-ad remake re-hued every warm colour (hues up to 62 degrees and from 335 degrees, saturation above 0.2, lightness above 0.12) to a blue centred on hue 211 with about plus or minus 7 degrees of spread so gradients kept some life, and never past hue 222 so nothing turned indigo. It ran on every hex, short hex and rgb/rgba value in each frame's HTML. [MEASURED] Then scan the frames for leftovers (R35).

### R33. Rewrite every word, fitted to its slot [RULE OF THUMB]

**Rule.** Never reuse REF's words, not even one line. Build a slot table: REF text, character count, your text, character count. Fit each line within a few characters of its slot (a 54-character line gets 50 to 56). For narration, match the syllable rhythm and start every line on REF's line start.

| Slot | REF (chars) | Ours (chars) |
|---|---|---|
| S1 headline | 7 words, 34 chars | "Every launch starts in one chat." (32) |
| S8 big word | 4 chars | "Ship" (4) |
| End card | 2 words | "Northwind Studio" |

For narration: each new line starts within about 40 ms of the frame where its first word appears on screen, plays as one continuous take, and is stretched only within 0.95 to 1.05 of its natural speed (one remake allowed up to 8%). Never put "..." inside a line for a text-to-speech voice: it creates a gap mid-sentence. If a line does not fit, rephrase it or re-time the picture. [RULE OF THUMB]

If your line must be longer than its slot, change the timing to fit the words: extend that shot by a whole number of music beats, shift everything after it by the same amount, and in the side-by-side hold REF at that point (with a slow 2% push, never a dead frame). Never cram a longer line into REF's slot.

**Why.** Words are the most recognisable part of a film. Slots that keep their length keep the layout and the timing.

**Taught by.** The 4K desktop ad's first cut kept REF's lines because the brief said "words kept unless changed". The director: "You copied every word." All copy was rewritten. [MEASURED] The voice-agent remake kept a narration slot after its script changed and got rushed voice, text lagging the voice and a line flashed for 1 s; that is where the "extend by whole beats" rule came from. [MEASURED] A mixed-media remake used placeholder Latin fitted to REF's word and letter counts (3, 2, 3, 4 letters) when the director chose a placeholder theme. [MEASURED]

### R34. Word-width differences: keep the anchors, absorb the change, report it [MEASURED]

**Rule.** When a swapped word is longer or shorter, keep every shared element on REF's positions and absorb the difference in the swapped element, or scale the whole lockup to REF's span. List every such difference with frame numbers.

**Taught by.** A 14-letter product name replaced a 5-letter one in a logo lockup: the lockup was kept centred on the frame centre (REF's centre sat at x 893 of 1920) and the mark slid further left; the difference was listed as forced by the swap. A square sting scaled its whole header lockup to REF's span instead. [MEASURED]

### R35. The unrecognisable test [RULE OF THUMB]

**Rule.** Before calling the remake done:
1. Scan every frame of yours for REF's brand colours.
   ```bash
   python3 $SKILL/tools/remake/brand_scan.py frames '#7A1F5C,#E0442E' --tol 18 --min 0.002      # REF's brand hexes from SPEC.md
   ```
2. Look at 6 stills of yours alone (the opening, a typing shot, a press, an interface swap, a transition, the end card). Ask: is any word, logo, screen, face or signature shape from REF visible? Would someone who knows REF name it from one of these stills?
3. Give a fresh critic yours alone and ask it to name the source. It must not be able to.

If any still fails, change that still's look (colour, type, subject, shape family) without moving anything.

### R36. Judge "at least as expensive as REF, frame against frame" [MEASURED]

**Rule.** The look bar for every still is: does ours look at least as expensive and polished as REF at this frame, at full resolution? Sync and distinctness do not count toward this question.
- For references whose look depends on real products or photography, use photoscanned CC0 models lit with a studio HDRI image (a 360-degree photo of a real lighting setup that lights 3D objects realistically), pre-rendered at high anti-aliasing. Never hand-modelled 3D primitives.
- Prove 2 shots at full resolution against REF before rebuilding everything.
- Judge at 1920 px, never on 960 px previews.

**Why.** Code renders flat interface and type crisply; it renders home-made 3D objects as plastic.

**Taught by.** The voice-agent remake ran 12 critic rounds scoring 5 to 7 out of 10 while the director called it "super low quality". Causes: critics were asked about sync and distinctness, not expense; props were hand-modelled in three.js (plastic in software WebGL); the palette was blue-on-blue with scanlines, a fake REC overlay and hexagon bokeh; everything was judged on 960 px previews. The remakes that passed were interface, type and flat design, which code renders crisply. [MEASURED]

---

## 8. Build shot by shot

### R37. The lead measures, builds the engine and checks every shot personally [MEASURED]

**Rule.** You (the lead session) do the teardown, the measurements, the spec and the engine yourself. Builders (separate agents) only build the shots assigned to them, each in its own file. You view every shot REF against ours before accepting it. Never relay a builder's "matches" without looking.

Team size that worked:
- up to about 30 s: one session builds everything (a 22 s, 13-shot promo was built by one builder);
- longer: one builder per contiguous frame range, plus one audio agent, plus you as engine owner and integrator (a 65 s, 40-shot ad: 4 builders + audio; a 71 s, 60 fps 3D film: 6 builders + audio). [MEASURED]

**Why.** The person who measured knows which numbers to trust. A messenger cannot judge a builder's work.

**Taught by.** The agent-launch remake: the lead handed the whole film to one agent and acted as a messenger; the storyboard critic and the per-shot side-by-sides were skipped; the agent trusted its own numbers. It failed. The launch-ad and tool-promo remakes, where the lead studied REF frame by frame, built the engine and viewed every shot, worked. On a 71 s film, a single session forgot what it had built earlier and fixing one scene broke another. [MEASURED]

### R38. The engine: REF's frame numbers, REF's shot ranges, measured data in [RULE OF THUMB]

**Rule.**
- One HTML page at REF's native resolution (or a 1920 stage rendered at device scale 2 for a 4K reference). `seekFrame(F)` draws frame F as a pure function of F: no timers, no `Date`, no `Math.random` (use a seeded hash), no CSS transitions, nothing carried between frames. `window.ready` only after fonts and every image have loaded.
- Shots register with REF's own frame ranges: `SHOT({id: 'S6', f0: 153, f1: 187, render(lf, F) {...}})`.
- Measured tracks live in `data/tracks.js` (`window.TR = {"<frame>": {key: [numbers]}}`), built once from `measure/*.json` with every unit conversion written in the build script (R19). Shots read them with a lookup that interpolates between frames (R25).
- One definition of every shared component (cursor, logo, window, avatar), in the shared core. Builders never edit it; they ask you.
- Drive every visible moving piece from a measured track. Randomised bursts and particles never line up when stacked.
- Long generated data (per-frame kinematics) can be baked into a shot file by a build script from its source plus a JSON file; edit the source, never the generated file.

**Taught by.** The launch-ad remake ran on this exact contract (`SHOT({id, f0, f1, render(lf, F)})`, builders writing only `shots/<G>.js` with helpers prefixed by their group letter, the core off limits). One of its shot files, and two in the 71 s 3D launch, were generated by a build script from a source file plus measured per-frame data. [MEASURED]

### R39. At least two cameras per shot: background and interface [MEASURED]

**Rule.** Build every shot as at least two layers with their own transforms: the background camera and the interface camera. Compose a shot's base pose with the measured relative camera: `pose = compose(base, measured)`, where `compose(b, r) = [r.s*b.s, r.s*b.tx + r.tx, r.s*b.ty + r.ty]`.

**Why.** Layers moving at different rates is what sells "camera" (parallax). One transform for everything looks like a slide being zoomed.

**Taught by.** In the 4K desktop ad: the dock sat at 0.75x the wallpaper's zoom for f1 to f23, then snapped to 1.0 on a jump frame; in a whip the dock led the wallpaper by about 50 px; in a close-up the window only panned while the wallpaper zoomed; in another shot the windows only glided up while the wallpaper zoomed out. [MEASURED]

### R40. The per-shot loop: compare, stack, number, then the next shot [RULE OF THUMB]

**Rule.** For each shot, before starting the next:
1. Render stills of its first frame, last frame, every keyframe and 2 frames into each transition, and look at REF | ours | 50% overlay for each (the engine's `compare` mode). The overlay column shows any position or size mismatch as a double edge.
2. Build a stacked sheet over the whole shot and look at it.
   ```bash
   python3 $SKILL/tools/remake/stack.py out/sync/S6.jpg 153 187 --n 10 --blend
   ```
3. Note the shot in a table: shot | frames | MATCHES / CLOSE / ROUGH | residual in px | frames that would drift when stacked | spec errors found.
4. Render at most about 15 frames per call while iterating, one render at a time per builder.

Never write MATCHES for a shot you did not view against REF.

**Why.** A drift found in one shot costs seconds; the same drift found after the full render costs an hour.

**Taught by.** Every builder brief for the remakes that worked ended with "Don't claim MATCHES for anything you didn't view side by side" and asked for a list of spec errors found against REF, because the spec is a guide and the frames are the truth. [RULE OF THUMB]

### R41. Seams between builders must match REF exactly [RULE OF THUMB]

**Rule.** Each builder's first and last frames must match REF exactly. After integration, render the last 2 and first 2 frames at every seam and look at them stacked.

**Why.** The neighbouring builder matches REF too, so if both ends match REF the join is invisible.

**Taught by.** The 71 s 3D launch film's builder brief required each builder's first and last frames to match REF exactly, so that two neighbouring ranges, both matching REF, would join without a visible step. [RULE OF THUMB]

### R42. Cuts on whole frames, each checked at plus or minus 1 [MEASURED]

**Rule.** Every hard cut sits on a whole frame, the same number as REF's. Check each cut on the frame before, the cut frame and the frame after, against REF.

```bash
python3 $SKILL/tools/remake/around.py out/ourcuts.jpg frames 52 76 94     # your render, same frames as REF's cuts
python3 $SKILL/tools/remake/stack.py out/seam_76.jpg 74 78 --step 1        # REF over ours around one cut
```

**Why.** An off-by-one cut shows as a one-frame flash of the wrong shot. If a cut falls inside a frame's motion-blur window, the averaged frame blends two shots into a grey half-and-half.

**Taught by.** The 4K desktop ad had two cuts 1 frame late (S13 started at 510 instead of 509, S14 at 549 instead of 548), found on the sheets. A showreel had a grey blended frame (mean brightness 74) right after a white flash because a cut fell inside the subframe window. [MEASURED]

### R43. Check REF's whips for blur before you add any [MEASURED]

**Rule.** Look at REF's fastest frames at full size. Add motion blur only where REF shows it. On whips, use a calm, slightly softened background picture (about 3 px blur) rather than a detailed one.

**Why.** Some premium films whip crisp. A detailed wallpaper whipped without blur strobes.

**Taught by.** The 4K desktop ad's whips were mostly crisp in REF. A detailed wallpaper strobed on the whips; the fix was a calm photo softened by 3 px, not added blur. In a launch ad, by contrast, whips carried directional blur of about velocity x 0.5 frame with about 5% horizontal squash. [MEASURED] When you do add blur, size the subframe count to the on-screen speed: at about 150 px per frame, 16 subframes left copies about 9 px apart that read as stacked letters; 64 fixed it. [MEASURED]

### R44. Moving positions go in fractional transforms, never left/top [MEASURED]

**Rule.** Every moving position is `transform: translate(x, y)` with fractional values. Never animate `left` or `top`.

**Why.** The browser snaps `left`/`top` to whole pixels. Inside a scaled container one snapped pixel becomes several on screen, and slow drifts step.

**Taught by.** In the voice-agent remake's phone shot, the whole phone stepped 1 px every other frame on slow drifts (inside a 2.9x scaled layer one snapped point was 3 screen px). Moving every position into fractional translates took the shot's jerky steps from 28 to 0. [MEASURED]

### R45. A 60 fps master of a 30 fps reference: smooth motion, same timing [MEASURED]

**Rule.** Our frame n shows REF time n/2. Every value is continuous in F, so the in-between frames are new poses. Footage inside the film plays at its own native rate with a crossfade between adjacent source frames, never as repeated frames. Hard cuts land on our frame 2c for REF cut c.

**Why.** Repeated frames inside a 60 fps file read as stutter.

**Taught by.** The voice-agent remake's choppy version had 30 fps footage playing at 60 fps (every other frame identical) and hard on/off flashes. `scan.py` reports repeated frames inside motion for exactly this reason. [MEASURED]

### R46. Hard pieces on a test page first [RULE OF THUMB]

**Rule.** A 3D object, a morph, a hero device, a chat interface or a logo build gets its own test page at the film's real size and background: 4 to 6 stills and a 3 to 4 s render, judged by a fresh critic, before it joins a shot.

**Taught by.** The voice-agent remake's synced brief made "component labs" its second gate after its first look failed: the hardest pieces (hero device, glowing element, chat, cards, end mark) were each proven alone. [MEASURED]

---

## 9. Verify: prove the sync

### R47. The numeric sync gate, per shot [RULE OF THUMB thresholds]

**Rule.** On your frames (or frames decoded from the final MP4):
1. **Cuts:** for every REF cut, your biggest frame change within plus or minus 3 frames must be on the same frame. Offset 0.
2. **Motion energy:** per shot, cross-correlate REF's d curve with yours over lags -6 to +6. PASS = best lag within plus or minus 1 frame and correlation at least 0.80.

```bash
python3 $SKILL/tools/remake/gate.py --cuts 52,76,94,118 --ratio 1
python3 $SKILL/tools/remake/gate.py --cuts 36,429 --ours frames60 --ratio 2     # a 60 fps master of a 30 fps REF
```

**Why.** The motion-energy curve rises when things move. If yours rises a few frames early or late, a move starts or lands off time, even when every still looks right.

**How.** A failing shot with a high correlation at a lag of +2 means everything in it is 2 frames late: look for an off-by-one start. A low correlation at every lag means the moves themselves differ: look at the stacked sheet.

**Taught by.** These thresholds were written as acceptance after the voice-agent remake and run per shot on the agent-launch remake. On a test clip the gate caught a cut built 1 frame late and a one-frame flash, which together dropped the shot's correlation from 1.00 to 0.44. [MEASURED]

### R48. Positions within 1% on 10 stacked moments per shot [RULE OF THUMB]

**Rule.** For each shot, 10 stacked moments (REF on top, ours below, 50% overlay underneath). Key element edges within 1% of the frame: 19 px across, 11 px down at 1920x1080. Typing reaches the same character count on the same frame; the cursor is on the same path; the camera moves on the same frames.

**Taught by.** The launch-ad remake's acceptance bar ("same frame number = same pose; cut frames exact; positions within about 1% of the frame"), set after the director pointed to a published pair of videos where an original and a copy could be synced and stayed aligned. The 4K desktop ad's headline text sat within 0 to 9 px of REF (0.5% of the width). [MEASURED]

### R49. Scan for flashes, dead stops, kinks, jumps and stepping [RULE OF THUMB thresholds; counts MEASURED]

**Rule.** Before anyone sees the film:

```bash
python3 $SKILL/tools/remake/flash_scan.py frames --ref ref/full --cuts 52,76,94     # one-frame flashes, per 8x8 grid cell
python3 $SKILL/tools/remake/scan.py frames --ref ref/full --cuts 52,76,94           # frozen runs, jerky steps, jumps, stepping
```

- **Flash:** in some cell of an 8x8 grid, frame n jumps away from both neighbours while they agree. Per cell, so a small word cannot hide in a whole-frame average. A flash REF also has is not reported.
- **Frozen run:** 3 or more frames with d < 0.02 where REF is moving.
- **Jerky step:** two moving frames in a row where one changes more than 2.2x the other (both above 0.35), away from REF's cuts and away from the same pattern in REF.
- **Jump:** d > 25 that is not a REF cut.
- **Stepping:** single repeated frames between moving frames.

Target on a finished remake: 0 frozen runs, fewer than 5 jerky steps, 0 jumps, no stepping. [RULE OF THUMB targets]

**Taught by.** On the 4K desktop ad, a fresh critic found a frozen frame at f510 that a fix had introduced. The voice-agent remake measured 30 frozen runs and 51 jerky steps before its fixes, 0 and 17 after, and 0 and 0 in its chat act after the fractional-transform fix. [MEASURED]

### R50. Frame count equals rendered count; never -shortest with AAC [MEASURED]

**Rule.** Make the mix exactly the film's length, mux without `-shortest`, and count the frames in the final file.

```bash
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 out/remake.mp4
```

Mux only after the final mix file is written. If the mix changes, re-mux (copy the video stream); do not re-render. Delete `frames/` before a full re-render: a stale folder from a longer cut once made an MP4 longer than the film.

**Why.** The encoder reads the audio file once when it starts. `-shortest` stops the file when the shorter stream ends; with AAC audio (the usual audio format in an MP4) that cut off the last video frames.

**Taught by.** In the 4K desktop ad, `-shortest` with AAC dropped the last 4 frames. In the voice-agent remake, the sound agent rewrote the mix while the film was encoding, so the encode could hold a stale or torn track; it was re-muxed from the final mix and checked: muxed track against the mix file, correlation 0.9996 at zero lag. [MEASURED]

### R51. The two comparison videos [MEASURED]

**Rule.** Make both:
- **Side-by-side** (REF left, ours right, labelled, 1920x1080): the version people share and the one the director preferred for viewing.
- **Stacked sync check** (REF top, ours bottom, each full width with its frame number, 1920x2160): the acceptance test. An element that is not in the same column in both halves has drifted. Use stacked as the shared layout for vertical posts.

```bash
python3 $SKILL/tools/remake/side_by_side.py out/side-by-side.mp4 --fps 30000/1001 --audio audio/mix.wav
python3 $SKILL/tools/remake/side_by_side.py out/sync-check.mp4 --fps 30000/1001 --layout stacked --audio audio/mix.wav
python3 $SKILL/tools/remake/side_by_side.py out/side-by-side.mp4 --fps 60 --ratio 2 --audio audio/mix.wav   # 60p master
```

Both use your mix, never REF's audio, padded or cut to the exact video length.

**Taught by.** The launch-ad remake's acceptance test was a stacked "original on top, ours below" video; the mixed-media remake delivered left/right because the director prefers it for viewing. [MEASURED]

### R52. Critics judge beauty and sync separately; humans judge motion [RULE OF THUMB]

**Rule.**
- Every review is a fresh agent that did not build the film. It gets the render, the brief, the director's own words and REF, never your notes on what you fixed.
- It answers two questions separately: "Is ours at least as beautiful and polished as REF at this frame, at full resolution?" and "Is anything off-sync?" A pass on sync never excuses a fail on beauty.
- Stop the critic loop when critics start contradicting each other: decide the rule yourself (for example "tone matches REF") or show the director both opinions.
- Critics and you judge stills and numbers. Lag, float and "it feels cheap" are caught only by a person watching at full speed with sound. Show the director short clips (3 to 8 s) that contain the hardest motion of the section, early and often.

**Taught by.** The voice-agent remake's 12 rounds (R36). When critics were skipped on a delivery, the director asked: "Did you even use the critics?" On the 4K desktop ad, the critic, once run, found a frozen frame at f510 and strobing whips that nobody had seen. A 5-second test loop sent to the director held almost no motion; the note was "cut out the rest of the video where motion happens." [MEASURED]

### R53. The difference list, in three groups [RULE OF THUMB]

**Rule.** At the end, list every remaining difference from REF with frame numbers, in three groups:
1. **Forced by the swaps:** different apps, words, faces, palette, a wider lockup.
2. **Measured residuals:** small known misses, with their size in px or frames (for example "text box within 0 to 9 px of REF; font is Inter, REF is a narrower grotesk").
3. **NOT CHECKED:** what nobody looked at or listened to (for example "audio not compared by ear against REF").

**Taught by.** The 4K desktop ad's difference file listed all three, including a pan whip that looked like a stall to whole-frame correlation on near-blank frames, which was explained, not hidden. [MEASURED]

---

## 10. Deliverables

| File | What it is |
|---|---|
| `out/remake.mp4` | Your film alone, with your mix |
| `out/side-by-side.mp4` | REF left, ours right, frame-locked, your mix |
| `out/sync-check.mp4` | REF top, ours bottom, frame numbers on both |
| `SPEC.md` | The teardown: shots, tokens, motifs, text slots, audio, NOT PINNED |
| `BRIEF.md` | Keep, change, ban, the slot table, acceptance, open questions |
| `measure/`, `data/tracks.js` | Every track, with units |
| `LEDGER.md` | Each critic round: findings with frames, what changed, numbers before and after |
| `DIFFERENCES.md` | R53's three groups |
| `audio/` | The mix, a music-only version, the cue table, licences and source links |
| Source | The page, the shots, the scripts |

The report that goes with it: what was checked and with which tool, the gate and scan numbers, the critics' verdicts, and one line on what nobody has checked yet ("stills and numbers only; nobody has watched at full speed with sound").

---

## 11. Case files: what worked and what failed

### Worked: the 65-second launch ad (1920x1080, 24 fps, 1,557 frames, 40 shots)
- Every frame decoded; cuts from mean frame difference; positions from ink boxes per frame; cursor from a blob detector (plus or minus 4 px); colours sampled; voice separated from music with the side channel so tempo was measurable; guesses marked NOT PINNED. [MEASURED]
- Seven recurring motifs measured once and reused (word reveal, gradient sweep, motion-matched cut, edge-fade masks, whip blur, cursor press, camera drift). Almost every cut is a motion-matched cut. [MEASURED]
- One lead built the core; 4 builders each owned a contiguous range and one file; one audio agent. One recolour filter moved every warm colour to one blue family. [MEASURED]
- Music: a licensed library track measured at 110.00 BPM, slowed by the ratio 0.945909 to 104.05 BPM and cut on its own beats so its drop landed on the film's button press. [MEASURED]
- Acceptance: stacked under REF, same pose every frame. Known drifts were listed: word widths where the name was shorter, one burst layout, composer icons on the other side in the swapped interface. [MEASURED]

### Worked after three glitches: the 20-second 4K desktop ad (3840x2160, 29.97 fps, 597 frames, 15 shots)
- Every cut is a whip pair: the outgoing shot accelerates, the next starts mid-move in the same direction. Camera measured per shot with patch tracking; dock, window and wallpaper on separate cameras. [MEASURED]
- The snap-settle curve and most of R27's numbers come from this film. [MEASURED]
- The three glitches were single bad numbers and a far start pose (R21, R22); two cuts were 1 frame late; `-shortest` dropped 4 frames; REF's words were kept and the director rejected that. Each became a rule here. [MEASURED]

### Worked with one builder: the 22-second AI video tool promo (1920x1080, 30 fps, 665 frames, 13 shots)
- Every visible asset invented and drawn in code. Its music and effects were synthesised in code, which the director later ruled out for every film: use a licensed library track and recorded effects. [MEASURED]
- Eight shots driven by per-frame REF tracks (title width, box top, typing, pointer, card corners, colour flash, card x positions, river edges, phone rect). [MEASURED]
- Honest list of approximations up front: the glitch intro "approximated, not per-pixel", a 3D tilt keyframed from sheets, perspective faked with scaled rows, flat scenes where REF had footage. [MEASURED]
- A 60 fps layer interpolating through samples, never across cuts, with stepped content kept stepped (R25). [MEASURED]

### Worked: the 12-second square sting (720x720, 29.97 fps, 360 frames, 8 shots)
- One measurement script per shot, every value naming its frame and box; blur as Gaussian sigma; corner radii by circle fit. [MEASURED]
- Hard cuts at f72, f101 and f159, each 2 frames before a beat (124 BPM, one beat = 14.5 frames); the f72 cut leads the drop. [MEASURED]
- A longer product name was handled by scaling the whole header lockup to REF's span; a white square that vanished on white got a 1 px edge and a faint shadow; a measured blur that wiped out a shape was lowered until the shape read. [MEASURED]

### Worked with six builders: the 71-second 3D launch (1920x1080, 60 fps, 4,246 frames)
- Shared core first, 6 builders on contiguous ranges, 1 audio agent; real CSS 3D (perspective on a parent, preserve-3d on the moving group), with builders told to read tilt angles from vanishing lines and foreshortening; a new narration script timed to REF's word starts. [MEASURED]
- Known drifts listed: mark facets that differed, shorter captions centred on REF's centres, simplified flame rings. [MEASURED]

### Failed: the 49-second agent launch from a 736x414 copy
- The source was below 1080p and heavily compressed (R5). The lead delegated the whole film and relayed results (R37). Positions were pinned at 0.5 s samples (R15) and tracks were cleaned with a smoothing regression and forced monotone runs (R24). The storyboard critic and per-shot side-by-sides were skipped. The first fresh critic: sync 7/10, beauty 6/10, reject, with REF's copy still on more than 12 lines. [MEASURED]

### Failed on look and sound for 12 rounds: the 33-second voice-agent launch
- Critics judged sync and distinctness, not expense; hand-modelled 3D props; blue-on-blue with scanlines and fake camera overlays; 960 px previews; recoloured signature shots (R31, R36). [MEASURED]
- Sound: whoosh files placed by their first rise read 0.6 s late; automatic snapping of cues to the nearest REF onsets moved some to the wrong events; the fix was an explicit hit time per cue, placed by each cue's own loudest point or first transient, after which 44 of 53 cues measured within 20 ms (the rest overlapped a neighbour and were within 20 ms when measured alone). An edit that replaced a slice of the mix script deleted the de-esser, the ducks and the EQ without anyone noticing for a round: after any scripted edit, check that every named step still exists. [MEASURED]
- The rebuilt version with a new look, monotone splines, fractional transforms and speed-sized motion blur reached 0 frozen runs and 4 to 5 jerky steps on its final encodes. [MEASURED]

### Rejected, then delivered: the 20-second mixed-media piece (2880x2160, 23.976 fps, 489 frames)
- v1's spec took its event timings from every-second-frame sheets: 51 timing errors, motion critic 3/10, design critic 4/10 for recolour risks (R12, R31). [MEASURED]
- v2: every event re-timed; a measured model of the spinning carousel (centre, radii, degrees per frame) and per-frame tracks for the closing letters; every visual original (own icons, own footage grade, own textures); REF audio used only for checking, never muxed into a file. Delivered with 7 short frozen holds still listed as open. [MEASURED]

---

## 12. Toolkit reference

The full table (every remake tool, what it measures, and whether it can see the thing) is in `tools/README.md`, "The remake kit".

---

## 13. The prompts

The short prompt, the full prompt for long films with parallel builders, and the after-remake prompt are in `prompts/remake.md`. They are in the same six-block format as every prompt in this skill.

---

## 14. Checklists

### Before you build
- [ ] REF at 1080p or better, native rate, used with permission (R2, R5)
- [ ] Exact fps fraction, frame count checked, frames 0-based (R6, R8)
- [ ] Every cut confirmed by eye and labelled; holds and stepping listed (R9 to R11)
- [ ] Every moving element, camera, cursor and typed field measured per frame, units written (R13 to R19)
- [ ] SPEC.md with NOT PINNED (R20)
- [ ] validate_tracks.py passes (R21 to R23)
- [ ] Each move fitted or interpolated through samples; nothing smoothed (R24 to R28)
- [ ] BRIEF.md: keep, change, ban, slot table, every word rewritten, open questions asked (R29 to R34)
- [ ] Shot table and 6 compare frames shown; the director said go

### Before the full render
- [ ] Every shot viewed REF | ours | overlay, and stacked; table filled (R40)
- [ ] Seams match REF on both sides (R41)
- [ ] Cuts on whole frames, checked at plus or minus 1 (R42)
- [ ] Whip blur only where REF has it; calm backgrounds on whips (R43)
- [ ] Fractional transforms only (R44)
- [ ] Hard pieces passed their test pages (R46)
- [ ] Look passes "as expensive as REF" on full-resolution stills (R36)

### Before anyone sees it
- [ ] gate.py PASS (R47)
- [ ] Stacked moments within 1% (R48)
- [ ] scan.py and flash_scan.py PASS (R49)
- [ ] Frame count matches; no -shortest; final mix muxed (R50)
- [ ] side-by-side.mp4 and sync-check.mp4 made with your mix (R51)
- [ ] Fresh critic run, beauty and sync separately; verdicts stated; skipped critics said first (R52)
- [ ] brand_scan.py clean; 6 stills pass the unrecognisable test (R35)
- [ ] DIFFERENCES.md in three groups; NOT CHECKED stated (R53)
- [ ] A 3 to 8 s clip of the hardest motion sent first (R52)
