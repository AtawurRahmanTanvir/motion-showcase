# Craft and motion grammar

This file holds every rule we know that makes code-rendered motion look like a studio made it. Each rule gives you the number, why it works, how to apply it, and the failure that taught it.

Read it before the storyboard. Keep sections 3 to 11 open while you build. Run section 20 before anyone sees a frame.

Where this file sits: the playbooks in `playbooks/` say what to do in what order. This file says how each move should look and why. Section 17 (design basics: hierarchy, contrast, spacing, type, composition, colour) lives in `notes/design-basics.md`. Every word you do not know is in `notes/glossary.md`.

## How to read this file

**Labels.** Every number carries one of two labels.

| Label | Meaning |
|---|---|
| **MEASURED** | Read off the pixels or the audio of a real film with code (numpy, frame by frame). The film is named by its code in section 0. Where the film was only sampled at 8 frames per second, the label says so: those numbers are good to about ±125 ms. |
| **RULE OF THUMB** | A target we set after repeated builds, or a ruling the director gave after watching a render. It worked in practice. Nobody measured it from one film. |

**Units.**
- A frame is one still picture of the film. "f" means frame. "f120" is frame 120, counted from 0.
- Frame numbers are at 30 frames per second (fps) unless the line says otherwise. At 30 fps one frame lasts 33.3 ms. At 60 fps it lasts 16.7 ms. At 24 fps it lasts 41.7 ms.
- "px" means pixels on a 1920×1080 frame unless the line says otherwise.
- Blur is a Gaussian sigma in px: roughly how many pixels the smear spreads.
- "% per frame" on a scale means the picture grows (or shrinks) by that share every frame.
- "d" in a scan means the mean absolute difference between two frames, on a small grey copy of each frame, on a 0 to 255 scale.

**When rules disagree.**
1. In a remake, the reference's measured numbers win. Copy what the reference does.
2. A ruling the director gave after watching a render beats a generic rule.
3. A MEASURED number beats a RULE OF THUMB for the same thing.
4. In an original film, the numbers here are the defaults.

---

## 0. The reference films behind the numbers

We took these films apart frame by frame. They belong to their owners. We never ship their footage, music, words or logos. You will see their codes all through this file.

| Code | What it is | Specs |
|---|---|---|
| R-BUTTON | A launch film built around a glossy 3D button. Dark hook, dense data middle, an accelerating tunnel, clean end cards. | 1920×1080, 24 fps, 617 frames, 25.7 s, 120 BPM, music and effects, no voice |
| R-BILLBOARD | A 73 s ad-experiment film cut to a trap beat. Fast montage, held proof, text beats. | 23.976 fps, 62 shots, average shot 1.17 s, about 86 BPM |
| R-DOC | A 94 s archival tribute documentary. Real interviews across 20 years. | 62 cuts, average shot 1.52 s |
| R-PODCAST | A 22 s illustrated podcast answer: a real conversation cut with recreated period software. | 1:1, 24 fps, 13 cuts, average shot 1.6 s |
| R-KEYNOTE | A 65 s white, keynote-style launch film for a sales tool. Every cut is a motion-matched cut. | 1920×1080, 24 fps, 1,557 frames, 40 shots, 104.05 BPM |
| R-STING | A 12 s square product sting for an AI helper app. Soft white and blue glass. | 720×720 as measured, 29.97 fps, 360 frames, 8 shots, 124 BPM |
| R-DESKTOP | A 20 s desktop-to-brand ad for a messaging app. Measured at 4K. | 3840×2160, 29.97 fps, 597 frames, 15 shots, 100.4 BPM |
| R-BOTS | A 26.7 s launch for shared AI teammates. | 30 fps, 802 frames, 12 shots, 128 BPM |
| R-DEMO | A 22 s product demo with fanned cards and counters. | 30 fps, 665 frames, 142.5 BPM |
| R-COLLAGE | A 33 s collage launch for a voice product, animated on 2s and 3s (each drawing held for 2 or 3 frames). | 29.95 fps, 986 frames, 16 shots |
| R-TRAVEL | A 29.5 s travel-app launch. 15% of its frames are frozen. Used as a list of what not to do. | 60 fps, 1,772 frames |
| R-GRID | An 11.9 s film that runs four independent micro-demos in a 2×2 grid that never cuts. Sampled at 8 fps. | 95 sampled frames |
| R-SHARE, R-LAUNCH58, R-CODEHOST, R-SOS, R-CHATLAUNCH | Five short launch films (a share-page teaser, a 58 s screenshot-app launch, a code-hosting launch, a satellite SOS concept, a 69 s chat-app launch). Sampled at 8 fps. | 11 s to 69 s |
| R-BENCH | A 95 s launch film made with the same tools you have (Claude Code and a code renderer). Used as the floor. | median d 1.7, 45% of frames moving, 5.4% big moves |

Our own builds are named by what they are: the archival brand film (approved), the keynote remake, the desktop remake, the sting remake, the 7.5 s prompt clip, the meme demo remake, the collage remake (12 critic rounds), the low-resolution remake (failed), the course ad (5 versions), the 15 s original (scored 5/10), the sales-training film (6 versions rejected), the showreel, motion study 01 (one shape that morphs), the landing-page fly-over, and the dashboard clips (a screenshot brought to life).

---

## 1. Six truths to accept before any rule

### 1.1 The model invents average motion and copies measured motion well
- **Rule.** Never ask for motion from adjectives. Show a real film you want to feel like, measure it, and copy its timing, easing and camera. Take its quality, never its content. (RULE OF THUMB, every build since.)
- **Why.** With no reference, the model guesses. Its guess is the most common picture it has seen: centred text, a gradient, everything fading in. Adding "cinematic" or "premium" makes it differently average.
- **Failure that taught it.** About 20 attempts at "make me a premium launch video" gave the same average result. The 15 s original, built with no reference, scored 5/10 with 15 fixes, and its hero "read as a stock SaaS landing page".
- **Apply.** Even for an original film, pick 2 to 4 reference films and measure them for targets. For a film "from your head", name the real film you will match in quality (not content).

### 1.2 Ugly frames cannot be saved by motion
- **Rule.** Design the stills first. Render three key frames at full resolution (the opening, the climax, the end card), put each next to its reference frame, and ask: "is ours at least as expensive as this, frame against frame?" Animate only a look that passed. (RULE OF THUMB, director ruling.)
- **Why.** Motion makes a good frame better and a bad frame busier. A viewer pauses on frames. A bad frame in motion is still a bad frame.
- **Failure that taught it.** Six versions of the sales-training film polished timing over invented glass cards, a generic waveform and an unrelated stock photo. Critics scored up to 8/10. The director called every version "slop, every single frame".
- **Second failure.** A cut was judged "a slideshow, 1/10". The instinct was to add motion. The real defect was clutter, a flat grey background and no focal point. Adding motion to a badly composed frame gives you a busy, badly composed frame.

### 1.3 Learn from a reference. Never copy its decorations or its subject
- **Rule.** From a reference, take the idea, the camera, the motion and the level of design quality. Do not copy its decorations, its world or its subject matter. Every element on screen must come from the real product, the real site or the brand, or have a clear reason to be there. When unsure, remove it. Copy frame by frame only when the brief says "copy frame by frame". (RULE OF THUMB, director ruling.)
- **Failure that taught it.**
  - The landing fly-over's end card got two huge blurred orange and blue blobs in the bottom corners, because a reference prompt asked for two large soft blurs in the bottom corners and we copied it. Rejected: "learn, don't copy".
  - The sales-training film got a cinematic photo of a mountain and a temple behind a sales call, because a house rule said "one photographic world". Rejected as "a slideshow". The rule was withdrawn. A world must belong to the story. No world is better than an unrelated one.
  - A "gooey press" effect (a box edge bulging under a button) was copied without understanding it. It rendered as a white half-oval popping out under the box. Rule: for every copied effect, write what it does and why before you build it. Remove what you cannot explain.

### 1.4 One bad number is a visible glitch
- **Rule.** Most "random lag" is one wrong data point, not the easing. Validate every measured or keyed track before every render. (MEASURED, the desktop remake.)
- **Failures that taught it.** A single bad logo reading (x = 4 at f299) made a lockup lurch sideways. A single polluted text-top reading at f515 made a line flash above its spot for one frame. A window fly-in start pose set too far away made the windows "pop in late". Two cuts landed one frame late. The encoder dropped the last 4 frames.

### 1.5 You cannot watch motion
- **Rule.** Claude judges stills and numbers. Critic agents have the same blindness. Lag, float, dead holds and "it feels cheap" are caught by a human watching at full speed with sound. So show the director short clips (3 to 8 s) early and often, and make each clip contain the hardest motion in its section. (RULE OF THUMB.)
- **Failure that taught it.** A 5 s test loop held almost no motion. The director had to ask for "the part where motion happens".
- **Apply.** Never say "smooth" or "fixed" about something judged only on stills. Say which tool looked and whether that tool can see the thing.

### 1.6 Quantity of motion is not quality
- **Rule.** Do not fix "flat" or "boring" by adding motion. Fix the frame: composition, atmosphere, one idea per frame. (MEASURED, R-BENCH.)
- **Evidence.** R-BENCH measures a median frame difference of 1.7, 45% of frames "alive" (d above 2) and 5.4% big moves (d above 15). It is calm. One of our cuts measured 1.2 and 39%, statistically close, and was still "a slideshow". If your measurement says you are close to the benchmark while the frames look worse, your measurement is wrong. Numbers catch specific defects (blank seams, parked cameras, forbidden durations). They never certify quality.

---

## 2. Timing: frames, beats and durations

### 2.1 Frame maths
- frames = seconds × fps.
- Design every value at 30 fps and render the master at 60 fps. (RULE OF THUMB.) Because every value is a continuous function of the frame number, a 60 fps master is the same page asked for frame N/2.
- A curve defined in 30 fps frames (like the snap-settle curve in 3.1) is evaluated at 60 fps as n = (F − f0) / 2.
- When you change the frame rate, convert through seconds. A frame count scales by new fps / old fps. A per-frame rate (px per frame, % per frame) scales by old fps / new fps.
- To reuse a reference's frame positions at a different film length, scale frame positions by your length / its length and keep per-second rates the same.

### 2.2 The beat grid comes first
A beat is one pulse of the music. BPM is beats per minute. The downbeat is the first beat of a bar. The drop is the moment the full track kicks in.

- **Formula.** Beat k lands at t = t0 + k × 60 / BPM seconds. Frames per beat = fps × 60 / BPM.
- **Measured grids.**

| Film | Grid |
|---|---|
| R-STING | 124.0 BPM at 29.97 fps: one beat = 14.50 frames, an eighth = 7.25 frames. Beat k at 0.048 + 0.4838·k s. Drop at 2.47 s (f74). (MEASURED) |
| R-KEYNOTE | 104.05 BPM at 24 fps: one beat = 13.84 frames. Grid t = 0.34 + k·0.5767 s, drop at beat 62 (36.09 s) on the hero button press. (MEASURED) |
| R-BUTTON | 120 BPM at 24 fps: one beat = 12 frames. Downbeats near f6 + 12k. (MEASURED) |
| R-BOTS | 128 BPM at 30 fps: one beat = 14.06 frames. (MEASURED) |
| R-DESKTOP | 100.4 BPM: eighth notes every 8.97 frames at 29.97 fps, phase 0.433 s. (MEASURED) |
| R-DEMO | 142.5 BPM: an eighth = 0.2105 s. (MEASURED) |

- **Rules on the grid.**
  1. Write the grid as a formula and a frame table before any shot code. Give every cut, drop, settle and hit a beat number. (RULE OF THUMB.)
  2. Every hard cut lands 0 to 2 frames before a beat. (MEASURED: R-STING's three hard cuts at f72, f101 and f159 each lead their beat by 2 frames. R-BILLBOARD lands 44 of 73 cuts within 80 ms of an onset, where chance would give about 17.)
  3. Put the drop on the biggest reveal or the hero press. (MEASURED: R-BUTTON's drop is the brand line; R-KEYNOTE's drop is the button press.)
  4. Flashes and card changes sit within 1 frame of a kick. (MEASURED: R-BUTTON f455, f503, f552.)
  5. A morph or spring that must land on a beat starts about 0.12 s (4 frames at 30 fps) before it, so the content lands on the beat, not after it. (RULE OF THUMB, motion study 01.)
  6. A hit lands on the action frame: the bottom-out of a press, not near it. (RULE OF THUMB. Failure: a critic caught a button hit landing 5 frames late.)
  7. Keep a reference's exact cut frames in a remake even where they miss the beat.
- **With a voice.** Every visual beat locks to a word timestamp. Visual events lead the spoken word by 1 to 3 frames, so the eye arrives as the ear does. (MEASURED, R-PODCAST: a link recolours 0.1 s before each colour word is spoken.) J-cuts (the sound starts before its picture) run 0.1 to 0.35 s. (MEASURED, R-PODCAST.)
- **Why.** When picture and sound change together, the viewer feels one event. A cut that ignores the music reads as "music added at the end".

### 2.3 The duration law
- **Rule.** Every transition takes 400 ms or less. Every hold lasts 750 ms or more. Nothing lives in between. Moves are decisive or they are holds. (RULE OF THUMB from R-SHARE and R-SOS, which hold about 4:1.)
- **Failure.** One cut had every seam between 533 and 867 ms. It read as a slideshow.
- **Minimum travel time for one element** (RULE OF THUMB, the course ad's fifth version): a move takes at least 0.3 s (18 frames at 60 fps). Big moves take 0.5 to 0.75 s. Nothing moves faster than about 60 px per frame at 60 fps, except one planned join between parts.
- **How the two fit.** The 400 ms law is about cuts, whips and the peak of a morph. The 0.3 s floor is about one element's travel. The snap-settle curve (3.1) satisfies both: 77% of the move is done by frame 5 (167 ms) and the tail lands softly over the next 10 frames.
- **Failure that taught the floor.** The course ad's fourth version measured bursts of d 20 to 74 per frame on whips next to frozen stretches of up to 2 s. The client called it "too fast, choppy, and animations are not smooth". The fifth version slowed every card flip to at least 24 frames, with at least 45 frames between arrivals, and passed.

### 2.4 Beat length, shot count and density
- **One beat = one idea on screen, 1.4 to 3.5 s.** Shorter and nobody reads it. Longer and it drags, unless something ticks, types or moves the whole time. (RULE OF THUMB, adapted from an open kit that measured 28 launch films, checked against ours.)
- **12 to 15 different compositions per 30 s.** A composition is a kind of picture (macro close-up, wide, overhead, UI close-up, big type), not new content in the same layout. (RULE OF THUMB.) Fast launch films sit above this: R-KEYNOTE has 40 shots in 64.94 s (about 18 per 30 s), R-STING has 8 shots in 12 s (20 per 30 s). (MEASURED.)
- **Cut rate by section.** (MEASURED from the films; targets are RULE OF THUMB.)

| Film or section | Cuts per second |
|---|---|
| R-BUTTON overall | 3.2 picture changes per second; peaks of 23 and 16 in single seconds; the data section one event every 4.8 frames |
| R-BILLBOARD | average shot 1.17 s, median 0.92 s; montages at 0.36 s per shot; proof holds 3 to 6 s; text beats 2 to 3 s |
| R-DOC | average shot 1.52 s, median 1.28 s |
| Target: cold open | 0.8 |
| Target: essay section | 1.0 to 1.3 |
| Target: product or proof act | 1.5 to 1.8 (R-BUTTON itself runs 3 to 5) |
| Target: tunnel | 0 cuts, camera accelerating |
| Target: ending | 0.5 or less |

- **Perceived speed comes from events inside the shot**, every 250 to 500 ms (a word, a pill, a tick), not from cutting. The real cut rate can stay at 1 per second or less. (RULE OF THUMB, R-LAUNCH58 and R-CHATLAUNCH sampled at 8 fps.)
- **A long hold stays alive with a new event every 1 to 1.5 s.** (MEASURED, R-PODCAST: its one 7.1 s hold gets a build, a count, braces drawing on, a label, then a magnifier.)
- **Hand energy from cut rate to camera speed.** R-BUTTON drops to zero cuts for 98 frames in its tunnel while the camera speed doubles every 6 to 7 frames. Energy never falls. (MEASURED.)
- **Shape the whole piece.** (RULE OF THUMB from R-CODEHOST and R-LAUNCH58.)
  - A leisurely demo act, then a compressed features act (in-place word swaps instead of cuts), then a slowdown into the longest hold at the thesis or the outro.
  - Give the hero feature the longest demo. Put one real-time "breath" shot mid-piece (the slowest cursor of the film). Re-accelerate before the payoff.
  - Three deliberate exhales in a long piece: a white interstitial, a real-time interaction, the end-card hold.
  - Breath, strike, breath: holds of 750 ms or more, strikes of 400 ms or less, each strike sharper than the last, bottoming out at the 0 ms snap at the climax.
  - Before cutting out of a repeating pattern, hold one cycle for twice its normal length (syncopation).
  - A constant metronome layer (a playhead, a ticker, a timer) runs on pure linear time under the changing content. Do not sync it to the cuts; let it lag about 0.4 s. (MEASURED, R-CODEHOST, 8 fps sampling.)
  - One beat of total stillness right before a major transformation (the held breath). (MEASURED, R-CHATLAUNCH: 4 frames dead still.)

### 2.5 Reading time
- Anything meant to be read stays sharp, still and unglitched for at least 8 frames. (MEASURED, R-BUTTON: a views card gets 8 clean frames between 1 and 2 frame cuts.)
- A number plus its label stays at least 0.4 s. (RULE OF THUMB. Failure: a critic found 0.27 s values unreadable.)
- A shot built around text lasts long enough to read it out loud twice. (RULE OF THUMB.)
- At most 7 words on screen at once, one idea per shot. (MEASURED: R-BUTTON never exceeds 7. R-PODCAST accumulates at most 4 words per caption.)
- Typing speed: about 1 character per frame with a 1-frame pause every 2 to 3 characters. Full numbers in 7.8.

---

## 3. Easing: the speed curve of every move

Easing is how a move speeds up and slows down. It is the single biggest difference between "studio" and "AI-made". Pick the curve per move from this section. Never accept a default.

### 3.1 The snap-settle curve (the default for entrances, slides and settles)
- **Formula.** n = frames since the move started (30 fps frames). p = the share of the move done.

```
p(0) = 0
p(n) = 1 - 0.61 × 0.78^(n - 1)      for n ≥ 1
```

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| p | .39 | .52 | .63 | .71 | .77 | .82 | .86 | .89 | .93 | .96 | .98 |

- **MEASURED** from R-DESKTOP at 4K: a window rise read .38 .53 .64 .73 .80 .85; a headline settle read .39 .55 .66 .73 .79 .84; a card slide read .54 .64 .70 .75 .78 (a harder 2-frame snap, then the same tail).
- **Why it works.** The 39% jump on the first frame is the "snap": the eye registers the arrival at once, with no slow start to read as floaty. The 0.78 tail (each frame removes 22% of what is left) is the soft landing, like a car parking.
- **Apply.**

```js
// share of the move done n frames (30 fps units) after it starts; continuous in n
const SS = n => n <= 0 ? 0 : n < 1 ? 0.39 * n : 1 - 0.61 * Math.pow(0.78, n - 1);
// at 60 fps: SS((F - f0) / 2)
const x = x0 + (x1 - x0) * SS((F - f0) / 2);
```

- About 2.4% of the distance is still left at n = 14. On a 300 px move that is 7 px. To make the rest exact, fade the last fraction with a smootherstep over the final 0.3 s: `p = 1 - (1 - p) * (1 - s5(t0 + 0.3, tRest, t))`. (RULE OF THUMB, the dashboard clips.)
- **Do not use** ease-in-out, generic cubic smoothing or overshooting springs for these moves.
- **Failure that taught it.** The low-resolution remake fed noisy measured tracks through a generic easing to "smooth" them. The snap became a mushy glide. Scores missed it because the timing lined up. The director rejected the film.

### 3.2 The exponential arrival (12 to 19% of the remaining distance per frame)
- **Rule.** Each frame, the element covers the same share k of the distance it still has to go. k = 0.14 is the default. (MEASURED, R-STING: the header rises at 13 to 16% per frame (f3 to f23), the answer page scrolls in at 16 to 19% (f161 to f173), the photo card rises at 11 to 16% (f189 to f203).)
- **The shot enters already moving.** On its first frame, the move is already 25 to 40% done. (MEASURED, R-STING: the header is rising at full speed on f0, y 932 → 776 → 683 over f0 to f5 on the 720 px canvas.)
- **Apply** as a pure function (no state carried between frames):

```js
// exponential arrival: k = share of the remaining distance covered per frame
const EA = (n, k = 0.14) => n <= 0 ? 0 : 1 - Math.pow(1 - k, n);
// start mid-move: offset by n0 so the shot's first frame is already 25 to 40 % done
// with k = 0.14, n0 = 2.4 gives 30 % on the first frame
const p = (n, n0 = 2.4) => EA(n + n0);
```

- **Which curve when.**

| Curve | Use for | Source |
|---|---|---|
| Snap-settle (3.1) | Crisp UI ads, windows, headlines, cards, anything that should "click" into place | MEASURED, R-DESKTOP |
| k = 0.14 arrival | Softer, glassy looks; captions; slow product reveals | MEASURED, R-STING |
| k ≈ 0.45 arrival | The incoming half of a motion-matched cut | MEASURED, R-KEYNOTE: the next shot enters at 1.31× scale and reaches 1.0 seven frames later (widths 1807, 1663, 1540, 1467, 1424, 1398, 1387, 1375 px). Recomputed from those widths, each frame covers about 33 to 53% of what is left; the original teardown note said about 60% |
| Exponential cursor approach | Cursor travel: `pos = target + (start - target) × 0.55^(f - f0)` | MEASURED, R-CHATLAUNCH (8 fps sampling) |

### 3.3 Accelerating exits (the whip pair)
- **Rule.** The last 6 to 10 frames of a shot speed up about 1.5× per frame. Cut on the fastest frame. The next shot starts already moving in the same direction and settles on 3.1 or 3.2. Two shots read as one camera move. (MEASURED, R-DESKTOP: one tail moved 3, 4, 5, 8, 12, 18, 32 px per frame; a window exit 2, 2, 4, 4, 4, 8, 8, 12, 18, 24, 42; a pan whip −20, −25, −32, −41, −54, −78.)

```js
// accelerating exit over N frames, about 1.5x faster each frame, exactly 1 at N
const EX = (n, N) => n <= 0 ? 0 : n >= N ? 1 : (Math.pow(1.5, n) - 1) / (Math.pow(1.5, N) - 1);
```

- **Exits run about 40% faster than the matching entrance, with an ease-in.** Never fade an element out as its exit. Snap it out: a 1-frame vertical-blur exit and a cut. (RULE OF THUMB, R-LAUNCH58.)
- **Why.** A cut on a fast frame hides inside the motion. A cut on a still frame shows the seam.

### 3.4 Leaving rest without a jolt
- **Rule.** When something at rest must move away (a camera leaving a flat view), accelerate on EX, then hand over to a geometric 0.78 tail. Solve the hand-over share a so the speed is the same on both sides of the join. (RULE OF THUMB, the dashboard clips.)

```js
const R = 0.78, VT = -Math.log(R);                        // tail speed factor
const VEX = N => Math.log(1.5) * Math.pow(1.5, N) / (Math.pow(1.5, N) - 1);   // EX slope at n = N
const LS = (n, N1 = 11) => {                                 // leave rest: accelerate, then glide out
  const a = VT / (VEX(N1) + VT);                             // speed matches at the join
  return n <= 0 ? 0 : n < N1 ? a * EX(n, N1) : a + (1 - a) * (1 - Math.pow(R, n - N1));
};
```

- **Failure that taught it.** The first version handed over at 54% straight into the snap-settle curve. The speed fell about 3× in one frame. The viewer saw a jolt at f37 to f40.

### 3.5 Returning to rest on the beat (the slam)
- **Rule.** To make everything land together on a downbeat: accelerate into the beat until 90 to 94% of the move is done, stop hard on the beat (the hard stop is the snap), and finish the last 6 to 10% on a short snap-settle tail. (RULE OF THUMB, the dashboard clips.)

```js
const SL = (n, N = 10, a = 0.94) => n <= 0 ? 0 : n < N ? a * EX(n, N) : a + (1 - a) * SS(n - N);
// N = 10 frames at 30 fps = 0.333 s of acceleration into the beat
```

- If the camera and the layers move together, drive both from one shared progress value, so every point travels one way.
- **Measured on our build** (the dashboard clips): one strike to the end pose did 52% of the move in 4 frames and 96% by 0.40 s, and sat within 0.5 px about 1 s later. The cards touched down 2 to 8 frames behind the camera, as separate layers, so the landing read as weight, not as one flat slide.

### 3.6 U-shaped camera speed (fast in, slow middle, fast out)
- **Rule.** When the camera moves across a screen, it enters fast, slows in the middle for reading, and leaves fast. Cut on the fastest frame. Start the next shot moving the same way. This is the inverse of ease-in-out. (MEASURED, R-BUTTON.)
- **Measured speeds.** A vertical tilt per frame: 30, 22, 16, 12, 10, 10, 12, 16, 20, 28, 40 px. A zoom per frame: 1.7, 4.0, 5.0, 4.75, 2.5, 4.75, 4.75, 3.75, 2.0, 1.5, 1.0%. A drift per frame: 136, 80, 54, 48, 50, 64, 210 px. A head-tracking camera: −74, −42, −28, −28, −94, −190, −240, −464 px per frame, cut at the peak.
- **Apply.** Position as a function of normalised time t (0 to 1), with A ≈ 0.7:

```js
const U = (t, A = 0.7) => t + A * Math.sin(2 * Math.PI * t) / (2 * Math.PI);   // speed = 1 + A·cos(2πt)
```

- **Why.** The slow middle gives reading time. The fast ends hand energy across the cut.

### 3.7 Tables of keys: always a monotone cubic spline
- A keyframe is a value pinned to a frame. A spline is a smooth curve through several keys. "Monotone" means it never overshoots between keys.
- **Rule.** Any motion table with 3 or more keys goes through a monotone cubic spline. Piecewise-linear tables, and eases that slow to a stop at every key, read as choppy. A single authored move (one pop, one ease-out) may use a two-key keyframe with an ease. (MEASURED, the collage remake: piecewise tables gave 30 frozen runs and 51 jerky steps; splines gave 0 frozen and 17 jerky, then 4 after further fixes.)

```js
// sk(F, keys): monotone cubic through [[frame, value], ...], frames strictly increasing
function sk(F, K) {
  const n = K.length;
  if (F <= K[0][0]) return K[0][1];
  if (F >= K[n - 1][0]) return K[n - 1][1];
  const h = [], d = [];
  for (let i = 0; i < n - 1; i++) { h[i] = K[i + 1][0] - K[i][0]; d[i] = (K[i + 1][1] - K[i][1]) / h[i]; }
  const m = [d[0]];
  for (let i = 1; i < n - 1; i++)
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
  m[n - 1] = d[n - 2];
  let i = 0; while (F > K[i + 1][0]) i++;
  const t = (F - K[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i]
       + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
}
```

- **Camera pans from measured per-frame data:** Gaussian smoothing with sigma about 1.3 frames, then Catmull-Rom interpolation (a spline that passes through every point). (RULE OF THUMB, the collage remake.)
- **Measured tracks never drive motion directly.** Raw template-match tracks shake 1 to 3 px per frame. Generic filters (Savitzky-Golay and similar) flatten every snap into mush. Instead: take the key moments from the measurements, fit each move with its own curve (start pose, first-frame jump, settle tail), and drive it through `sk()`. Fix single bad readings by hand. (RULE OF THUMB, the low-resolution remake and the collage remake.)
- **Never smooth measured or designed keyframes after the fact.**
- **Measure from a sharp copy.** Below 1080p, per-frame measurements are mostly noise. Find a better copy of the reference first. If none exists, measure only key moments and say so before you start. (MEASURED failure, the low-resolution remake: a 736×414 reference gave noisy tracks, and smoothing them killed the snap.)

### 3.8 Springs: where they belong
- A spring is motion that eases out the way a physical object settles. "Closed form" means it is a formula of time, not a simulation, so any frame can be computed on its own.
- **Where springs belong.** Morphs of one persistent shape (a pill into a card), sliding indicators, small pops of badges and pills.
- **Where they do not belong.** Product UI arrivals, windows, headlines, cards. Those use 3.1 or 3.2 with zero overshoot. (RULE OF THUMB: product UI is deliberately damped in R-CHATLAUNCH and R-SOS.)
- **Overshoot.** A pop overshoots once by about 2.5% and settles within about 14 frames. No second bounce. (MEASURED, R-STING: a glass prompt box widens 318 → 402 → 449 → 474 → 486 → 494 → 496 px (peak at f126) → 495 → 492 → 488 → 485 → 483 → 481 at f140.) A small badge may overshoot about 10% (RULE OF THUMB, R-LAUNCH58 tag pills). Bouncy springs are banned.
- **Entrances never start from scale 0.** Start from scale 0.94 with opacity and a 12 to 24 px rise. A card enters about 2% large and settles 2% smaller over 2 frames. A slide overshoots by 4 px at most. The first word of a card enters about 25 px low and rises. (RULE OF THUMB, R-LAUNCH58 and R-CODEHOST.)

```js
// spring step response, 0 -> 1, t = seconds since the target changed
// zeta 1: no overshoot. zeta 0.76: one ~2.5 % overshoot. zeta 0.59: ~10 % overshoot.
// freq 3.3 Hz with zeta 0.76 peaks about 7 frames (30 fps) after the start, like R-STING's box.
function spring(t, freq = 3.3, zeta = 0.76) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
}
// a value that is given a new target several times: add up a separate spring for each new target
const sprung = (t, base, changes /* [[t0, delta], ...] */) =>
  changes.reduce((v, [t0, dv]) => v + dv * spring(t - t0), base);
```

- **Summing springs** keeps the motion continuous when a target changes mid-flight: add a new spring on top instead of restarting. For a loop, include the last loop's final changes at t = 0 so the loop has no visible join. (RULE OF THUMB, motion study 01.)
- **Two edges, two springs.** A sliding indicator (a tab underline, a picker highlight) has a leading and a trailing edge on different springs, so it stretches in the direction of travel and then catches up, like liquid. (RULE OF THUMB, motion study 01.)
- The overshoot and damping numbers in the code comments are derived from the spring formula, not measured.

### 3.9 Interface curves inside a film
These Bezier curves come from films sampled at 8 fps (RULE OF THUMB, ±125 ms). The measured snap-settle curve beats them for entrances.

| Curve | Use |
|---|---|
| `cubic-bezier(.23, 1, .32, 1)` | A normal entrance in a UI film. The slide-ins it stood in for covered about 70% of the distance in their first half (RULE OF THUMB, 8 fps). The curve itself is steeper: about 78% at a quarter of the time and 97% at half time |
| `cubic-bezier(.16, 1, .3, 1)` or `(.7, 0, .15, 1)` | A punch or a whip that lands and drifts, no bounce |
| `cubic-bezier(.45, 0, .15, 1)` over 24 frames (0.8 s) | A shape morph, with the camera zoom riding the same curve |
| `cubic-bezier(.4, 0, .2, 1)`, 100 to 150 ms | Hover colour changes inside a UI shot |
| `cubic-bezier(.22, 1, .36, 1)`, about 680 ms | A line drawing itself (`stroke-dashoffset` from full length to 0) |

- **One easing family per film.** Cohesion reads as designed. (RULE OF THUMB.)

### 3.10 Fades, pops and flashes
- **Fades start geometrically.** Each frame's change is at most about 1.9× the previous frame's change. (MEASURED failure, the collage remake: a cubic fade to black from a bright white frame jumped d 1.3 → 4.9 → 12 in two frames and read as a cut.)
- **Every pop and every edge gets an eased fade.** No hard on/off, except the one deliberate 0 ms snap (16.2).
- **Flashes decay over 2 to 3 frames**, or are exactly 1 frame long (12.2).
- **Fading a card over a 3D scene:** fade it into the haze colour first and cut transparency only at the very end. A card fading through transparency shows whatever is behind it. (RULE OF THUMB, the fly-over.)
- **Over a dark body,** do not fade a light layer in by opacity during a whip. Snap it on in one frame inside the whip. (MEASURED failure, the showreel: an opacity fade left a grey #A2A2A2 frame at the whip landing.)

### 3.11 Scale and distance change in log space
- **Rule.** Interpolate scale, zoom and camera distance as `exp(lerp(log(a), log(b), u))`, never linearly. Equal ratios per frame look even. A linear zoom looks like it slows down as it shrinks. (RULE OF THUMB, the fly-over and the dashboard clips.)

### 3.12 Every value is continuous in the frame number
- No `Math.floor` on motion. No step changes in position, scale, opacity or blur. Counters may step (they are data, 8.1). The one deliberate 0 ms snap is the only planned discontinuity. (RULE OF THUMB.)
- **No state between frames.** No timers, no `Date`, no CSS transitions, no `Math.random` (use a seeded hash). Anything that depends on speed (a cursor lean, a blur) is computed from the position at F minus the position at F − 1. (MEASURED failure, the showreel: a cursor lean read from a variable carried between frames rendered differently in sequence and alone.)

---

## 4. Camera language

A "camera" in a code film is one transform (scale, translate, sometimes a rotation) applied to a whole layer. Moving the layer is moving the camera.

### 4.1 At least two cameras per shot
- **Rule.** The background and the UI layer never share one transform. Build every shot as at least two layers: a background camera and a UI camera. (MEASURED, R-DESKTOP.)
- **Measured examples.** The dock rode at 0.75× the wallpaper's zoom, then snapped to 1.0 on a jump frame. In a whip, the dock led the wallpaper by about 50 px. In a close-up, the window only panned while the wallpaper zoomed. As the windows glided up, the wallpaper zoomed out on its own (1.12 → 1.0).
- **Fake parallax ratio.** A window scales about 2.5× faster than the background gradient behind it. (RULE OF THUMB, R-CODEHOST at 8 fps.) Thin line art on a background rides at 0.4 to 1× the camera.
- **Why.** One shared transform reads as a flat picture being slid around. Different rates read as depth and as a real camera.
- **Failure.** In the desktop remake, a detailed wallpaper whipping with the UI and no blur strobed. Fix: a calm photo, softened 3 px, on its own camera. Do not add blur to fix it.

### 4.2 The camera never parks
- **Rule.** Every held shot keeps moving: a slow push (scale creep), a drift, or a ticking element. The only exceptions are one planned hold and one held breath before a transformation. (MEASURED and RULE OF THUMB below.)

| Source | Hold motion |
|---|---|
| R-BUTTON chart shot | push +0.25% per frame about the frame centre (MEASURED) |
| R-BUTTON macro | linear push +0.40% per frame, exposure rising (MEASURED) |
| R-BUTTON wide | push +0.5 to 0.75% per frame plus a crane tilt of about 1.3° per frame (MEASURED) |
| R-KEYNOTE holds | 0.3 to 0.6% scale per frame, or a pan of 2 to 12 px per frame (MEASURED) |
| R-STING holds | the header drifts up 6 px over 13 frames; cards keep rising 2 to 3 px per frame; the end word shrinks about 1 px per frame (MEASURED) |
| After a whip punch-in | keep +1 to 2% per frame creep (RULE OF THUMB, R-CODEHOST) |
| End lines | 0.8 px per frame drift plus a 107% → 100% scale settle (MEASURED, R-BUTTON) |
| End card hold | 2 to 5% total push over the hold (RULE OF THUMB) |
| Floor for any hold | at least 0.25% per frame, or 1 to 3 px per frame (RULE OF THUMB) |

- **Visible, not "present".** During a display-type reveal, the camera zoom rate must be at least 0.15% per frame (about 3% across a 20-frame reveal), and the frame edge must move at least 2 px per frame. (RULE OF THUMB. Failure: a cut measured 0.007 to 0.03% per frame. Mathematically moving, visually parked.)
- **Do not chase motion volume to fix flatness** (1.6).

### 4.3 Push-ins and pull-outs
- A speed-ramped push-in runs about 250 ms (8 frames at 30 fps), with blur peaking mid-move. A pull-out runs slightly faster than the push-in. (RULE OF THUMB, R-SHARE at 8 fps.)
- Blur on a zoom is the zoom change per frame × 14 px. Start typing on the zoom's last 2 frames.
- Put the push origin on the subject's centre. (RULE OF THUMB, a critic note.)

```js
const zoom = F => 1 + 1.6 * EX(F - t0, 8);                // 1 -> 2.6 in 8 frames; or a Bezier (.7,0,.15,1)
const zblur = Math.abs(zoom(F) - zoom(F - 1)) * 14;        // px, peaks mid-move
```

### 4.4 Punch-ins and jump cuts
- **Jump-cut punch-in.** Keep the same render, multiply the zoom by about 1.106 and lift the exposure about 25% on the cut frame. Keep the ongoing push rate. It reads as a second camera and costs nothing. (MEASURED, R-BUTTON f121.)
- **Hard punch-in.** Cut from a wide window to about 2.2× on the same page. (MEASURED, R-PODCAST.)
- **A huge zoom on a button can be a hard cut, not a zoom animation** (to about 3.2×). (RULE OF THUMB, the 7.5 s prompt clip.)

### 4.5 Motion across a cut
- **Rule.** Across a cut, the motion direction is either continued or zero. Never reverse it and never start an unrelated move on the cut frame. (RULE OF THUMB.)
- In a fast film, continue it (the motion-matched cut, 10.1). In a film that is mostly plain hard cuts (R-CHATLAUNCH is about 90% hard cuts), the camera does not start moving on the cut frame.

### 4.6 The camera follows the caret
- **Rule.** On a typing shot, measure the reference's zoom keys and its focus point per frame, and lock the camera to the caret. (RULE OF THUMB, lesson from the collage remake: a guessed camera lagged the caret with a slow, blurry zoom.)
- **Measured example (R-KEYNOTE).** The rightmost typed ink stays between x 830 and 1250 while typing. The line scrolls left. Scrolled-off text fades through an edge mask.
- **Edge-fade masks.** Close-up UI never shows a hard frame edge: a linear alpha mask fades content over the last about 15% of the frame on the side the camera travels from. (MEASURED, R-KEYNOTE.)

### 4.7 Big scales: what breaks and the fix
- Chrome draws box-shadow, text-shadow and reflections at low resolution under a big scale. Above about 4× they tile into visible blocks. Cap the camera at about 4.4× and scale the subject beyond that. Switch shadows, glows and reflections off once a dive starts. (MEASURED failure, the showreel: a dive went blocky at 16×.)
- Author UI at its final zoomed size, or render at device scale 2 and downsample. Small UI scaled up by a transform goes soft. (RULE OF THUMB, lesson from the collage remake.)
- Divide border widths by the camera zoom, so a 1 px hairline stays 1 screen pixel at every zoom. (RULE OF THUMB, motion study 01: a hairline became a 4 px stroke at 4×.)
- Leave `will-change` off every element a camera zooms. With it, the browser scales a cached bitmap and the text comes out blurry. (RULE OF THUMB, motion study 01.)

### 4.8 Framing
- **At least 40% of shots crop the subject with a frame edge or scale it above 150%.** A film of centred cards fails whatever its motion. Product UI is oversized and runs off the frame, often 150 to 400% and off-centre. (RULE OF THUMB, from R-BENCH.)
- **Crops are planned, never accidental.** No card edge, chip or label crosses the frame edge unless the crop is deliberate. Things that nearly touch the edge look like mistakes. (RULE OF THUMB.)
- **Rest-frame rules we used on dashboard shots** (RULE OF THUMB): the lowest ink of the bottom row sits at least 40 px above the frame bottom; a small mark (an end dot) sits at least 80 px inside an edge or far outside it; a watermark is fully in or fully out; camera keys put frame edges in the gaps between rows, never through a row.

### 4.9 3D cameras
Use these when a flat page or a screenshot must read as a real object in space.

**Perspective basics** (RULE OF THUMB, the 65 s 3D remake):
- Put `perspective` on a parent and `transform-style: preserve-3d` on the scene. 1400 px is a mild tilt; a lower value tilts harder.
- Use real 3D transforms (rotateX, rotateY, translateZ). Scaled rows faking perspective read flat.
- In a mostly flat UI film, allow one 3D card-tilt flourish at most, with an edge glow that appears only while it moves. (RULE OF THUMB, R-LAUNCH58.)

**The landing-page fly-over** (RULE OF THUMB, built and shipped; numbers from our camera code):
- The page lies flat on a pale floor. Lens focal length 1880 px (how zoomed-in the lens is). The camera is tilted 56° from straight down and always aims at a point on the page's centre line, so it never turns sideways.
- Distance from the look point eases from 1360 px to 1700 px over the flight and never comes back in.
- Speed down the page is a share of cruising speed, integrated into position, so the camera can never jump or stutter:

| Time | Speed share |
|---|---|
| 0 to 0.6 s | eases from 0 to 0.5 |
| 0.6 to 1.25 s | 0.5 |
| 1.25 to 1.6 s | eases to 1.0 |
| 1.6 to 7.3 s | 1.0 |
| 7.3 to 8.3 s | eases down to 0.12 |

```js
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function share(t) {
  if (t < 0.6) return 0.5 * ss(0, 0.6, t);
  if (t < 1.25) return 0.5;
  if (t < 1.6) return 0.5 + 0.5 * ss(1.25, 1.6, t);
  if (t < 7.3) return 1.0;
  if (t < 8.3) return 0.12 + 0.88 * (1 + Math.cos(Math.PI * (t - 7.3))) / 2;
  return 0.12;
}
// integrate the share once into a table S(t); cruise = (footerY - startY) / S(8.0); y(t) = startY + cruise * S(t)
```

- On a 9,160 px page, cruise came to about 1,090 page px per second, about 670 to 820 screen px per second.
- The rise: zoom out in log space on a trapezoid speed (speeding up 7.75 to 8.35 s, even to 8.95 s, slowing to a stop at 9.25 s) while the tilt flattens to straight down (8.15 to 8.95 s). It starts while the glide is still slowing, so the camera never stops.
- Overhead distance so the whole page fits with margins: focal × page height / (frame height − 2 × margin). With 42 px margins: 1880 × 9160 / (1152 − 84) = 16,124 px.
- The dive: log-scale distance on a quadratic ease-in-out over 0.5 s, the page's top edge pinned near the frame top. Landing distance so the hero lands at a set width: focal × page width / landing width = 1880 × 1440 / 1018 = 2,659 px. Corner radius grows 24 → 38 px.
- Lifts: a piece starts lifting when the look point is 1,100 to 1,250 px above it and finishes when it is 300 to 350 px above it. It rises and stands up toward the lens by turning about its own middle line.
- Shadow under each lifted piece: the same picture filled flat dark at 26% opacity, offset (0.10z, 4 + 0.36z), blurred 7 + 0.5z px, where z is its height above the page.
- **Lessons from the fixes** (MEASURED failures on the second fly-over):
  - Keep most lifts small, 20 to 40 px. A button lifted 34 px landed on the row above it (fixed to 16 px). Chips at 44 px and 24° cut through the subheadline (fixed to 18 px and 8°).
  - Anything that comes close to the lens melts into a giant blurred blob. Keep 3D renders and logo tiles far from the camera after the opening. Pulling the opening keys back 10% kept the same screen path with less defocus.
  - Nothing may cover the wordmark or the call-to-action button at the start.
  - Scan every frame of any embedded product video for off-palette colour. One video segment showed a violet card; the fix started the clip at a different second.
  - Far text shimmers unless you capture at device scale 2, build mipmaps (pre-shrunk copies of each picture), use 16× anisotropic filtering, and render 16 subframes.

**The exploded view** (RULE OF THUMB, the dashboard clips):
- Blend two complete camera projections (rest and exploded) in clip space, before the perspective divide. Every point then travels a straight, one-way line between its two spots, and flat pieces stay perspective-correct. Interpolating pitch and scale instead bent the paths: lower points dipped 20 to 45 px and snapped back during the landing (MEASURED with a reversal scan).
- Let the camera blend alone carry the landing. Dropping the heights separately while the camera returned made lower points sink and snap back.
- Heights fall toward the camera (the back of the page highest), so a lifted piece never slides over the one behind it.
- Keep yaw tiny (0.8°, drifting −0.6° per second) so every row stays level within 0.5° and each amount stays level with its label. At 3° of yaw, a value sat level with the row above.
- Do not start layer pops until the camera is moving less than 1 px per frame. A pop that started against a still-settling camera made a 10 px out-and-back on the top bar.
- Check framing on every subframe: no two pieces overlap on screen, every cut-out stays at least 6 px inside the page, every cropped edge stays outside the frame.

### 4.10 Depth of field
- **Rule.** Only the middle of the frame is sharp. Anything near the lens goes soft, like a wide-open lens. (RULE OF THUMB, the fly-over.)
- **Formula** (per pixel, depth = distance from the camera, focus = distance of the sharp spot):

```
in front of the focus: blur = 75 × (focus − depth) / depth
behind the focus:      blur =  6 × (depth − focus) / depth
cap both at 120 px; 40 samples on a spiral disc, each from the mipmap level that suits its radius
```

- The world behind UI is never sharper than the UI. Backplates stay heavily blurred. Depth comes from blur layering, not from darkening overlays. (RULE OF THUMB, R-SOS and R-CHATLAUNCH.)
- Strobed backgrounds behind a locked hero object are softened 3 to 6 px so the object stays the subject. (MEASURED, R-BUTTON.)

---

## 5. Motion blur tied to speed

Motion blur is the smear a real camera catches on fast movement. Blur that tracks speed looks filmed. Blur on something still looks like a mistake.

### 5.1 Blur follows speed and direction
- **Rule.** A moving layer carries blur roughly in proportion to its speed, stretched along the direction it moves. It is sharp when it settles. Nothing still carries blur. (MEASURED.)

| Source | Speed → blur |
|---|---|
| R-STING answer page (720 px canvas) | 70 px/frame → sigma 16; 27 → 6.2; 13 → 1.5; at rest → 0 (MEASURED) |
| R-STING header and card | header sigma 1.9 → 0.3 over f5 to f16; card 2.5 → 0.4 over f189 to f199 (MEASURED) |
| R-KEYNOTE whips | blur ≈ speed × 0.5 frame; text sliding 40 → 150 px/frame with matching horizontal blur and about 5% horizontal squash (MEASURED) |
| General launch films | blur px ≈ 0.4 × px moved per frame, capped near 30 (RULE OF THUMB, R-SHARE and R-LAUNCH58 at 8 fps) |
| Zoom | blur px ≈ 14 × zoom change per frame (RULE OF THUMB) |
| Slot-roll word | blur = abs(offset) / 14 px (MEASURED, R-DESKTOP) |
| Rolling digits | vertical blur ≈ 0.22 × speed, cap 30 px (RULE OF THUMB, the dashboard clips) |

```js
// velocity from the pure position function, never from a variable carried between frames
const vx = x(F) - x(F - 1), vy = y(F) - y(F - 1);
const sx = Math.min(30, 0.4 * Math.abs(vx)), sy = Math.min(30, 0.4 * Math.abs(vy));
// directional blur in SVG: <feGaussianBlur stdDeviation="sx sy"/>
```

- **Per element, not per camera.** An entering element carries directional blur while its settled neighbours stay sharp. (RULE OF THUMB, R-LAUNCH58.)
- **Never blur text at rest.**
- **The frame is the truth.** If a measured blur wipes out a shape, lower it until the shape reads. (MEASURED failure, the sting remake: an icon's measured blur turned it into a grey blob, because the measurement was inflated by the icon also shrinking fast.)
- **Check the reference.** Some reference whips are crisp. R-DESKTOP's whips were mostly crisp. Add blur to a remake only where the reference shows it.

### 5.2 Whip calibration
- A whip lasts 250 to 500 ms: 2 frames accelerating, 2 settling. (RULE OF THUMB, R-SOS.)
- Directional blur early in the whip, Gaussian at the peak. At the peak, text is illegible but every large shape still reads. The frame is degraded, not destroyed.
- One frame of total illegibility is allowed. Two is a mistake. (RULE OF THUMB, R-GRID, where one whip frame has blur longer than 100 px.)
- Pre-enter the incoming element's edge sliver on the last at-rest frame before the camera moves. (RULE OF THUMB, R-SOS.)

### 5.3 Real motion blur: subframes
A subframe is one extra render inside a frame's time. Averaging several subframes is what a camera shutter does. The shutter is the share of a frame's time the samples spread over.

- **Rule.** Render N subframes inside each frame and average them. Sample times: F − s/2 + s × (k + 0.5) / N, for k = 0 to N − 1, where s is the shutter in frames.

| Frame motion | N |
|---|---|
| Normal | 4 |
| Frame differs from the previous by d above 8 (192×108 grey) | 16 |
| A planned fast join | 32 |
| Very fast whips and dives, about 100 px per frame or more | 64 |

- **Speed-based count** (the version that fixed thin type): N = 1 when the fastest layer moves less than 8 px per frame, otherwise ceil(speed × 0.25 / 2), capped at 32, with a 90° shutter (s = 0.25 frame). Speed is the maximum over every moving layer (the camera, every row, every flying element, a spinning hero's rotation × radius), not the camera alone. (RULE OF THUMB, the collage remake.)
- **Shutter choice.** 0.5 frame (180°) for most graphics. 0.25 frame (90°) for thin type, which smeared and stacked at 180°. 0.7 frame for the 3D fly-over. For one violent strike, open the shutter to 1.8 frames for the first 14 frames and close it back to 0.7, so fast elements streak instead of strobing. (RULE OF THUMB.)
- **Never average across a cut.** Hard cuts sit on whole frames, the cut frame gets 1 sample, and subframes stay inside the shot that owns the frame.

```js
const N = speed < 8 ? 1 : Math.min(32, Math.ceil(speed * 0.25 / 2));    // 90° shutter
const times = Array.from({ length: N }, (_, k) => F - 0.125 + 0.25 * (k + 0.5) / N);
```

- **Failures that taught it** (MEASURED):
  - At about 150 px per frame, 16 subframes put copies about 9 px apart, wider than a letter stroke. A whip read as stacked copies ("SSSSaaaa"). Fixed at 64.
  - 10 samples over a 0.5-frame shutter "combed" a headline into copies about 6 px apart. Fixed at 32.
  - A cut that fell inside a frame's subframe window averaged two shots into a grey half-and-half frame (mean 74) after a white flash. Fixed by putting every hard cut on a whole frame.
  - A thread that scrolled up to 200 px per frame ghosted into copies because the sample count was taken from the camera speed only.
  - A 30 fps clip played inside a 60 fps film showed every other frame identical, which reads as a freeze. Crossfade between the clip's adjacent frames.

### 5.4 Special blurs
- **Defocus-resolve entrance for hero objects.** Blur 40 → 0 px, opacity up, scale 1.04 → 1, with the blur lagging the scale by about 1 frame. A glow blooms 1 to 2 frames after the object is sharp. (RULE OF THUMB, R-LAUNCH58 and R-SOS.)
- **Morph blur triangle.** blur = 20 × sin(π × progress), peaking on the frame the shape changes. Text inside stays 3 to 4 px soft for one frame after the container lands. (RULE OF THUMB, R-SOS.)
- **Blur-dissolve** (a cut hidden inside blur): see 10.5.
- **Radial streak** for a speed-ramped exit: 10 to 12 stacked copies at scale 1.0 → 1.8 and opacity 0.5 → 0.05 over 5 frames, then 1 white frame. Never a Gaussian grey mush, never 3 ghost copies. (RULE OF THUMB, critic notes on the archival brand film.)

---

## 6. Stagger, overlap and choreography

### 6.1 Things that arrive together come in one after another
- **Rule.** Siblings arrive 2 to 4 frames apart, in reading order. Never fire a group on one frame. (MEASURED: R-BOTS pops five headline words at f539, f542, f546, f550, f554, 3 to 4 frames apart. R-STING's header: the logo on the first frame, the name 2 frames later, the pill 2 frames after that.)
- **Wider stagger windows by role** (RULE OF THUMB, films sampled at 8 fps): tag pills about 125 ms apart; word reveals 100 to 125 ms; list rows about 250 ms, with the newest row always the blurriest; timeline bars about 500 ms.
- **End cards stagger about 125 ms.** (RULE OF THUMB. Failure: a critic flagged a 2-frame, 67 ms stagger on an end card as too tight.)
- **Why.** The eye follows one arrival at a time. Everything moving at once reads as "nobody decided what matters first".

### 6.2 Shingle every seam
- **Rule.** Adjacent beats overlap by 1 to 2 frames. Never butt-join them. For every seam, you must be able to name the frame that shows both the outgoing and the incoming subject. (RULE OF THUMB, R-SHARE and R-LAUNCH58.)
- **Examples.** Typing starts on the zoom's last frame. The cursor enters 2 frames before typing ends. Exits overlap entrances by about 3 frames.
- **Failure.** Six of nine cuts in one early film passed through an empty screen. That alone produced the "slideshow" verdict. Gate: between two shots, no frame's standard deviation (how much the pixels vary) may drop below 60% of both neighbours'.

### 6.3 Hierarchy of motion
- **Rule.** One main move per beat, supporting staggers around it, tiny details (ticks, sweeps, a drifting cursor) underneath, all overlapping. Never start and stop the whole frame at once. (RULE OF THUMB.)
- **Content and container.** When a container changes shape, its content leaves 2 to 4 frames before the shape starts changing and arrives 2 to 4 frames after it lands. A container never sits empty mid-morph. (RULE OF THUMB, morph films.)
- **Text inside a container that morphs** gets entrance and exit times of its own, separate from the container's: the old content is gone by the moment the container starts moving, and the new content scales to fit the container until it settles. (RULE OF THUMB, motion study 01.)
- **Do not start a pop while the camera is still settling.** Wait until the camera moves less than 1 px per frame. (MEASURED failure, 4.9.)

### 6.4 Measured group entrances you can reuse
- **Dock build** (MEASURED, R-DESKTOP, 1920×1080 stage): a pre-sized empty frosted pill on frame 0; five 120 px icons pop on frames 1, 3, 4, 6, 7; every icon after the first lands 18 px to the right of its slot and settles back in 2 frames.
- **Window fly-ins** (MEASURED, R-DESKTOP): stagger 3 to 4 frames per window. Full recipe in 9.1.
- **Card flips at 60 fps** (RULE OF THUMB, the course ad's fifth version): each flip eased over at least 24 frames, at least 45 frames between arrivals.
- **Card fan** (RULE OF THUMB, our travel-app redesign): five cards fan out in one arc with an even 3-frame stagger; the chosen card stays centre.
- **Collage of words and props** (MEASURED, R-COLLAGE): items pop on f39, 42, 47, 51, 54, 59, about 70, about 74. Count the reference's items per scene and match the count ±1 at the same frames. (RULE OF THUMB: critics flagged "right half sparse" and "bottom-right crowding" in alternate rounds until the counts matched.)

---

## 7. Text engines

Assign each reveal system to one role (voice captions, headlines, UI labels, end lines) and never mix two systems in one line. A film can run several systems only because each is bound to its role for the whole piece. (RULE OF THUMB, R-GRID runs five systems in 12 s this way.)

First question for any headline in a remake: does the reference keep words at their final positions, or re-centre the line as words land? Measure it per headline. (RULE OF THUMB, lesson: we once re-centred lines that the reference anchored.)

### 7.1 Headline build at final positions
- **What you see.** The line is laid out at its final positions. Words pop on at their frames, each fading in over 2 frames. One camera moves the whole line and the scene together. The line does not re-centre per word. (MEASURED, R-DESKTOP.)
- **Numbers.** Words every 3 to 4 frames: +0, +3, +7, +10, +13, +17, +20. Camera zoom-out from about 1.24× to 1 on the snap-settle curve. In the measured shot: 64 px type, letter spacing −0.03 em, word gap 48 px; a laptop and the headline shared one camera whose left edge went 375, 490, 541, 568, 577, 579 px over frames 0, 3, 7, 12, 16, 19.
- **Phrase reveal variant.** The second word appears whole on one frame while the line is still settling, not typed.
- **Use for.** A statement over a scene that is itself moving.

### 7.2 Re-centring line
- **What you see.** Each new word re-centres the whole line with an ease-out. (MEASURED, R-COLLAGE: left edge 936 → 856 → 766 → 736 → 564 px, words at f701, 709, 725, 731, each re-centre about 18 frames. R-KEYNOTE: left edge 574 → 275 px over 17 frames, then a −3 px per frame drift.)
- A whole-word typewriter version has irregular 125 to 250 ms gaps, like speech, not a metronome. (RULE OF THUMB, R-CODEHOST.)

### 7.3 Ember reveal (newest word hot, then cooling)
- **What you see.** Each word arrives on its own, blurred and in a hot accent colour, then cools to ink while the line re-centres. (MEASURED, R-KEYNOTE, 24 fps.)
- **Numbers.** A new word every 2 to 3 frames. On its first frame: opacity 0, blur 8 px, x offset +24 px, hot accent colour. Opacity and blur resolve over 4 frames (cubic ease-out). Colour walks hot → mid (frame 3) → dark (frame 6) → ink (frame 10). Word gaps start about 1.6× wide and close over about 6 frames. A reverse ember (back to hot, shrinking about 3% per frame, blur 0 → 6 px) takes a line out.
- **Colour here is motion, not design.** It must be gone by the hold. Use your brand's accent for the hot colour.
- **Use for.** A narrated headline, one word per spoken word, synced slightly ahead of the voice.

### 7.4 Backwards build, one word per frame
- **What you see.** A caption assembles from its last word to its first, one word per frame. Each word enters at about 50% grey and 12 to 18 px below its baseline, settles upward over 2 to 3 frames with an ease-out, and brightens to full over about 3 frames. Words already on screen do not move. Line 2 is complete before line 1 starts. (MEASURED, R-BUTTON, 24 fps, 60 px type with 0.88 em leading.)
- **Apply.** One span per word, revealed in reverse order: `translateY(16px) → 0`, opacity 0.5 → 1 over 3 frames on `cubic-bezier(.2,.7,.2,1)`.

### 7.5 Forward message line
- **What you see.** Words appear left to right, one every 2 frames, each ramping from about 35% to 100% over about 8 frames with no position change. The exit is also left to right, 2 frames per word, as a fade. (MEASURED, R-BUTTON.)
- **Statement variant.** Words type on from the left at 0.09 to 0.2 s per word, the line holds 1 to 2 s, then words disappear from the left so the tail lingers alone. Numbers roll in place while the line types. (MEASURED, R-BILLBOARD.)

### 7.6 End line and logo settle
- **End line.** Scale 107% → 100% with an ease-out over about 45 frames (`1 + 0.07 × e^(−(f − f0)/12)`), plus a 0.8 px per frame drift. (MEASURED, R-BUTTON, 86 px and 81 px lines.)
- **Second end line.** Fades in from about 55% and 30% (word by word, 2 frames apart) to full over 16 frames, drifting −47 px x and −10 px y over 48 frames with no scale change. (MEASURED, R-BUTTON.)
- **Logo.** Full brightness on its first frame, then scale 102.5% → 100% over 12 frames. (MEASURED, R-BUTTON.)
- **Two-line manifesto.** Two period-terminated declaratives, hierarchy by value not size (line 1 near-white, line 2 tinted), 125 ms stagger, a rise of 4 px or less. (RULE OF THUMB, R-SHARE.)
- **Title over a landed card** (RULE OF THUMB, the fly-over): a small badge pill (logo plus name, 21 px) fades in 0.05 s after the landing; line 1 starts 0.1 s later at 74 px, weight 500, one word every 0.06 s; an italic serif tail at 82 px in grey starts 0.24 s after line 1, one word every 0.05 s; each word rises 16 px out of a 12 px blur in 0.34 s. Then the card creeps 2% closer until the end, so the hold never freezes.

### 7.7 Voice captions and the blur-word reveal
- **Voice captions.** Words appear on the narrator's word timestamps: 35% grey → white over 0.2 s, blur 3 → 0 px over 0.1 s. Weight 600, 34 to 40 px, at a fixed y of 870 to 930 over a bottom gradient. The keyword is set heavier with a white glow, never a new colour. Line breaks set by hand. (RULE OF THUMB, the archival brand film.)
- **Blur-word reveal.** In a sentence that builds word by word, only the newest word is blurred (about 8 px, opacity about 0.6) and it sharpens over 2 frames while earlier words stay crisp. It reads as a thought resolving. (MEASURED, R-GRID, 8 fps sampling.) Use inside prompt or composer cards.
- **Podcast captions.** Lowercase, cap height about 5% of frame height, up to about 4 words, each word resolving from blurred and faint to solid over 4 to 6 frames. Captions are absorbed into the graphic wherever a graphic is on screen. (MEASURED, R-PODCAST.)
- **Per-word blur and scale** for display type: blur 8 → 0, scale 1.06 → 1, about 125 ms apart. Never per character for display type. (RULE OF THUMB, R-SOS.)

### 7.8 Typing
- **Rule.** Typing in an input is real: one character at a time, linear, hard cuts, no easing, with a caret. Never fade text into an input. (RULE OF THUMB, every reference.)

| Source | Typing rate |
|---|---|
| R-DESKTOP composer | about 1.4 characters per frame, caret on (MEASURED) |
| R-STING prompt | about 0.75 characters per frame, a 1-frame pause every 2 to 3 characters (MEASURED) |
| R-KEYNOTE prompts (24 fps) | about 2 frames per character for a bold mention; about 1.8 frames per character for a 41-character line; about 1.3 frames per character with a 3-frame pause at word gaps (MEASURED) |
| R-DEMO heading | about 1 character per frame (MEASURED) |
| A prompt-agent launch (the low-resolution reference of our failed remake) | about 17 characters per second for a prompt; a giant typing shot at 24 characters per second with the fresh letters coloured (MEASURED, but from a 736×414 copy, so treat as approximate) |
| General inputs | 8 to 11 characters per second (RULE OF THUMB, R-CHATLAUNCH) |

- **A long prompt goes in as a burst.** Type slowly, then accelerate into a burst: 30 characters by frame 26, then 53, 113, 180 … 430 characters over frames 40 to 48. (MEASURED, the 7.5 s prompt clip.)
- **Caret.** A full cap-height bar in the accent colour. Blink at `F % 16 < 8`. It stays 2 to 4 frames after typing ends, then vanishes. (RULE OF THUMB, R-CHATLAUNCH.)
- **Deterministic jitter.** Burst timing comes from a seeded hash of the character index, never `Math.random`.
- **Fresh letters can carry colour.** Newly typed characters arrive in an accent, pass through one or two mid colours and settle to ink over about 13 frames. (MEASURED, the 7.5 s prompt clip.)
- **Inline chips inside a sentence** pop fully formed with a 5-frame scale spring 1.15 → 1 when the typed text reaches them, sitting on the x-height, the sentence reflowing around them. (RULE OF THUMB, R-CHATLAUNCH and R-CODEHOST.)
- **Deletion** slices backwards. A word swap by delete-and-retype beats a crossfade. (RULE OF THUMB.)
- **Two-tone sentence.** A pre-set clause in ink, then a caret types a second clause in grey. (RULE OF THUMB, R-CHATLAUNCH.)

### 7.9 Slot roll (a word swap in place)
- **What you see.** The old word moves up −1, −4, −8, −16, −32 px over 5 frames and fades. The new word comes in from +44, then +20, then 0. Blur = abs(offset) / 14 px. (MEASURED, R-DESKTOP.) A softer version moves ±20 px over about 375 ms with an ease-in-out, inside an `overflow: hidden` line box, anchors still. (RULE OF THUMB, R-CODEHOST.)
- **Use for.** "Zero X" → "Zero Y", a tagline that changes its mind.

### 7.10 Letter reveal with a colour flash
- **What you see.** About one letter per frame. The newest 1 to 3 letters are a dark accent, turning white on the next frame. The line rises about 205 px into place on an exponential arrival of about 15% of the remaining distance per frame. (MEASURED, R-DESKTOP: cap top 700 → 668 → 644 → 624 → 606 → 588 → 571 over 6 frames, then 536, 508, 499, 495 by frame 24. An older note in this skill said "76 px on the snap-settle curve"; the frame values say otherwise.) The first letter must flash too, or it reads as a glitch.

### 7.11 Colour wash on a wordmark
- **What you see.** The whole word appears at once at 55% opacity (full 2 frames later). A colour band crosses it left to right over about 8 frames per 5 letters; each letter steps through three or four tones in 2-frame steps, then lands on ink. (MEASURED, R-DESKTOP: 22 frames for a 14-letter word.)
- **Brand gradient sweep** (MEASURED, R-KEYNOTE): fresh text is light grey; a brand gradient is revealed across it left to right with a soft 80 px feathered edge; after about 20 frames non-key words cool to grey and key phrases keep the gradient.

### 7.12 Logo spin-in
- **Numbers.** The mark starts rotated −90°. On frame 2 it jumps 26° toward upright, then decays: −90, −64, −52, −43, −36, −30, −25, −21, −18, −15, −12, −10, −8, −6, −5, −3, −2, −1, 0 (upright by about frame 19). It scales 1.96 → 1 on the same decay: 1.96, 1.68, 1.53, 1.43, 1.36, 1.29, 1.24, 1.19, 1.15, 1.12, 1.09, 1.07, 1.05 … 1.0. (MEASURED, R-DESKTOP.)
- Then the badge slides left so badge plus gap plus wordmark centre on the frame (slide progress 0, .06, .15, .35, .66, .82, .90, .95, .98, 1). The lockup leaves upward, accelerating: 0, −5, −16, −28, −44, −73 px.
- For a non-symmetric mark, keep the rotation but check that the first 2 frames do not read as "sideways".
- A longer wordmark makes the lockup wider. Keep it centred and slide the mark further left.

### 7.13 Other logo builds
- **Dot to mark.** The film's hero dot becomes the mark; the wordmark slides out from behind it (masked); the tagline comes last. (RULE OF THUMB, morph films.)
- **Mascot pop into a lockup.** A disc pops about 40 → 198 → peak 212 px, settles to 184, then shrinks to 114 while sliding left as the name appears 34 frames after the pop. (MEASURED, R-BOTS.)
- **Glowing smeared wordmark on black.** 24 copies of the word (14 when small) drawn with `mix-blend-mode: plus-lighter`, stretched horizontally by 1 + z with z keys (30 fps frames from the start) 0: .42, 2: .29, 6: .155, 10: .04, 14: 0. Vertical settle (centre y) keys 0: 605, 2: 600, 6: 567, 10: 551, 14: 542, 18: 537, 26: 532, 44: 528, 98: 522. Two halos breathing ±8% on an 8-frame sine, a light sweep crossing every 46 frames. (MEASURED and rebuilt, R-STING's end card.)
- **Defocus-resolve** for a mark: blur 40 → 0, scale 1.04 → 1 (5.4).

### 7.14 Systems from R-GRID (8 fps sampling; times in ms)
- **Bloom typing.** Each glyph is born as a 30 to 45 px Gaussian blob of the accent at full opacity, then the blur decays to 0 and the fill crossfades accent → ink over 375 ms, most of the sharpening in the first third. Use for headline typewriters, never UI labels.
- **Glyph scramble morph.** To turn one headline into another, glyphs travel from random offsets (±40 px x, ±15 px y) into the new word's layout with small directional blur, all arriving inside a 6-frame window, no overshoot, no scale change. Use when the two strings share letters.
- **Per-letter gradient fly-in.** Letters land in reading order 125 ms apart, each with 2 to 4 px jitter and its own motion blur; the accent gradient drains to neutral over about 375 ms after landing.
- **Punctuation as brand.** The hero line's trailing period keeps the accent and glow after the rest of the line cools. A one-glyph logo.
- R-GRID's source palette is violet. Steal its motion, never its colour.

### 7.15 Type that borrows the product's own behaviour
- **Rule.** Before any generic fade or rise, animate display type with an interaction the real product owns: a selection highlight sweeping across the words, a caret, a hover state, a field focus. Generic entrances are the fallback. (RULE OF THUMB, R-BENCH: its editorial lines animate by a text-selection highlight sweeping across them, with one brand-coloured word in an ink line.)
- **Other kinetic devices** (RULE OF THUMB): a word swap edited in place at the same baseline; a selection-box sweep across a word; letter tracking that decompresses from about −0.08 em to 0 over about 500 ms for the payoff, once per film.

### 7.16 Text rules that apply to every engine
- One text layer at a time. The same sentence never appears twice on screen (typed in a UI and captioned). No voice caption on top of an on-screen headline. (RULE OF THUMB, critic notes.)
- Text never flies through other text. Fade out, then fade in at the destination.
- A wipe never splices two titles: the outgoing title leaves before the wipe, the incoming title arrives after it. (RULE OF THUMB, an open kit's client note: a wipe made "Sur|ctions".)
- Measure text only after the fonts load (`document.fonts.ready`), or widths come from a fallback font and words collide. (MEASURED failure, several builds.)
- Never use SVG `<text>` under a scaling camera. Chrome caches its layout at the zoom it was first drawn at. Use HTML text. (MEASURED failure, motion study 01.)
- When a swapped word is longer than the reference's word, keep the space the reference's group used and scale the whole group to fit that span, or let the swapped word absorb the difference. (RULE OF THUMB, the sting remake: a 14-letter name pushed a pill off the frame.)

---

## 8. Numbers and counters

### 8.1 Counters are live data, not animation
- **Linear, on the film's global clock.** Define value(F) = step × (F − f0) once and render it in every shot that shows it, so a counter keeps running through a cutaway. (MEASURED, R-BUTTON: a delta chip at +13,888.9 per frame kept counting through a 14-frame cutaway.)
- **Change every frame.** Giant counters change every 2 frames (on twos). (MEASURED, R-BUTTON.) A counter that steps every 3 frames feels slow next to the reference.
- **Fixed digit count and fixed unit label** ("views", "K", "$"), so the eye reads magnitude, not digits. Tabular numerals (`font-variant-numeric: tabular-nums`, every digit the same width) so the width never jitters. (MEASURED, R-BUTTON.)
- **Ease at most one counter per film.** (MEASURED, R-BUTTON: only its billions counter eases, +10 then +6.)
- **Measured step rates** you can reuse as a feel: views +11.78M per frame; a dollars counter +533.3 per frame; engagement icons +11.67K per frame, each metric the same sequence at a different offset. (MEASURED, R-BUTTON.) Likes +0.787K per frame, comments +26.9 per frame. (MEASURED, R-DEMO.)
- **Tick sound** on each value change, about 16 per second, where the mix allows. (MEASURED, R-BUTTON.)
- **A number that ticks every frame keeps a "hold" alive.** (MEASURED, R-DEMO.)
- **Truth.** Every number agrees with the words and the picture. A clock over footage matches the light in the footage. (RULE OF THUMB. Failures: "overnight" over posts dated years earlier; "2:14 am" over a sunrise; "this week" over a months-old post.) Illustrative numbers are labelled illustrative when you present the film. A counter must never read the previous frame's value: draw every text value from the target frame, not from a subframe. (MEASURED failure, the 15 s original: every counter read F − 1 during a whip.)

### 8.2 Numbers that fly at the camera
- Duplicate the value as an overlay at about 5× with a 40 to 60 px bloom. Insert one fully defocused frame (about 12 px). Hold the overlay at fixed size while the value changes every frame. Then scale it 2.1× and soften it (about 15 px blur) as it passes the lens and crops off the edges. Cut on a glitch frame. (MEASURED, R-BUTTON f228 to f235.)
- Ghost copies behind a big number: about 1.6× size, 25% opacity, 20 px blur. Or a trail of the previous values offset 90 to 180 px at 25% and 10%. (MEASURED, R-BUTTON.)
- Giant numbers: cap height about 50% of frame height (font about 750 px), weight 500, tracking about −4%, warm cream on a strobing desaturated collage, readable only because of their size. (MEASURED, R-BUTTON.)

### 8.3 The odometer (rolling digits)
- **Rule.** Big figures roll as per-digit vertical strips, not one tween. Blur is vertical and proportional to roll speed. Digits settle left to right, the leading digit first, cents last. No overshoot: digits stop dead. Decimals sit at about 40% opacity so the eye lands on the whole number. (MEASURED, R-GRID, 8 fps sampling: about 1.4 s total, settle frame = base + digit index × 2 sampled frames.)
- **Our build** (RULE OF THUMB, the dashboard clips): columns spin at about 1.3 digits per 30 fps frame, then lock on the snap-settle curve, left to right, 2 frames apart at 30 fps (4 at 60). Vertical blur = min(30, 0.22 × speed) px. The target digit turns solid once it is less than one step away. A comma appears on the frame its digit lands.
- **At rest, show the real pixels.** When you animate a real screenshot, typeset digits appear only while a digit moves or shows a value the screenshot does not contain. Cut back to the real screenshot piece on the frame the value lands. (RULE OF THUMB, the dashboard clips: no font on the machine matched the screenshot's big number exactly, so the typeset version was shown only in motion.)
- **Digit flips** on a timer: a 2-frame blur smear on the changed digits only, 3-frame holds, metronomic. (RULE OF THUMB, R-SOS.)
- **Eased fill sampled per frame** gives natural non-linear number jumps on sliders (1 → 16 → 56 → 60). Per-frame stepping text against continuously tweening arcs reads as live data. (RULE OF THUMB, R-LAUNCH58 and R-CHATLAUNCH.)

---

## 9. UI motion and the cursor

### 9.1 Window fly-in
- **Start pose is close.** About +150 px x, +300 px y, rotateX 58°, rotateY −28°, scale 0.82, perspective 1600, origin bottom-centre. (MEASURED, R-DESKTOP.)
- **Progress by frame:** 0, .3, .7, .9, .97, 1 (lands in 5 frames). A shorter flight: .3, .65, .9, 1. Stagger 3 to 4 frames per window.
- **Failure.** A far-away start pose made the windows look like they popped in late. Measure the start pose; do not guess it.
- **Fit each window's four corners per frame** against the reference (CSS perspective plus rotateX, rotateY, translate), not by eye.

### 9.2 Press and click
- **Icon click.** The icon squashes 17% (to 0.83, origin 50% 80%) over 4 frames down and 5 up. The cursor shrinks about 12% with it. A small running dot appears on the press frame and reaches full size 2 frames later. Click sound on the press frame. (MEASURED, R-DESKTOP.)
- **Button press.** The button brightens to about 155% with an 18 px glow on the press, then releases over 5 frames. (MEASURED, R-DESKTOP.)
- **Tactile press without a colour flash.** The cursor dips 6 to 8 px while the target nudges 3 to 4 px and scales to 0.98 in sympathy. (RULE OF THUMB, R-CODEHOST.)
- **Press on a growing button.** The button grows 210 → 573 px as it slides to centre, then on the press 569 → 351 (0.61×) → 621 px, while a ring of 40 to 48 px tiles bursts from radius 190 to 520 to 800 px over 6 frames. Put the music's drop here. (MEASURED, R-KEYNOTE, 24 fps.)
- **The press frame.** Before the climax, show one "committed but not yet changed" frame: the cursor seated, the ring forming, nothing changed yet. It sits within 8 frames of the change. That frame is what makes the change read as caused. (RULE OF THUMB, R-SHARE. Failure: a press frame 44 frames early broke the link.)
- **The snap itself** (RULE OF THUMB, the dashboard clips): on the snap frame every affected value flips at once (a total, a balance, a chart's last step, a new row mounting). On the 1 or 2 press frames before it, the camera is seated and the slot is empty; the values can dip 3.5 to 6% as if pressed. The change then kicks the camera the last 1.5% in, landing over about 24 frames. The snap is the loudest sound moment.
- **Keystrokes on a near-still camera.** Each key darkens with a 2-frame attack and about 0.09 s release, strength 0.13 (0.07 for the wide space bar), no key popups. (MEASURED failure, the collage remake: one-frame key flashes read as stutters.)

### 9.3 Chat and lists
- **Bubble arrival.** Scale 0.47 → 0.86 → 1 over 4 frames, from the bubble's bottom-right corner, while the thread scrolls up on the snap-settle curve (−137, −175, −193, −201, −203 px over 13 frames). (MEASURED, R-DESKTOP.)
- **Bubble rise.** Top edge eases out over 18 to 30 frames; the bubble leaves with an ease-in. (MEASURED, R-BOTS.)
- **Reply stack.** A white reply card lands on a dark message card, which shrinks to about 0.9× and peeks out underneath; the visible dark sliver grows 34 → 50 px. (MEASURED, R-BOTS.)
- **Status ticker.** A new line every 6 frames (about 190 ms); the newest line in ink, older lines grey; the container slides up one line on a 5-frame spring under a top mask. (RULE OF THUMB, R-CHATLAUNCH.)
- **List rows** land about 250 ms apart, the newest row blurriest. (RULE OF THUMB, R-SOS.)

### 9.4 Selection and state changes
- **A sliding indicator** has two edges on different springs, so it stretches ahead and catches up (3.8).
- **Copy → Copied** swaps instantly, the way the product does it. Match the real product's behaviour, not a nicer one. (RULE OF THUMB, motion study 01.)
- **A filter click must change something visible.** (RULE OF THUMB, motion study 01: banned "a filter click that changes nothing".)
- **Inventory every UI state** in the reference before building: shimmer and loading text, highlight sweeps, chart draws, the cursor path and press, hovers. Missing states read as cheap. (RULE OF THUMB, lesson from the collage remake.)

### 9.5 The cursor
- **Look.** The black macOS-style arrow with a white outline (1.5 px stroke), with its own drop shadow. Reuse one SVG everywhere. In phone UIs it can be 2 to 3× normal size, up to 8% of frame height. (RULE OF THUMB, all short references.)

```
arrow path (at 1×): M0 0 L0 19.2 L4.6 14.9 L7.6 21.9 L10.6 20.6 L7.7 13.9 L13.7 13.9 Z
```

- **Travel.** Ease-out glide, or the exponential approach `pos = target + (start − target) × 0.55^(f − f0)`. Enter from off-screen fast, with a short comet blur. (RULE OF THUMB and MEASURED, R-CHATLAUNCH at 8 fps; R-BOTS: expo ease-out over about 32 frames.)
- **Lean.** Rotate the arrow about 2 to 3° into the direction of travel (`atan2(velocity) × 0.3`), or turn it to point along its path, and return to the normal pose at rest. (MEASURED, R-STING: the cursor points down-left while diving.) Compute velocity from positions at F and F − 1, never from a variable carried between frames.
- **Hover.** Grow about 1.5× over the target (1.55 MEASURED, R-STING). Swap the arrow for a hand on the hover frame. (RULE OF THUMB, R-LAUNCH58; MEASURED, R-PODCAST: arrow becomes a hand as the link completes.)
- **Press.** Shrink about 15% for about 3 frames (MEASURED, R-STING), or scale 1 → 0.52 (1 frame) → 0.75 → 0.9 → 1.05 → 1.0 over about 7 frames (MEASURED, R-KEYNOTE), or 0.68 for 8 frames (MEASURED, R-BOTS). Pick the one your reference shows; default to the 15% press.
- **Rest.** ±1 to 2 px dither so it never freezes. (RULE OF THUMB.)
- **Scale.** A cursor that lives in the scene scales with the camera. A giant fly-by can range up to 6:1 in scale with an exponential ease-out. (RULE OF THUMB, R-SHARE.)
- **No teleports.** The cursor's path is continuous across every shot it appears in.
- **A cursor must click something meaningful.** A cursor that drives every beat but never does anything splits the focal point. If it has no job, cut it. (RULE OF THUMB, our critique of R-TRAVEL.)

### 9.6 UI rebuilt from the real product
- Rebuild the real screens from screenshots: measure positions and sizes from pixels, sample every colour as hex, identify the font, make every card, row and button its own element, keep the real copy. Render your rebuild next to the screenshot and list every difference in px. (RULE OF THUMB.)
- Never invent UI. If a screen is missing, stop and ask for it.
- A screenshot can only slide or zoom: it goes soft past 100% and nothing inside moves. A screen recording turned into frames shows real typing and scrolling, but what happens inside cannot change. A rebuild in HTML is the default for anything that moves, highlights or types. (RULE OF THUMB.)
- **Screenshot to motion** (RULE OF THUMB, the dashboard clips): cut the screenshot into pieces with transparent backgrounds over the page colour, keep every money value and name pixel-identical at rest, paint out anything private (customer names, avatars, percentages you may not show) and typeset a neutral replacement in the measured font. Animate the pieces; at rest, the frame equals the screenshot.
- **Video inside a card** plays at its native rate: hold each source frame for the right number of output frames. Do not show a 30 fps clip full-frame in a 60 fps film for more than about 0.5 s. (RULE OF THUMB, the course ad.)
- **Fractional transforms only.** Every moving position goes into `transform: translate()` or `scale()` with fractional values. Chrome snaps `left` and `top` to whole pixels, which steps 1 px every other frame on slow drifts (3 px inside a scaled layer). (MEASURED failure, the collage remake: d alternated 0.8 / 2.9 on a slow drift; after the fix, jerky steps went from 28 to 0.)
- A screen-space element snaps to whole pixels; a line that must ride the camera lives in the world layer under the camera transform. (RULE OF THUMB, the dashboard clips.)

### 9.7 UI composited into a scene
- **A diorama, never a raw screen recording.** Every element is its own layer over a defocused backdrop, with a soft shadow (`0 20-40px 60px rgba(0,0,0,.25)`), generous radii and shallow depth of field on whatever is not the subject. Dark elements emit a glow instead of a shadow; light elements get a soft shadow. (RULE OF THUMB, R-LAUNCH58 and R-SOS.)
- **Leave the UI alive through camera moves.** Never clean the editing UI away for the camera; the product is shown mid-use. (RULE OF THUMB, R-SHARE.)
- **Stack occlusion honestly:** popover over toolbar over text over footage, each with its own real shadow. (RULE OF THUMB, R-SHARE.)
- **Frosted glass once,** at an interaction or emotional peak. Otherwise blur is motion language only. (RULE OF THUMB, R-LAUNCH58 and R-CHATLAUNCH.)
- **Screen-space or tracked, by choice.** Annotations that are app features stay in screen space; during punch-ins, annotations parented to the page stay glued through scale and rotation. Parent UI that must survive zooms to the page, not the shot. (RULE OF THUMB, R-SHARE and R-LAUNCH58.)

---

## 10. Transitions

No crossfades, ever. A crossfade shows two pictures at once, and that half-and-half frame is what makes a film look like a slideshow. Pick one pattern per cut, write it into the storyboard, and put its cut frame on the beat grid. (RULE OF THUMB.)

| Pattern | Use when | Avoid when |
|---|---|---|
| 10.1 Motion-matched cut | Two unrelated shots; the default for a camera that never stops | The next shot has no motion to continue |
| 10.2 Object becomes the next shot | One element can grow into, or turn into, the next scene | The two objects share no shape |
| 10.3 Match cut | Two shots share an object in a similar position | The shared object lands somewhere else |
| 10.4 Whip with directional blur | Energy, a change of subject, leaving a busy screen | Text still being read; calm sections |
| 10.5 Blur-dissolve | Soft moves between similar calm shots | Big energy changes, drops |
| 10.6 One-frame flash | Section boundaries, on a kick, cause and effect | Mid-section; more than 2 per film |
| 10.7 Hard cut on the drop | The biggest reveal | Anywhere the music is quiet |

### 10.1 Motion-matched cut
- The outgoing shot accelerates in some direction or zoom. The incoming shot starts mid-motion in the same direction and decelerates. The eye reads one move. (MEASURED, R-KEYNOTE: a lockup shrinks accelerating, 1231 → 908 px wide over 12 frames; the next shot enters at 1.31× and settles to 1.0 in 7 frames. A window zoom-in accelerates for 12 frames; the cut lands in a 6× close-up still zooming, settling over 27 frames.)
- This is the move that makes a fast film feel smooth. Almost every cut in R-KEYNOTE works this way.

### 10.2 Object becomes the next shot (and the exact-pixel carry)
- One object carries across the cut and becomes part of the next scene. Start the incoming element at the outgoing element's exact on-screen box, then move it. The last frame of shot A and the first frame of shot B put the carried object on the same pixels. (RULE OF THUMB.)
- **Examples.** A prompt box grows into a finished landing page, every page element sliding out from inside the box on one progress curve, content kept inside the card while it grows (`overflow: hidden`). (MEASURED, the 7.5 s prompt clip.) A pill becomes a card becomes a full-bleed scene by growing its clip with the radius going to 0. (RULE OF THUMB, our travel-app redesign.)
- **Failure.** A match cut from a list row into a post card read as a cut to an empty frame, because the card appeared from an unrelated box. Fix: the card starts at the row's exact box with a clone of the row on top, and the old scene stays visible underneath and recedes. (MEASURED, the showreel.)
- **Card-shrink match cut.** The outgoing scene shrinks into a card that lands inside the next layout: scale 1 → 0.55, radius 0 → 24 px, rotation 0 → 4° → 0 over 11 frames on `cubic-bezier(.6,0,.2,1)`. The destination is mounted underneath from frame 0. Its metadata starts after the landing. (RULE OF THUMB, R-LAUNCH58.)
- **Selection becomes expansion.** The thing you pick grows into the next scene. (RULE OF THUMB.)
- **Zoom through.** The camera zooms into a button (1.0 → 2.31 over 27 frames), the click lands mid-zoom, the pointer leaves, zoom blur for 3 frames, cut. (MEASURED, R-DEMO.) Or a violent zoom into the hole of a letter, with blur growing to about 40 px over 6 frames and the next scene already inside the letter's counter. (MEASURED, R-KEYNOTE.) The brand shape can grow until its hole is the next frame (logo as a portal), once per film.

### 10.3 Match cut
- Cut between two shots that share an object in a similar place, so it seems to continue. (MEASURED, R-STING: an app icon with four coloured squares cuts to a menu bar where the same icon and its coloured dots sit in a row, the squares' colours carried into the dots.)

### 10.4 Whip with directional blur
- The outgoing shot moves away faster and faster with blur along the move. Cut on the fastest frame. The next shot enters mid-move in the same direction, blurred, and sharpens as it lands. (MEASURED, R-STING: content moves −2 → −17 px per frame over 8 frames while blur rises 0.3 → 8.4 and the page tints pale blue; the next shot enters 280 px low (on the 720 px canvas) with blur 16 at the tint's peak, and its blur falls to 1.0 within 7 frames, the tint gone 6 frames after the cut.)
- **A light tint** can peak on the cut and fade over about 6 frames.
- **In-panel whip.** 2 to 3 frames (250 to 375 ms) of 40 to 100 px directional blur; the outgoing frame stretches along the travel axis while the incoming content is already moving the same way and settles over the next 2 frames. Wrap both in a parent that scales 1 → 1.05 → 1. (RULE OF THUMB, R-GRID.)
- **Collage whip pan.** Speed builds from −4 to −380 px per frame over about 30 frames, then the next shot continues the whip and eases out over about 25 frames. (MEASURED, R-COLLAGE.)
- At very high speed, render those frames at 64 subframes (5.3).

### 10.5 Blur-dissolve
- The outgoing shot ramps its blur from 0.5 to 5 to 8 px over 5 to 6 frames, accelerating, while it drifts or zooms. Hard cut at the blur peak. The incoming shot starts already blurred (about 8) and is sharp within 8 to 10 frames. It is a hard cut hidden inside blur, not a crossfade. (MEASURED, R-STING: blur 0.5 → 4.9, cut, new cards enter at 7.9 and are sharp 9 frames later while rising.)

### 10.6 One-frame flash
- A single white or cream frame at a section boundary, 0 to 110 ms before a music hit, used at most twice per film, only for a cause and its effect (a press, then the result). Keep any overlay visible on the white. A 3-frame flash reads as a defect. (MEASURED: R-BUTTON uses pure white on one kick and a cream frame on another; R-BILLBOARD uses 12 single white frames, all at section boundaries. RULE OF THUMB on the limit of two: R-CHATLAUNCH.)
- **Failure.** Our approved archival film had a cream flash of about 3 frames before the logo. The director noticed it and asked what it was.

### 10.7 Hard cut on the drop
- A plain hard cut on, or 2 frames before, the drop, into the most important image. Use it once or twice. Everything else uses 10.1 to 10.5. (MEASURED, R-STING: the cut to the app icon leads the drop by 2 frames.)

### 10.8 Other measured transitions
- **Morph cascade.** Shape first, colour one beat later, text sharp last, over about 375 to 500 ms, with the blur triangle peaking on the shape-change frame. Concept films can be 100% morphs, zero cuts. (RULE OF THUMB, R-SOS.)
- **Pixel-mosaic wipe.** A 625 ms flood of 24 to 40 px brand-colour squares with a ragged edge (delay = column × 1.2 + hash × 3 frames). Afterwards 8 to 12 squares stay alive, drifting ±10 px, so the transition decays into ambient texture instead of ending. (RULE OF THUMB, R-LAUNCH58.) Block mosaic of about 96 px squares during a whip. (MEASURED, R-COLLAGE.) Use a tile wipe once as a chapter break, never as the main language.
- **Cursor-fill wipe in two phases.** First a wedge grows (exponential ease-in, about 4 frames) to a corner sliver of about 5% of the frame while the page stays still; then the page scales 1 → 0.55, rotates 28° and blurs 18 px toward a corner while the wedge fills. The page reacting one phase late (about 125 ms) is what makes it feel caused. (RULE OF THUMB, R-SHARE.)
- **Ink fill.** A light card fills to solid black over 2 frames as the hand-off into a dark sequence. Cheaper and harder than a crossfade. (RULE OF THUMB, R-GRID.)
- **Strobe preview.** The hero object stays locked within ±10 px while the background changes every frame, previewing the next shots one frame each, each background blurred 3 to 6 px. (MEASURED, R-BUTTON: 11 frames.)
- **Ghost carry-over.** When cutting from a graphic to 3D, keep the old graphic as a screen-blended layer at about 50% for 16 frames, fading to about 15% over the next 12. (MEASURED, R-BUTTON.)
- **Foreground fly-through.** A word, logo or shape flies past the camera, stretched and blurred, while the next scene is already in place behind it. No empty gap between scenes. (RULE OF THUMB.)
- **Outline to card to bar to hairline outro.** An outline draws (7 frames), the card shrinks, cards merge into a full-width bar, the bar thins to a hairline and slides down. (MEASURED, R-COLLAGE.)
- **Tunnel into white.** One continuous shot whose camera speed doubles every 6 to 7 frames (no deceleration), colour arriving with the acceleration, ending at maximum speed on a pure white frame placed on the kick. (MEASURED, R-BUTTON.)

### 10.9 Wipe rules
- Keep one wipe direction and one title position through a run of similar shots. (RULE OF THUMB.)
- Map a slanted wipe edge over width + 2 × slant, or the wipe finishes with a triangle popping away. (MEASURED failure, the collage remake: a 64 px triangle popped at the end.)
- The outgoing subject leaves before the wipe edge reaches it, or the edge cuts it in half. (MEASURED failure, the collage remake.)
- Measure a reference wipe's coverage per frame (the share of the frame no longer showing the outgoing scene), make it monotone and drive yours from it. (RULE OF THUMB.)
- In a remake, keep the move and replace the object with a different family (a film-strip slide instead of a block mosaic). A recoloured copy of the reference's signature transition is recognised. (MEASURED failure, the collage remake: critics called rounded tiles "the reference's block wipe recoloured" for several rounds.)

### 10.10 Transition checks
- Render the last 2 frames of the outgoing shot and the first 2 of the incoming one as stills, side by side, and describe each in one sentence.
- The cut is on a whole frame. No subframe window crosses it.
- Nothing snaps in the transition by accident (an opacity fade over a dark body gave a grey frame, 3.10).
- Direction continues: the incoming shot moves the way the outgoing one left.
- No frame passes through blank (6.2).

---

## 11. Holds, the "alive" rule and choppiness

### 11.1 Nothing freezes
- **Rule.** No stretch longer than 1 s is static, except one planned hold per film. (RULE OF THUMB, the skill's gate; the director's own limit is 1.5 s without a move, a cut or something ticking.) After a move lands, keep a drift of 1 to 3 px per frame or a push of at least 0.25% per frame (4.2). Glows can breathe, a cursor can micro-drift, a counter can tick.
- **The two exceptions.** One deliberate dead-still hold before a transformation (the held breath), and the final hold on the end mark. (RULE OF THUMB, R-CHATLAUNCH and R-SOS.)
- **Even a "bad" or "before" state drifts.** (MEASURED failure, the 15 s original: three of four "before" states measured d 0.00 for 14 frames. The builder had described them as animated. A fresh critic measured them.)
- **The planned hold still has a push.** An end card can hold about 1.5 to 2 s, or 2.5 to 3.5 s on a two-line manifesto (about 20% of a short piece), with a 2 to 5% push across it. (RULE OF THUMB, R-SHARE and R-LAUNCH58.)
- **Failure that taught it.** The archival brand film had a 2.4 s stretch where a small chart sat with no push, and a 4 s stretch on the end lines. Both read as near-static on the scan. Fix: a push of at least 0.25% per frame, or the end line's 107% → 100% settle with a drift.

### 11.2 "Choppy" is measurable
- **What it is.** Bursts of fast movement next to dead stops. Fast, stop, fast, stop. (MEASURED, the course ad's fourth version: bursts of d 20 to 74 per frame on whips next to frozen stretches up to 2 s.)
- **The scan.** Mean absolute difference per frame against the previous frame, on a 192×108 grey copy.
  - FAIL (frozen run): 3 or more frames in a row with d under 0.02 outside the planned hold. Under 0.02 means the frames are identical after encoding: the film froze.
  - FAIL (jump): any d over 25 that is not a planned hard cut.
  - FAIL (kink): any ONE-frame spike or dip in speed, where d is more than 2.2 times both neighbours or less than 1/2.2 of both (with the frames involved above 0.35). One kink fails the film. A steady 1.5x-per-frame acceleration out of a hold (the whip) is not a kink.
  - WARN (near-still run): 3 or more frames with d under 0.2. Look at those frames: a slow creep, a thin line drawing or a small counter can sit under 0.2 and be fine; a dead stop is not.
  - This is what `tools/motion_scan.py` does (TESTED: an 11-frame run at d 0.12 printed `WARN near-still runs: 1` and `RESULT: PASS`). The remake kit's `tools/remake/scan.py` compares against the reference instead and uses a looser count: a frozen run only where the reference moves, and fewer than 5 jerky steps (d on both sides above 0.35, one more than 2.2 times the other) in the whole film.
  - For grainy films, a static hold is mean d under 0.8 at 96×54 for 1.5 s or more (36 frames at 24 fps). Film grain alone measures about 0.64.
  - A slower "dead" check: mean |frame(n) − frame(n − 10)| under 0.35 at 480×270, any run longer than 30 frames fails.
- **Causes and fixes** (MEASURED, the collage remake and the course ad):
  - Piecewise-linear keys and eases that stop at every key → monotone splines (3.7).
  - `left` and `top` positions snapping to whole pixels → fractional transforms (9.6).
  - A 30 fps clip in a 60 fps film → crossfade adjacent clip frames.
  - Hard on/off flashes and wipe edges → eased fades (3.10).
  - Too few subframes → speed-based subframes (5.3).
- **A reference animated on 2s or 3s is not a freeze to copy.** Judge sync in time, not frame by frame. (RULE OF THUMB, R-COLLAGE.)
- **In a 1:1 remake, the reference's own holds are part of the timing.** Reproduce them as holds, not as re-renders with drift, or the side by side drifts. (MEASURED, R-BOTS: it holds f0 to 15, f91 to 109, f379 to 405 and its last 17 frames.)

### 11.3 Things that keep a hold alive
| Device | Numbers |
|---|---|
| Push or pull | 0.25 to 0.75% per frame; Ken Burns floor of 0.04% per frame on any "static" shot (RULE OF THUMB, R-CODEHOST) |
| Drift | 1 to 3 px per frame, or a pan of 2 to 12 px per frame |
| Glow breathing | ±8% on an 8-frame sine |
| Arc sway | offset = apex + 0.065 × length × sin(2π × f / (fps × 2)) (RULE OF THUMB, R-SOS) |
| Pulse | 0.5 s cycle, opacity 0.4 ↔ 0.9, scale 1 ↔ 1.6 with bloom (RULE OF THUMB, R-SOS) |
| Counter | ticks every frame (8.1) |
| Status ticks | Boarding → Departed during a slow push (RULE OF THUMB, our travel redesign) |
| Living colour field | a horizontal colour ramp under a soft wavy top edge (Gaussian sigma about 60 to 70 px at 1080p) whose crests drift 2 to 8 px per frame. Never a static gradient. A frozen field for even 2 frames read as a glitch. (MEASURED, R-DESKTOP) |
| Grain | a fresh grain pattern every frame (12.3) |

---

## 12. Glitches, flashes and texture

### 12.1 Glitches are punctuation
- **Rule.** A glitch lasts 1 or 2 frames, sits only on the first or last frame of a shot (on a real cut or an act change), never lands while something is being read, and carries a short noise click (about 50 ms). (MEASURED, R-BUTTON: 3 glitches in the first 132 frames, about 40 glitch or flash frames in the dense 224-frame middle (one every 5.6 frames), none in the tunnel or end cards apart from two flashes.)
- **Failure.** A draft "pulsed or glitched every five to ten seconds". The director read it as noise. Fix: glitches only on real act changes, each with a click.
- **The vocabulary** (MEASURED, R-BUTTON):

| Type | What it looks like |
|---|---|
| Tape dropout | White horizontal dashes 2 to 4 px tall and 20 to 120 px long, 20 to 60 per frame, plus 1 or 2 rows shifted sideways |
| RGB speckle | Single-pixel colour noise over the whole frame (grain far above the film's normal), text doubled with a ghost about 50 px right |
| Font-width swap | All UI text snaps to an ultra-condensed or ultra-wide black face, strokes 3 to 5× thicker, same layout. Used at every data cut. Build with a variable font: `font-variation-settings: 'wdth' 25, 'wght' 900` or `'wdth' 150, 'wght' 900`, SVG strokes × 4 |
| Pixel sort | Columns smeared down from a bright seed |
| Invert or threshold | The line white-hot, the background an inverted high-contrast threshold, numbers embossed |
| One-frame content flash | Another shot's picture for exactly 1 frame |
| Defocus flash | The whole frame blurred about 12 px for 1 frame |
| White or cream flash | Pure white, or a cream such as `#F3F4EE` |
| Low-resolution stair-steps | Edges blocky at about 4 px (render at a quarter and upscale nearest-neighbour) |
| Echo | The previous value or frame offset 50 to 180 px at 10 to 25% |
| Block displacement | A rectangle shifted about 40 px with a white tear |

- **Never build a decorative "glitch frame" into an otherwise clean move.** When R-GRID's icon seems to glitch, measurement showed it is a 2-frame "multiply" (a second hued copy separating), not a broken frame. Build the multiply, not a glitch. (MEASURED, R-GRID at 8 fps.)
- **A logo reveal made of letters smearing and swapping reads as a render error, not a brand.** Draw the mark as one stroke and let the letters rise with a 3-frame stagger instead. (RULE OF THUMB, our critique of R-TRAVEL.)

### 12.2 Flashes
- One frame. On a kick. At most two per film, each for a cause and its effect. (10.6.)

### 12.3 Texture: what makes footage look photographed
- **Grain.** In the midtones only, clumpy at 2 to 3 px, generated fresh every frame. None on pure digital text cards and none on end cards. (MEASURED, R-BUTTON: grain autocorrelation 0.82 at 1 px, 0.66 at 2 px; zero grain on the end cards. R-BILLBOARD: grain on footage only.)

```python
import numpy as np
from PIL import Image
# img: float32 H x W x 3 on 0..255; i: frame index
def add_grain(img, i, strength=5.0):
    H, W = img.shape[:2]
    rng = np.random.default_rng(1000 + i)                         # fresh pattern every frame, still deterministic
    g = rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32)     # half resolution
    g = np.asarray(Image.fromarray(g).resize((W, H), Image.BILINEAR))   # clumps to 2 to 3 px
    L = img.mean(2) / 255.0
    w = 0.35 + 0.65 * 4 * L * (1 - L)                             # weighted to midtones
    return np.clip(img + (g * strength * w)[..., None], 0, 255)
```

- **Failure.** A bank of 10 grain patterns looped visibly every 0.42 s at 24 fps. Noise textures inside the HTML plus grain added at the encode gave double grain. Both read as an overlay, not film.
- **Highlights never clip.** The 99th percentile of brightness sits around 230 of 255 (MEASURED, R-BUTTON); the 99.5th percentile peaks at 237 in the documentary (MEASURED, R-DOC).
- **Blacks are warm and slightly lifted**, around `#070705`, not `#000000`. End cards can go flat cool black `#0A0A0C` with zero grain: the contrast with the textured middle is the point. (MEASURED, R-BUTTON.)
- **Vignette.** Corners at about 0.64× the centre on footage. Multiply light plates by 1 − 0.06 r². (MEASURED, R-BILLBOARD and R-BUTTON.)
- **Halation** (a soft glow bleeding around bright edges): on bright edges only, warm, about 18 px radius, strength about 0.16, above 0.72 luminance. (RULE OF THUMB, the archival brand film.) Text never blooms.
- **Chromatic fringe** (a red and blue edge split): on glitch frames only, or a constant 1 px fringe. Shift with edge-clamped slices, never with a wrap-around roll. (MEASURED failure: a wrap-around shift drew thin red and yellow lines down the frame edges.)

```python
x[:, 1:, 0] = x[:, :-1, 0].copy()    # red one px right, edge column keeps its own value
x[:, :-1, 2] = x[:, 1:, 2].copy()    # blue one px left
```

- **One texture glues mixed sources.** A film made of about 90 mismatched archival sources reads as one memory through one shared gate, chroma edges, halation, grain, soft highlights and a teal and amber split. (MEASURED, R-DOC.)
- **Texture follows the story.** Start analogue and dirty, end digital and clean. (MEASURED, R-BUTTON.)
- **Screens filmed as objects.** To make rebuilt UI read as a real monitor being filmed: a fine screen-door grid (about 6.4 px pitch at 1080), colour fringing on high-contrast edges, a slight softness, off-centre crops. Keep live footage clean so the two worlds stay distinct. (MEASURED, R-PODCAST and R-BILLBOARD.)
- **Selective colour.** A monochrome world with one saturated colour surviving (the hero object, the brand mark). (MEASURED, R-BUTTON and R-BILLBOARD.)

```python
import numpy as np
def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# rgb: float32 H x W x 3 on 0..1
def keep_reds(rgb):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.2126 * R + 0.7152 * G + 0.0722 * B
    mask = smoothstep(0.35, 0.55, (R - np.maximum(G, B)) / (R + 1e-3))   # adapt this test to your brand hue
    return lum[..., None] + (rgb - lum[..., None]) * mask[..., None]
```

- **Glow without seams.** Large blurred box-shadows are drawn in tiles by Chrome's software compositor and show faint rectangular seams. Draw a big soft glow as a radial-gradient element behind the object. (MEASURED failure, the collage remake.)
- **Grain at about 4.5% as a film-level overlay** is enough to kill banding in gradients and keep holds alive. More texture is not a fix for a flat look. (RULE OF THUMB, the collage remake: scanlines, halftone and grain added to fix "flat" made it "noisy TV".)

---

## 13. Charts and lines

### 13.1 "Before" is flat and white, "after" is steep and lit
- **One axis, two lines.** (MEASURED, R-BUTTON, 24 fps.)
  - Before: a flat white line, 3 px, no glow, drawn at a constant about 10.6 px per frame, with a small dip at about 40%. The line is meant to look dull.
  - After: the accent line, 7 to 8 px with a 6 px glow at 30%, rising from the origin past the flat line, about 80 px per frame at mid-draw, easing out (the last three frames add +37, +23, +8 px).
- **Axes grow from the origin** with a strong ease-out: `len = 1260 × (1 − e^(−(t − t0)/6.5))` px. Y labels appear in steps, one per tick. (MEASURED, R-BUTTON.)
- **The "before" shot** runs about 60 frames with a +0.25% per frame push and one text layer. (MEASURED, R-BUTTON.)
- **S-curve.** 15 px, round caps, accelerating draw (head gains 17, 27, 32, 36, 39, 42, 46, 48, 49 px per frame), then a hard cut to the same curve 3× closer, held 2 frames. (MEASURED, R-BUTTON.)

### 13.2 The charged line with a glowing head
- Stack three paths: a base stroke 8 px; two 3 px rails offset ±3 px, revealed with `stroke-dasharray` up to the head; a 2 to 3 px white-hot core on the same reveal. Add a 60 to 120 px bloom behind the charged part and a glowing head sprite about 120 px across at `getPointAtLength`. The uncharged curve ahead stays plain. (MEASURED, R-BUTTON.)
- The camera tracks the head and whips out at peak speed (dx −74 → −464 px per frame). (MEASURED, R-BUTTON.)
- Sine charts keep an amplitude of at least 25% of chart height, at most 2 cycles on screen, labelled peaks. (RULE OF THUMB, from R-BUTTON's sines.)

### 13.3 Banned in charts
- **Worm lines:** amplitude under 10% of chart height with more than 2 cycles. (RULE OF THUMB. The director: "wiggling like a worm".)
- A thin grey line in an empty box.
- Axis labels that contradict the voice (weekday labels under the word "overnight").

### 13.4 Other line moves
- **Laser-draw sparkline.** The line draws left to right at about 1/8 of its width per frame with a hot white endpoint bloom (about 20 px); afterwards it keeps an 8 to 10 px glow and the endpoint bloom fades over 2 frames. Draw fast, glow long. (RULE OF THUMB, R-GRID.)
- **Line on the snap-settle curve.** A real chart line can draw over 12 snap-settle frames (400 ms). The real end dot rides the head once the head is slow enough to read; never add an extra mark. (RULE OF THUMB, the dashboard clips.)
- **Line draw-on icons.** Animate `stroke-dashoffset` from the path length to 0 (about 680 ms ease-out in UI; faster in a film). (RULE OF THUMB.)
- **Specular streak.** A narrow 50 to 70 px bright band, screen-blended and skewed about −20°, sweeps across a label over 5 frames with the text unaffected beneath. One per film, on a dark panel. (RULE OF THUMB, R-GRID.)
- **Overlays** (outlines, highlights, chips) are measured per asset: store `{x, y, w, h}` per screenshot, draw them outside the object and never through text. Fixed-percentage boxes sliced through every card. (MEASURED failure, the archival brand film.)

---

## 14. The hero object

Use this when a film is built around one object: a 3D button, a device, a mark.

| Phase | Settings |
|---|---|
| Intro | Rim light only: a 2 to 4 px white line with about 15 px bloom, faces nearly black, eye level, black background. Full rim value on the first frame, no fade. (MEASURED, R-BUTTON) |
| Reveal | Key light fades up with an ease-in over 7 frames, `k = ((f − f0)/7)^2`. (MEASURED, R-BUTTON) |
| Macro | Camera high and close, linear push +0.40% per frame, exposure rising about +1.6 levels per frame, deep depth of field, only the brand colour saturated. The music drop lands on this cut. (MEASURED, R-BUTTON) |
| Jump cut | Same render, +10.6% scale, about +25% exposure (MEASURED, R-BUTTON) |
| Strobe | Locked within ±10 px at centre while 11 backgrounds change one per frame, each blurred 3 to 6 px (MEASURED, R-BUTTON) |
| Material | A chrome or brushed-metal base (metalness 1, roughness about 0.3) reflecting vertical softbox strips; the real logo debossed into the surface, reading through a shadow on its upper walls and a 2 to 4 px specular sliver on its lower walls (MEASURED, R-BUTTON; our build used a blurred logo image as a displacement map) |
| Press | The cap drops on a sine over 0.4 s. The sound hit lands on the bottom-out frame. (RULE OF THUMB) |
| Exit | Dissolve from the inside out over 5 frames: the face fill goes first, the rim last. Or a hard cut. (MEASURED, R-BUTTON) |

- **The hero is the only saturated colour in the film.** Introduce it without colour (rim-lit, dead), bring it back alive in colour. The colour carries the before and after, not the words. (RULE OF THUMB, director ruling: "everything orange" after copying an orange reference was called slop.)
- **No motion blur on the hero** while it moves slower than about 10 px per frame. (MEASURED, R-BUTTON.)
- **Real assets, never hand-modelled props.** A hero product or any prop that must look like a real object uses a photoscanned CC0 model lit with a studio HDRI (a photographed light environment) and pre-rendered with high anti-aliasing. Hand-modelled three.js props look like plastic toys. Prove 2 shots at full resolution against the reference before rebuilding everything. (MEASURED failure, the collage remake: 12 rounds of code-made cameras, lenses and reels were rejected outright.)
- A designed abstract object (a button, a mark) can be modelled in code. Copies of real-world objects cannot.

---

## 15. Morph films (one hero element, no cuts)

A morph film follows one element as it turns into every state of the story (pill, input, card, bar, dot, logo) in one continuous take.

- **Morph timing.** 24 frames (0.8 s) on `cubic-bezier(.45, 0, .15, 1)`, with the camera zoom riding the same curve. (RULE OF THUMB, a film made from a prompt alone that set our early house style.)
- **Zoom equals the shape's on-screen width divided by its world width, on the same spring as the size.** Separate springs make the zoom "pump" on zoom-out morphs. (MEASURED failure, motion study 01.)
- **Spring the corner radius in screen space** (screen radius ÷ zoom). Springing it in world units made a card-to-pill morph read as a dialog box. (MEASURED failure, motion study 01.)
- **Snap the fill colour in the empty gap of the morph.** Interpolating fill on the size spring made a grey slab mid-morph. The outline waits for the pill. (MEASURED failure, motion study 01.)
- **Content timing.** Content leaves 2 to 4 frames before the container changes shape and arrives 2 to 4 frames after it lands. The shape's on-screen size only moves one way during a morph.
- **Type** at least 6% of frame height, rolling through mask lines (old line up and out, new line up from below). (RULE OF THUMB.)
- **Something moves every second:** a slow push, a drift, a breathing element.
- **Morphs start about 0.12 s before their beat.** A morph a click causes starts right after the click. (RULE OF THUMB, motion study 01.)
- **Loop.** The final frame must match frame 0 exactly, down to where the cursor sits and how fast it moves. Any difference shows as a hitch each time the loop restarts. (RULE OF THUMB, motion study 01.)
- **Build hard pieces alone first.** Render a morph on its own test page (4 to 6 stills and a 3 to 4 s clip) and get it approved before it joins the film. The grey slab, the zoom pump and the dialog-box morph were all visible in a 30-frame test. (RULE OF THUMB.)
- **Where morph films break.** A morph chain can be technically right and still be rejected when each state is ugly as a still. The sales-training film's containers were generic glass boxes holding invented UI over an unrelated photo. Design each state as a real, client-accurate screen first, get the stills approved, then morph between approved stills. (MEASURED failure.)

---

## 16. Story grammar

Craft at the level of the whole film. These are the patterns that make the motion mean something.

### 16.1 The idea
- **Name the one idea in a sentence** before anything else: "this film's idea is ___". A concept, not a feature tour. If you cannot, stop. (RULE OF THUMB.)
- **Write the concept in 3 sentences:** the product, the one-line story, the emotional trick. (RULE OF THUMB.) Examples of an emotional trick: a life-or-death scenario compressed into a toy-like morph (R-SOS); a claim-then-proof rhythm with a chaos-to-order metaphor (R-CHATLAUNCH).
- **Find the concept in the product's own design law.** The strongest concept we produced came from a brand rule that colour only enters through one kind of artwork: "colour enters when the money does". (RULE OF THUMB.)
- **Something real at the centre beats a metaphor.** Real archival film with real voices, a real old web page, a real product doing its real job. Generic metaphor footage was "not exciting" and "nowhere close". (RULE OF THUMB, director rulings on the archival brand film.)
- **The message must be showable with the sound off.** A first-time viewer on mute can say what it is and what to do next. (RULE OF THUMB.)

### 16.2 Structure patterns
- **Claim, then proof, immediately.** Every editorial statement is followed within one shot by real UI or a real artefact doing exactly that. Never two claims in a row without proof. (RULE OF THUMB, R-CHATLAUNCH and R-CODEHOST.)
- **Hook with the product or with muscle memory, title second.** No "logo, then problem montage" openings. (RULE OF THUMB, R-SHARE, R-LAUNCH58, R-CODEHOST.)
- **The problem is dismissed, not dwelled on:** 2.5 s or less of pain. (RULE OF THUMB, R-LAUNCH58: a pile desaturates and shrinks away in about 600 ms.)
- **Alternate editorial cards and product footage every 3 to 5 s** so the eye resets. In long pieces, a macro-cycle of statement, demo, punch-in, statement every 8 to 10 s, broken at the climax by the one long shot. (RULE OF THUMB, R-CODEHOST and R-CHATLAUNCH.)
- **Short pieces (12 s or less):** materialise → establish → dive in → feature beat(s) → snap payoff → pull back → flourish → brand card. Default 12 s structure: problem → product → proof → end card. (RULE OF THUMB, R-SHARE.)
- **One persistent protagonist object** survives every transition and has a full lifecycle (an anchor dot that is an icon core, then a locator, then a status, then a beacon). Build it first; it is the skeleton of the piece. Unrelated reveals in a row feel like a slideshow. (RULE OF THUMB, R-SOS.)
- **Bookend the piece.** The opening device returns at the end. (RULE OF THUMB, R-LAUNCH58, R-SHARE, R-DOC.)
- **Cause and effect.** Every action on screen produces a visible result (a press, then a state change). Reserve flashes and snaps for changes the viewer has "caused". (RULE OF THUMB.)
- **The snap is the downbeat.** The climax state change is a zero-tween flip on a single frame: every affected surface changes on the same frame, preceded by the press frame (9.2). Any number shown at the snap is fully present and legible on the snap frame, never blank, never typing on. (RULE OF THUMB, R-SHARE. Failure: the payoff number rendered blank on the snap frame.)
- **A brand film sells a feeling and one idea, with the brand at the end.** The middle stays essay and feeling, not a feature tour. (RULE OF THUMB, director ruling: a version that explained the product with screens and job cards was "too much marketing".)
- **The narrator bridges sections.** Never stop talking and hard-jump into a new act. (RULE OF THUMB, director ruling: a narrator finishing a line and a hero object appearing with no bridge was "weird".)
- **Persistent multi-panel grid** (for "one app does four things at once"): a 2×2 grid present in every frame, each cell running its own micro-demo on its own timeline, cells butting with no gutters, one cell as the slow layer, something changing somewhere every 250 to 375 ms but never in two cells on the same frame, and exactly two global sync downbeats in about 12 s (an accent flood with a flash, a whiteout), with the accent bleeding across cells on those frames. (MEASURED, R-GRID at 8 fps.)

### 16.3 End cards
| Pattern | Sequence (MEASURED unless noted) |
|---|---|
| A (R-BUTTON) | Tunnel at max speed → 1 white frame on the kick → claim line (about 2 s) → "out now" line (about 2 s) → 1 cream frame on a kick → logo held about 2.7 s. Flat cool black, zero grain. Beat pulled out under the claim, music low-passed under the logo, hard out mid-phrase. |
| B (R-BILLBOARD) | Sign-off line → one-word call to action → logo lockup; the music tail fades to silence. |
| C (R-DOC) | 1.4 s of black under a ringing chord → a bookend line → a small glowing logo in silence. No call to action. |
| D (R-PODCAST) | No end card. It ends on a laugh. A watermark only. |
| E (our approved archival film, RULE OF THUMB) | The claim word by word on near-black → "[Product] is live." → 1 cream frame → mark + wordmark + URL fading in, sub-bass hit on the flash. |

- End-card hold about 20% of a short piece's runtime reads as confidence. (RULE OF THUMB, R-SHARE and R-LAUNCH58.)
- A flash is 1 frame. A 3-frame flash reads as a defect.

### 16.4 Truth and continuity
- Every number, date and time on screen agrees with the words and the picture (8.1).
- Anything shown as "found" or highlighted matches the claim. No duplicates. No clip used twice except a planned bookend; never three near-identical shots in a row. (RULE OF THUMB, critic notes.)
- A film that says "this is the code" shows the real code, not a paraphrase. (MEASURED failure, the 15 s original.)
- Never borrow lines of narration or copy from a reference. At most one intended homage. (RULE OF THUMB. Failure: the director was angry that reference lines were copied word for word in a remake.)
- Show several sources when the product spans several channels; one-source proof undersells it. (RULE OF THUMB.)

---

## 17. Design basics for motion

Moved to `notes/design-basics.md` so it can be read on its own. References below such as (17.5) point there.

---

## 18. The slop list, mapped to fixes

When a viewer says something "looks AI-made", they almost always mean one of these.

| What you see | Why it happens | The fix |
|---|---|---|
| Floaty motion: everything drifts in slowly and eases out slowly | Default ease-in-out on every move | Snap-settle or exponential arrival (3.1, 3.2) |
| Slideshow: things fade in, sit, fade out | Shots start still and stop still | Enter mid-move, leave accelerating, drift on holds (3.2, 3.3, 11.1) |
| Crossfades between every scene | The default transition | Section 10 patterns; no crossfades |
| Cuts that ignore the music | Music added at the end | Beat grid first; cuts 0 to 2 frames early (2.2) |
| Choppy: fast, stop, fast, stop | Bursts next to frozen stretches, piecewise keys, pixel snapping | Minimum durations, splines, fractional transforms, the scan (2.3, 3.7, 9.6, 11.2) |
| Stuttering fast moves, or blur smeared on everything | Blur off, or blur used as a style | Speed-tied blur and subframes (5.1, 5.3) |
| Stacked copies on whips ("SSSSaaaa") | Too few subframes | 64 subframes on fast frames (5.3) |
| A grey half-and-half frame at a cut | A cut inside a subframe window, or an opacity fade over a dark body | Cuts on whole frames; snap layers inside whips (5.3, 3.10) |
| Everything moves at once | Nobody decided what matters first | Stagger 2 to 4 frames in reading order (6.1) |
| A robot cursor sliding in a straight line | Linear motion | Exponential approach, lean, hover grow, press shrink (9.5) |
| Text too fast to read | Too many words, too little time | 8 clean frames, 7 words, read aloud twice (2.5) |
| Text melting or logos warping between frames | Pixels generated fresh every frame by a video model | Draw it in code |
| Glitches in the middle of shots | Effects as decoration | Glitches only on cuts, with a click (12.1) |
| A random white blob or effect at a press | An effect copied without understanding | Write what each copied effect does, or remove it (1.3) |
| Quiet, flat sound that fades out | Not mastered | Master to the platform loudness; end on a hit (playbooks/sound-design.md) |
| One click or tick on every element that moves | Effects placed per element | Fewer, better effects, only on real actions (playbooks/sound-design.md) |
| A constant hiss under the film | A noise bed meant to "glue" sounds | Remove it; quiet between sounds is fine |
| Purple-blue gradient and glow | The model's most common picture | A small colour world from the brand (17.6) |
| Orange (or any accent) everywhere | Copying a reference's accent onto everything | Accent on the hero only, everything else neutral (14, 17.6) |
| Five fonts, all-caps headlines | No type decisions | One family, two weights, a size ladder (17.4) |
| Grey placeholder cards, fake dashboards, posts without avatars, invented stats or logos | No real product in the brief | Rebuild the real UI; ask for missing screens (9.6) |
| Generic stock footage (drone city, office desk, smiling person with a phone) | Filling time | Real material only: the product, public-domain archival, real pages (16.1) |
| An unrelated cinematic photo as the "world" | Copying a reference's world, not its quality | A world from the brand, or no world (1.3, 17.7) |
| Centred card on a mat, every shot | No composition decided | 12 to 15 kinds of picture per 30 s; crop and oversize the UI (2.4, 4.8, 17.5) |
| Clutter in a flat grey frame | Too many things competing | One idea per frame (17.5) |
| Random particles, sparkles, bursts, glows | Filling empty space | Cut them; empty space needs a job (17.5) |
| Glows on UI text | Template look | No glow on UI text |
| Worm-wiggle graph lines | Decorative data | Steep curves, charged lines (13) |
| Hand-modelled 3D props | Code imitating real objects | Photoscanned CC0 models, or no props (14) |
| Blue-on-blue techy field with scanlines, halftone, HUD overlays, hexagon bokeh, anamorphic streaks | Texture added to fix "flat" | Subtract; one approved look; grain only as a light overlay (12.3, 19) |
| Feature tour: one scene per feature, one scene per voice line | No idea | One idea, claim then proof (16) |
| Three ads glued together | Scenes from different films, built separately | One look, motion borrowed for named moves only (17.7) |
| Great as stills, exhausting in motion | Over-correcting by adding more | Change one thing per round; subtract before adding |
| A remake that reads as the reference recoloured | Copying the reference's signature objects | Keep the move, replace the object family (10.9) |
| Frozen frames, "dead" before-states | Built as stills | Every state drifts (11.1) |
| A wipe that splices two titles | Titles move during the wipe | Outgoing title leaves before the wipe, incoming arrives after (7.16) |
| Big soft glows with rectangular seams | Blurred box-shadows tiled by the compositor | Radial-gradient elements (12.3) |
| Blocky shadows on a deep zoom | Shadows rasterised low under big scale | Cap the camera near 4.4×, switch shadows off (4.7) |
| A logo reveal that scrambles letters | A glitch effect as a brand moment | Draw the mark as one stroke; letters rise with a stagger (12.1) |

---

## 19. House styles: what worked and what was rejected

A look counts as approved only when the director watched a render in it and said yes. Tokens below are examples from our approved builds; swap in your brand's values.

### 19.1 Looks that were approved

| Look | What it is | Why it worked | Example tokens and moves |
|---|---|---|---|
| **Archival brand film with one hero object** | A cold open on real public-domain archival film inside a glowing old TV frame (rounded screen, 2 px scanlines, inner vignette, per-frame brightness flicker 0.92 to 1.0, push 1.0 → 1.035) → a real early-internet page with a camera push and a cursor landing on one real line → a counter ticking every frame to one sourced number → a narrated bridge → a 3D button rising rim-first, the only coloured thing in the film → a before/after chart, the drop on the macro → proof with counters and official channel marks → a 3D field of real crops, accelerating into a tunnel → the claim word by word → "is live" → one cream frame → logo. | Something real at the centre (real people, real voices, a real old need). One idea. Brand only at the end. Pace of R-BUTTON in the middle, essay of R-DOC at the start. Approved: "this is what I wanted" for the cold open. | Neutral warm white `#f4f1ea` everywhere except the hero; grain fresh per frame; halation 0.16; vignette 0.35; 24 fps |
| **Sky and glass** | A blue sky gradient wallpaper with thin white line art (circles, horizontals, verticals, 4-point sparkles at crossings), frosted glass panels, a macOS cursor, stacked white cards with giant frosted-glass titles, a black end card with a glowing smeared wordmark. | Every entrance on the exponential arrival, blur-dissolves and whips instead of crossfades, one hold in 12 s, crisp UI. | Sky `#263F72 → #769CC2` in 7 stops; line art white at 40%, 1.6 px; frosted panel `linear-gradient(165deg, rgba(255,255,255,.34), rgba(255,255,255,.16))` with an 18 to 24 px backdrop blur and a 1 px inner rim at 36%; one accent element per frame |
| **Paper and glass tiles** | A warm white page with faint blue line art; glass tiles (radius 15% of size) holding real crisp frames from real films; Inter 600 words placed at the reference's slots. | Real material fills the frame; a glint sweeps each tile on arrival (a 42% wide white band at 18°, across in 11 frames). | Page `#FDFDFB`, ink `#151514` |
| **White prompt box over a graded photo** | A white prompt box over a blue-graded public-domain photo with thin line graphics; typing pushes the camera in; a huge cut onto the send button; the box turns to glass and morphs into a finished page. One continuous take. | One object becomes the next shot; real typing rhythm; fun subject, polished execution. | Freshly typed characters arrive in an accent and settle to ink over about 13 frames |
| **Keynote white** | Pure white, no gradient, no vignette, no grain. UI rebuilt flat and oversized, shot at extreme close-up with edge-fade masks. Words land hot and cool (ember reveal). Every cut motion-matched. | The camera never stops; scale contrast (6× close-ups); one idea per frame. Its frame-locked remake could play stacked under the original with every pose matching. | Ink `#151514`; the hot-to-ink colour walk over 10 frames |
| **Meme product** | A real-looking product demo for an invented product, with characters drawn in code (a potato in sunglasses, a pigeon in a suit), fake names with the same character counts as the reference's slots. | Fun is welcome when it is deliberate and polished, never clip art. | |
| **One shape that morphs** | Motion study 01: a single shape carries the whole film with no cuts; each of its states is a real product screen; all numbers come from one data set; a cursor makes every change with real presses; the camera zooms until each state fills most of the frame. | Product truth; springs summed per target; morphs landing on the beat; the loop's last frame equals its first. | 1440×1440, 120 BPM, 28 beats in 14 s |
| **Landing-page fly-over** | The real page lies flat; one camera glides down it at one steady speed while real pieces lift toward the lens; rise to overhead; dive into the hero; title. | One camera, one speed curve, shallow focus, real pieces only. | 4.9 |

### 19.2 Looks and habits that were rejected

| Rejected | The director's verdict (cleaned) | Why it failed | What replaced it |
|---|---|---|---|
| Flat UI motion graphics with grey skeleton cards, for a brand film | "nothing close to any of the references" | Wrong genre: the references were real footage, real people, real history | The archival brand film |
| Post cards without profile pictures, re-typeset posts | "looks fake, 0/10" | Fake UI reads fake; dirty real crops looked more real than clean re-sets | Real archived posts and pages |
| Static screenshots held too long | "boring, static, only showing one site" | Nothing moved for more than 1.5 s | Pushes, counters, cuts |
| Product screens and job cards in a brand film | "too much marketing" | Explaining features instead of selling a feeling | Essay, then the brand at the end |
| Generic stock footage | "random stock videos ruin the whole vibe" | Unrelated filler | Public-domain archival and real captures |
| Orange everywhere after copying an orange reference | "quit the AI slop" | The accent stopped meaning anything | Accent on the hero only |
| Worm-wiggle graph lines | "wiggling like a worm" | Low amplitude, many cycles, reads as noise | Steep curves, a charged sine |
| Random pulses and glitches every 5 to 10 s | "feels like noise" | Effects as decoration | Glitches only on act changes, with a click |
| Black text cards back to back; one-scene films | "slop" | No variety of footage or editing | 12 to 15 compositions per 30 s |
| **"One photographic world" house style** (a cinematic photo the whole film lives inside, one morphing hero element, glass UI over the photo) | "background looks like a slideshow"; "slop, every single frame" | The photo had nothing to do with the story, and the UI inside the glass was invented | Withdrawn. A world must belong to the story; design client-accurate stills first |
| Hand-modelled three.js props (cameras, lenses, reels, hard hats) | "super low quality, all the images are bad" | Toy geometry and fake materials | "It does not need to be 3D. It needs to be beautiful and synced." Approved looks with real frames |
| Blue-on-blue techy field with scanlines, halftone, a fake recording HUD, hexagon bokeh | critics: "noisy TV scanlines", "whole film is one blue hue", "stock bokeh" | Texture added to fix "flat" | Subtract; sky and glass, or paper and glass tiles |
| A serif word font in a tech film | dropped | Off-genre for that brand | Inter 600 |
| A centred card on a mat in every shot | "slop" | No composition | A different composition per shot plus one caused snap |
| The course ad: v1 stitched from three films, v2 cards on flat blue, v3 giant type and whips everywhere, v4 bursts and freezes | "three ads glued together", "boring", "exhausting", "too fast, choppy" | Gluing scenes; then over-correcting by adding; then speed without rest | v5: slower, fewer moves, real motion blur, nothing frozen |
| Two giant blurred blobs on an end card, copied from a reference prompt | "what are these things? learn, don't copy" | Decoration with no source in the product | Removed; every element comes from the real page or brand |
| A constant noise bed under a film; one click per element | "a constant shhh" | Sound as filler | Quiet between sounds; at most 8 designed effects; music carries the film |
| A storyboard written as prose | "I asked for key frames" | A storyboard is images | Key frames rendered with the real components |

---

## 20. Checks that prove the craft

Run these before anyone sees a frame. Report each as PASS, FAIL or NOT CHECKED, with its number. The full gate list lives in `tools/README.md` and in the check step of each playbook; these are the ones that test craft.

| Check | Pass | Tool or method |
|---|---|---|
| Stills first | 3 key frames at full resolution next to their reference frames, each "at least as expensive" | Render stills, put them side by side, judge at 1920×1080, never on a small sheet |
| Track validation | No one-frame outlier (a value far from both neighbours while the neighbours agree); no bad first or last reading | `tools/validate_tracks.py` (the renderer refuses to run on outliers) |
| One-frame flashes | No region jumps away for one frame and comes back | `tools/flash_scan.py` (8×8 grid of cells, frames next to cuts excluded) |
| Dead holds | No run over 30 frames with mean d(n, n − 10) under 0.35 at 480×270 | `tools/dead_scan.py` |
| Choppiness | 0 frozen runs (3 or more frames with d under 0.02 at 192×108) outside the planned hold; no non-cut d over 25; 0 one-frame kinks; every near-still run (d under 0.2) looked at | `tools/motion_scan.py` on the encoded film (11.2). For a remake, `tools/remake/scan.py`: fewer than 5 jerky steps |
| No blank seams | No frame between shots with a standard deviation under 60% of both neighbours' | A per-frame standard-deviation pass |
| Shingle | A named both-actors frame at every seam | Stills of the 2 frames either side of each cut |
| Cuts | Every cut on its planned frame, checked ±1 frame | Frame inspection; a frame-difference spike over 10 and over 2.5× the local median marks a cut |
| Beat alignment | Every cut 0 to 2 frames before a beat; hits on action frames | The beat table against the cut list |
| Camera alive on reveals | Zoom at least 0.15% per frame, edges at least 2 px per frame during display type | Measure the transform per frame |
| Duration law | Transitions 400 ms or less, holds 750 ms or more, nothing between | The storyboard table |
| Blur is speed-derived | No blur on resting text; blur direction matches travel | 100% crops of the fastest frames |
| Determinism | A frame rendered alone equals the same frame rendered in sequence, 0 px | Render one still twice in different orders and diff |
| Frame count | Encoded frames = rendered frames | Count the frames in the file; never trim the end of the video to the audio length |
| Colour rules | No banned hue anywhere, including inside embedded videos and crops of brand art | Pixel scan of every frame |
| Honest scope | The report says what was checked, with which tool, and whether that tool can see the thing | One line: "stills only, nobody has watched at full speed with sound" when true |

- **Motion between sampled frames, the feel at full speed, and the sound by ear are NOT CHECKED** until a human watches. Say so every time.
- **Checks that cannot see the thing are not checks.** A hidden or background browser tab pauses its clock (animation frames and CSS transitions stop), so live measurements there report false failures: judge from rendered stills and the encoded file. After editing a linked script, reload with a cache-buster and confirm the page you are checking is the one you edited. A renderer run with the GPU disabled draws WebGL blank. When the instrument is wrong, throw the evidence away and measure again; never build a story on it. (MEASURED failures, several builds.)

---

## 21. Lines to paste into every shot brief

A shot brief is one decision per line, each with a number, a hex code or exact quoted words. Paste the lines that apply.

```text
MOTION: Every entrance uses the snap-settle curve p(n) = 1 - 0.61 x 0.78^(n-1) (39 % on frame 1), or an exponential ease-out at 14 % of the remaining distance per frame. No linear moves. No ease-in-out on arrivals.
MOTION: Every shot enters already moving (25 to 40 % into its move on its first frame) and leaves on an accelerating move (about 1.5x faster each frame) or a blur ramp. Never cut on a still frame.
MOTION: Cuts land 0 to 2 frames before a beat. Morphs start 4 frames early so they land on the beat. The drop is on [the biggest reveal]. Hits land on the press frame.
MOTION: Groups enter staggered 2 to 4 frames apart in reading order. Pops overshoot once by about 2.5 % and settle within about 14 frames. Product UI never overshoots.
MOTION: Nothing holds still longer than 1 s. After each move lands, drift 1 to 3 px per frame or push at least 0.25 % per frame. The only hold is [where].
MOTION: Blur follows speed and direction (about 0.4 px of blur per px moved per frame), sharp when settled. Nothing still is blurred. If a shape disappears under blur, lower the blur.
MOTION: Every motion table of 3 or more keys goes through a monotone cubic spline. Positions move with fractional transforms, never left/top.
CAMERA: Background and UI ride separate cameras. Camera speed across a screen is U-shaped: fast in, slow middle for reading, fast out; cut on the fastest frame and continue the direction in the next shot.
CURSOR: Black arrow with a white outline. Exponential approach, leans 2 to 3 degrees into travel, grows 1.5x on hover, shrinks 15 % for 3 frames on the press, dithers 1 px at rest.
TEXT: At most 7 words on screen. Readable text is sharp and still for at least 8 frames and long enough to read aloud twice. Typing at about 1 character per frame with a 1-frame pause every 2 to 3 characters, hard cuts, a blinking accent caret.
TRANSITION: No crossfades. Use a motion-matched cut, an object that becomes the next shot, a whip with directional blur, or a blur-dissolve (blur 0.5 to 5 over 6 frames, cut at the peak, next shot enters at blur 8 and is sharp within 10 frames). At most two 1-frame flashes in the film, each on a kick.
DESIGN: One focal point. Subject fills 60 to 85 % of the usable frame. Margin [120] px. Font [family], weights [two], tracking -2 % at 80 px and above. Palette exactly [hex list]. Accent [hex] on [one thing] only. No other colours.
TRUTH: Every element on screen comes from the real product, the real page or the brand. No invented UI, numbers, logos or quotes.
```

---

## Appendix A. One film, every number: the desktop-to-brand ad

This is how the grammar composes across a whole 20 s film. Every number was measured from R-DESKTOP at 4K and rebuilt on a 1920×1080 stage at 29.97 fps (f0 to f596). Copy in [brackets] is yours to write; never reuse a reference's words. (MEASURED unless marked.)

**Hard cuts** at f52, 76, 94, 118, 153, 188, 225, 246, 281, 335, 357, 419, 509, 548, 570. Music grid: eighth notes every 8.97 frames. Every entrance on snap-settle (3.1); every exit accelerating about 1.5× per frame (3.3); background and UI on separate cameras (4.1).

| Shot | Frames | What happens | Key numbers |
|---|---|---|---|
| S1 dock | 0 to 51 | A calm photo wallpaper (softened 3 px, own camera). A frosted dock pill grows, icons pop, the camera pushes in, the cursor clicks app 1, then a whip down | Wallpaper scale 1.0, 1.15, 1.25, 1.33 (f3), 1.45 (f5), 1.57 (f8), 1.66 (f12), 1.74 (f18), 1.77 (f23), jump to 1.87 on f24. Dock at 0.75× the wallpaper scale until f23, then 1.0. Icons pop f1, 3, 4, 6, 7, landing 18 px right and settling in 2 frames. Click f36 to 44: icon to 0.83 (origin 50% 80%) by f40, back by f45; running dot from f40, full by f42. Whip f43 to 51: y −480, −481, −486, −492, −507, −523; the dock leads the wallpaper by up to 50 px |
| S2 chat app | 52 to 75 | A huge white window cropped by the frame scrolls up; a new outgoing bubble pops; whip left | Scroll −137 (f53), −175 (f55), −193 (f58), −201 (f62), −203 (f66). Bubble scale 0.47 (f56), 0.86 (f58), 1 (f60) from its bottom-right corner. Whip −12, −24, −48, −62, −85 px |
| S3 dock again | 76 to 93 | The camera settles left; the cursor clicks app 2; whip down | Settle −117, −143, −154 … −168 (f85). Whip −6, −14, −38, −107 px |
| S4 video call | 94 to 117 | A dark window rises on a plain page, then slides out left | y 391 → 326 → 300 → 280 → 265 → 253 → 244 → 236 → 228 → 226 → 223 → 220 → 219 → 218. Exit per frame −1, −2, −2, −2, −3, −4, −4, −6, −9, −12, −21 |
| S5 dock pan | 118 to 152 | The camera pans to app 5, clicks, then pulls out accelerating | Pan −92, −196, −329, −400, −438, −459, −469 (f139). Zoom 1.0 → 0.90 accelerating, x +100 |
| S6 desktop fills | 153 to 187 | Wallpaper zooms out on its own camera; four windows fly in staggered; the windows layer glides up; a menu bar drops in; the whole desktop pulls out | Wallpaper 1.12 → 1.0 by f175. Windows offset 166, 117, 94, 78, 65, 54, 45, 37, 31, 25, 20, 16, 12, 9, 6, 4, 2, 1, 0. Fly-in pose and progress per 9.1. Menu bar f164 to 166. Pull-out scale 0.98 → 0.70 accelerating, with a 14 px rounded screen edge |
| S7 laptop and headline | 188 to 224 | The desktop becomes a laptop screen; one camera carries the laptop and a 7-word headline built at final positions | Laptop left edge 375, 490, 541, 568, 577, 579. Headline 64 px, −0.03 em, word gap 48 px; words at f191, 194, 198, 201, 204, 208, 211, each fading in over 2 frames. Exit: left edge 578 → 577 → 574 → 568 → 557 → 544 → 516 accelerating |
| S8 "Zero [X]" | 225 to 280 | A living colour field rises; a giant word pans; cut to a small line; a second word appears whole; slot roll to a third word; the line shrinks | Giant word cap 542 px, left edge every 2 frames 634, 479, 421, 382, 353, 330, 311, 290, 266, 230, 152. Small line 94 px, −0.058 em, left edge 1080, 921, 853, 810, 778, 754, 735, 720, 708, 698, 690, 683, 678, 675, 672, 671, 670, 669 (snap-settle). Slot roll f262 to 267 (7.9). Width 644 → 627 → 597 → 546 → 502 |
| S9 logo | 281 to 334 | Spin-in, slide left as the wordmark appears and washes, lockup lifts out | Rotation and scale tables in 7.12. Wordmark at 55% on f301, full by f303; wash over 22 frames. Lift 0, −5, −16, −28, −44, −73 |
| S10 the product's own app | 335 to 356 | The real product window rises over a different photo on its own camera | Photo camera 1 → 0.85 ease-out. Window top-left per 3 frames: (457, 340), (457, 252), (457, 220), (455, 202), (451, 191), (442, 185), (423, 182), (364, 182) |
| S11 composer close-up | 357 to 418 | At 2.97×, [a request] types; an accelerating whip lands on the send button; a press | Typing about 1.4 characters per frame from f359. Whip steps −20, −25, −32, −41, −54, −78, then the big leap. Send button lands at x 1745 (f389), 1548, 1387, 1292, 1231, 1134, 788 (f418). Press f403 to 405: 155% brightness, 18 px glow, release over 5 frames |
| S12 split screen | 419 to 508 | The window sits in a card on the left; [line 1] types on the right; the card slides across and pushes it off; [line 2] types; everything rises out | Panel edge 1649, 1469, 1401, 1359, 1331, 1313, 1302, 1297 (snap-settle). Line 1 types f422 to 434 at 52 px. Card left edge 53, 132, 346, 399, 432, 457, 477, 494, 508, 520 … 596. Line 2 at 1 character per frame from f466. Exit 0, −2, −6, −12, −21, −35, −59, −120 |
| S13 closing line | 509 to 547 | The full colour field; [a 4-word line] reveals letter by letter with a colour flash | 88 px white, left edge fixed; cap top 700 → 495 by f534 (7.10). Newest 1 to 3 letters dark, white on the next frame. The field never freezes, even for 1 frame |
| S14 badge | 548 to 569 | The brand badge centred on the page | 190 px |
| S15 end mark | 570 to 596 | The ink version of the mark, centred | 220 px. The only frozen stretch in the film |

**What this film teaches in one line each.**
- Every shot enters moving and leaves accelerating; the cuts hide inside the motion.
- The background and the UI never share a camera.
- Each text system has one role: the headline builds at final positions, the "Zero" line slot-rolls, the closing line letter-flashes, the composer types.
- One frozen stretch only, at the very end.
- Gotchas found while rebuilding it: a busy wallpaper strobes on whips (use a calm photo, softened); the fly-in start pose must be close; a longer product name widens the lockup (keep it centred, slide the badge further left); faces must match names and no avatar may show a backing layer; the first letter of the closing line must flash too.
