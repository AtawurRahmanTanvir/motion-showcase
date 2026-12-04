# Playbook: a launch film from scratch (no reference to copy)

You have a product and no video. You end with a 12 to 30 s launch film that moves like a studio made it: one idea, real product screens, a camera that never parks, cuts on the beat, sound that lands on the biggest moment. Rendered in code, so every frame can be checked, re-rendered alone and changed by one number.

Who it is for: a founder, designer or marketer who can describe their product and has its real screens, working with Claude Code. No motion training needed. Claude does the code; you do the part the model cannot do: pick, decide, look and refuse.

Why the steps are in this order: with no reference, the model guesses, and its guess is the average of everything it has seen (centred text, a gradient behind it, everything fading in). The first film built here with no reference scored 5/10 from a fresh critic with 15 fixes, and its hero "read as a stock SaaS landing page" (MEASURED). Every step below replaces a guess with a decision, a measurement or a look at a real frame.

Before the first film, do `setup.md` once. `$SKILL` is the skill folder. Every command runs from your film folder. Commands that start Chromium must run outside Claude Code's sandbox: approve that when it asks. Words you do not know: `notes/glossary.md`.

**Time.** A 12 to 20 s film with stills approved first is a few sessions; most of the time goes into deciding the look and into critic rounds, not into rendering (MEASURED: a still renders in about 0.7 s; a full 1,322-frame render took about 15 minutes). If it has to ship within the hour, use `playbooks/fast-delivery.md`.

---

## Step 1. Ask for everything in one message (10 minutes)

Ask once, with a default for each item, and write the answers into `BRIEF.md` (the job) and `TASTE.md` (likes, bans, approvals). The full list and why: `notes/directing-claude.md` P1.

1. Product name and one plain line on what it does.
2. The logo as a file (SVG, or a PNG at least 1000 px wide). Never redraw a logo.
3. Brand colours as hex (or "pull them from the logo") and the brand font.
4. Real product screens: screenshots, a link, or the product's HTML. Never a description. A missing screen gets invented, and an invented screen is the loudest "AI-made" tell.
5. Size and length: 16:9 (1920 × 1080), 1:1 (1080 × 1080) or 9:16 (1080 × 1920); 12, 20 or 30 s.
6. Music, voice-over, or neither. US or UK spelling.
7. A never-list: colours, effects or styles they never want to see.
8. Two to four videos they like, and exactly what they like in each (light, pacing, camera, colours, text).

What you should see: `BRIEF.md` and `TASTE.md` exist, and every missing answer has a written default ("no font given: Inter 400/600").

## Step 2. Name the one idea (10 minutes)

Write one sentence: "This film's idea is ___." A concept, not a feature list. If you cannot write it, stop and ask. Then three sentences: what the product is, the story in one line, the emotional trick (the turn the viewer feels). Invented example: "Northwind is a calendar that protects focus time. A week fills with meetings until one block of focus survives. The trick is the bookend: the same Monday, before and after."

Look for the idea inside the product's own design rules first. The strongest concept on past builds came from a brand rule that colour only appears when money arrives: "colour enters when the money does".

Test: would a viewer repeat the idea to a friend? "AI does X" is not an idea. Then pick the structure (`notes/craft.md` 16.2):
- **12 s or less:** problem, product, proof, end card. Or: materialise, establish, dive in, one feature beat, the snap payoff, pull back, brand card.
- **20 to 30 s:** claim, then proof within one shot, every time. A leisurely demo act, a compressed features act (word swaps in place instead of cuts), a slowdown into the longest hold at the thesis or the outro.
- **A brand film:** one feeling and one idea, the brand at the end, no feature tour. See the archival recipe in `notes/craft.md` 19.1.

## Step 3. Pick references and measure them, even for an original (20 minutes)

"No reference" means no film to copy frame for frame. It never means no bar. Pick 2 to 4 films that are at the level you want, write "What I like:" and "Ignore:" for each in pointable terms (`notes/directing-claude.md` D2), name the genre (UI product demo, one-shape morph film, kinetic type, brand film with real footage), and name one anti-reference.

Measure each one you are allowed to study:

```bash
mkdir -p ~/films/my-launch/ref && cd ~/films/my-launch
# save each reference you may study as a file in ref/ (the maker's own upload or export; many platforms
# forbid downloading, see playbooks/remake.md), e.g. ref/launch-a.mp4
python3 $SKILL/tools/extract_ref.py ref/launch-a.mp4 --out ref/a   # frames in ref/a/full/, ref/a/audio.wav; note the fps it prints
python3 $SKILL/tools/cuts.py ref/a/full --fps <that fps>           # cut list: shot lengths, cuts per second
python3 $SKILL/tools/audio_analyze.py ref/a/audio.wav --fps <that fps>   # tempo, beat grid, where the hits are
```

Repeat with `--out ref/b` for the second reference, so one reference never overwrites another.

Write the numbers into `BRIEF.md`: average shot length, cuts per second per section, type size as a share of frame height, the BPM and where the drop sits. Measure only from a copy at 1080p or more; below that the numbers are noise.

No reference you may download? Use the measured defaults in `notes/craft.md` (they come from 18 real films) and its Appendix A, a 20 s desktop-to-brand ad written out shot by shot, as the bar.

## Step 4. Set up the film page (10 minutes)

```bash
cp $SKILL/engines/html/index.html . && mkdir -p shots assets data audio out
cp $SKILL/engines/html/shots/demo.js shots/                     # a 4 s demo; delete it when your first shot exists
git init && printf 'frames/\nout/\n*.mp4\naudio/src/\n' > .gitignore && git add -A && git commit -m start   # so approvals can be tagged (Step 14); licensed audio stays out of git
```

Edit `index.html`: stage size, `window.FPS` (30 for design; render a 60 fps master later if you want), `window.LAST_FRAME` (frames minus 1: a 20 s film at 30 fps is 599), the `BRAND` tokens (page, ink, dim, line, accent as hex), `FONTS` and `EXTRA_IMGS` (every image any shot uses). Put the logo and the product screenshots in `assets/`.

Each shot is one file in `shots/`, shaped like `shots/demo.js`: `SHOT({ id, f0, f1, render(lf, F) { ... } })` wrapped in `(() => { ... })();`. Add one `<script src="shots/s1-hook.js"></script>` line per shot file in `index.html`, next to the demo's line. A file without its line never renders, and its frames show `fN not built`. Delete the demo.js line when your first shot exists.

Smoke test before any design:

```bash
node $SKILL/engines/html/render.mjs frames 0,30,60,110          # 4 stills of the demo in out/stills/
```

What you should see: four PNGs in `out/stills/` in under a few seconds. A `PAGE ERROR` line means a script error: read it first (usually two shot files declaring the same top-level name: wrap each shot file in `(() => { ... })();`). The page rules that keep renders identical (pure frames, fonts loaded first, fractional transforms) are in `engines/html/README.md`, "The page contract".

## Step 5. Lock the look in three stills (the most important step)

Ugly frames cannot be saved by motion. Six versions of one client film polished timing over invented glass cards and an unrelated stock photo; critics scored up to 8/10 and the director called every version "slop, every single frame" (`notes/corrections.md` F11).

1. **Rebuild the real UI** in HTML from the screenshots: measure positions and sizes from pixels, sample every colour as hex, identify the font, make every card, row and button its own element, keep the real copy. Render your rebuild next to the screenshot and list every difference in px (`notes/craft.md` 9.6).
2. **Design three key frames** as one-frame shots: the opening (frame 0 is also the thumbnail), the climax, the end card. Write each with the 8-line shot brief (`notes/directing-claude.md` D4): subject, layout in px, type in quotes with size, colour as hex, motion, timing, reference, constraints.
3. **Render them at full resolution and put each next to its reference frame:**
   ```bash
   node $SKILL/engines/html/render.mjs frames 0,300,580
   python3 $SKILL/engines/html/sheet.py out/look.jpg 3 0 300 580 --dir out/stills
   python3 $SKILL/engines/html/sheet.py out/look-ref.jpg 3 <ref frame> <ref frame> <ref frame> --dir ref/a/full --ext jpg
   ```
   The second line sheets the three reference frames you chose. Open `out/look.jpg` and `out/look-ref.jpg` side by side.
4. **Judge them with one question:** is ours at least as expensive as the reference, frame against frame, at 1920 px? Then the one-minute check on each (`notes/design-basics.md` 17.8): hierarchy, contrast, spacing, consistency, type, composition, colour.
5. **Show them and wait for an OK.** Log it as APPROVED in `FEEDBACK_LOG.md`. Only an approved look gets animated.

What you should see: three frames you would post as stills. If one is a centred card on a flat mat, or the subject fills less than 60 % of the usable frame, it fails; fix the frame, never add motion to rescue it.

## Step 6. Music first, then the beat grid (20 minutes)

Choose the music before you time anything, because the cuts land on it. Options and licences: `playbooks/sound-design.md` section 4. Then:

```bash
mkdir -p audio/src audio/sfx && cp $SKILL/tools/sound/*.py audio/   # the kit lives IN audio/: its mix.py writes audio/mix.wav, which encode.py reads
# your licensed track goes at audio/src/music.mp3 (sources and licences: playbooks/sound-design.md section 4)
cd audio
python3 $SKILL/tools/audio_analyze.py src/music.mp3 --fps 30     # prints the track's tempo (BPM) and beat phase
python3 find_drop.py src/music.mp3 12.0 120                      # 12.0 = the second in the track where you hear the drop start; 120 = the BPM printed above
python3 beatmap.py 120 0.0 30 20 2.9333:cut1 7.9333:cut2 12.9333:drop 15.9333:endcard   # BPM, phase (where beat 0 sits in the film), fps, length in s, then your events (frame / 30, so f88 = 2.9333)
cd ..
```

Write the grid as a formula and a frame table: beat k at phase + k × 60 / BPM s. At 120 BPM and 30 fps one beat is 15 frames.

Rules on the grid (`notes/craft.md` 2.2):
- Every hard cut lands 0 to 2 frames before a beat (MEASURED: a 12 s reference led each of its three cuts by exactly 2 frames).
- The drop lands on the biggest reveal or the hero press.
- A morph or spring that must land on a beat starts about 4 frames (0.12 s) early.
- A hit lands on the action frame: the bottom of a press, not near it.

## Step 7. Storyboard as pictures on the grid

A storyboard is rendered key frames, never prose (a prose storyboard was rejected as "I asked for key frames"). One row per shot:

| shot | frames | beat | what you see | motion in | transition out | sound | reference frame or named move |
|---|---|---|---|---|---|---|---|

Write the table into `STORYBOARD.md` and render each row's key frame with `node $SKILL/engines/html/render.mjs frames <first frame of each shot>`. These stills are the storyboard pictures.

Composition checks on the storyboard (`notes/directing-claude.md` P8):
- 12 to 15 different kinds of picture per 30 s (close-up, wide, overhead, UI close-up, big type).
- Each beat 1.4 to 3.5 s, except one planned hold.
- At least 40 % of shots crop the subject with a frame edge or scale it above 150 %.
- Frame 0 is a finished picture. One or two things to read at once. At most 7 words on screen.

An example timeline, 20 s at 30 fps and 120 BPM (one beat = 15 frames; cuts 2 frames before beats):

| Shot | Frames | What happens | Out |
|---|---|---|---|
| S1 hook | f0-f88 | The product already moving on frame 0, oversized and cropped; the problem in one line | accelerating exit, cut on the fastest frame |
| S2 the product | f88-f238 | The real UI doing its one job; a cursor with one meaningful click | whip pair |
| S3 proof | f238-f388 | The result: a counter ticking every frame, a row that lands, a chart that draws | motion-matched cut |
| S4 the snap | f388-f478 | Press frame, then every affected value flips on one frame; the drop lands here | push in |
| S5 end card | f478-f599 | Logo and one line; the only hold, with a 2 to 5 % push | end |

Send the storyboard to a fresh storyboard critic (`notes/critics.md` C15) until it says GO, then show the director the key frames and wait for approval.

## Step 8. Build the hard pieces alone first

A morph, a counter, a typing field with a cursor, a logo build, a 3D object: each gets its own test page before it joins a shot. Render 4 to 6 stills and a 3 to 4 s proof, and get a KEEP from a fresh component critic. A grey slab mid-morph, a zoom "pump" and a card-to-pill morph that read as a dialog box were all visible in a 30-frame test and were only found in full renders (`notes/craft.md` 15).

## Step 9. Build shot by shot on the measured grammar

Order: the environment layer, then the one persistent element that survives every transition, then the snap moment, then the typing and counter engines, then the shots in story order. For each shot render its first, middle and last frame plus the last frame of the shot before it, and describe each in one sentence.

The motion law, already in `engines/html/core.js` (numbers in `notes/craft.md`, sections 3 to 11):

| Move | Helper | The numbers |
|---|---|---|
| Every entrance, slide, settle | `SS(n)`, `ss(F, f0)` | snap-settle p(n) = 1 - 0.61 × 0.78^(n-1): 39 % on frame 1, within 1 px after about 14 frames (MEASURED) |
| A shot's first frame | `SS(n30(F, f0 - 1))` | already 25 to 40 % into its move; never an empty frame 0 |
| Exit into a cut | `EX(n, N)` | about 1.5× faster each frame over the last 6 to 10 frames; cut on the fastest frame (MEASURED) |
| A camera move between holds | `whip(N, na, g, dec)` | `.peak` is the fastest frame: cut or swap content there |
| Any table of 3 or more keys | `sk(F, keys)` | monotone cubic spline: no overshoot, no stop at every key |
| Holds | `camera(...)`, `push(...)` | never parked: at least 0.25 % scale per frame or 1 to 3 px per frame of drift |
| Headline | `headline(F, f0, words)` | words at their final positions, +0, +3, +7, +10, +13, +17, +20 frames (MEASURED) |
| Word swap | `slotRoll(...)` | old word -1, -4, -8, -16, -32 px over 5 frames; new +44, +20, 0; blur = offset / 14 |
| Typing | `typed(F, f0, text)` | about 1.4 characters per 30 fps frame, a caret, hard cuts, no easing |
| Logo | `spinIn(F, f0)` | -90 degrees, a 26 degree jump on frame 2, scale 1.96 to 1 on the same decay |
| Click | `clickScale` | squash 17 % (4 frames down, 5 up); the click sound on the press frame |

Transitions: no crossfades, ever. Pick one pattern per cut and write it into the storyboard: motion-matched cut, object becomes the next shot, match cut, whip with directional blur, blur-dissolve, at most two one-frame flashes per film, a hard cut on the drop (`notes/craft.md` 10). Background and UI ride separate cameras in every shot (`notes/craft.md` 4.1).

Paste the shot-brief lines in `notes/craft.md` section 21 into every shot brief. Give notes one at a time, as numbers (`notes/directing-claude.md` D7): "the card lands in 30 frames; make it 14, easing out at 14 % of the remaining distance per frame. Change nothing else."

## Step 10. Show short clips early

Claude cannot watch motion, and neither can a critic agent. Show the director 3 to 8 s clips that contain the hardest motion of the section, within about 10 minutes of having something that moves. Never send the quietest 5 seconds.

```bash
MB=1 FRAMES=clip node $SKILL/engines/html/render.mjs full 360 480     # the snap and its lead-in, with motion blur
FRAMES=clip RANGE=360-480 python3 $SKILL/engines/html/encode.py clip-snap
```

What you should see: `clip-snap.mp4`, 4 s, with its own slice of the sound if `audio/mix.wav` exists.

## Step 11. The full render, then verify the MP4 (never the HTML)

```bash
rm -rf frames                                                    # a frames folder from a longer cut once ended up in the film
MB=1 WORKERS=4 node $SKILL/engines/html/render.mjs full          # motion blur: subframes from on-screen speed
python3 $SKILL/engines/html/encode.py launch-with-drop           # name the file by what changed, never v12
python3 $SKILL/tools/motion_scan.py launch-with-drop.mp4 --fps 30 --cuts 88,238,388,478 --hold-ok 478-599
python3 $SKILL/tools/flash_scan.py launch-with-drop.mp4 --cuts 88,238,388,478
python3 $SKILL/tools/dead_scan.py launch-with-drop.mp4 --fps 30 --hold-ok 478-599
python3 $SKILL/engines/html/sheet.py out/sheet-2fps.jpg 10 --mp4 launch-with-drop.mp4 --every 0.5
```

What you should see: encode prints the frame count and ffprobe's count, equal; motion_scan PASS (0 frozen runs, 0 jumps, 0 one-frame kinks); flash_scan 0 outside planned flashes; dead_scan PASS; a 2 fps contact sheet you open and look at. Then check every cut on its frame plus and minus 1 (`render.mjs frames 87,88,89`). If the page defines `window.SPEED(F)` (its fastest on-screen speed per frame), motion blur gets the right sample count per frame; without it, a whip at about 150 px per frame can come out as stacked copies.

## Step 12. Sound

Follow `playbooks/sound-design.md`: music carries the film, at most 8 effects each made for its moment, the drop on the biggest moment, the climax at least 3 dB over everything else, -14 LUFS, true peak at or under -1 dBTP, checked with `check_mix.py` because you cannot hear it. Then re-encode (it muxes `audio/mix.wav` itself, padded or trimmed to the exact length, never with `-shortest`).

In `audio/`, fill the CONFIG block of `mix.py` (`DUR` 20, `FPS` 30, `MUSIC` "src/music.mp3", `MUSIC_DROP` = the kick time find_drop printed, `PICTURE_DROP` 12.9333 for the snap at f388, `KICK_LAG_FRAMES` 2 so the kick lands on beat 26 at 13.0 s, the beat the grid above expects), then run `python3 mix.py && python3 check_mix.py`. Back in the film folder, re-encode. encode.py must print `audio: audio/mix.wav`. If it prints `audio: none`, the mix is in the wrong folder.

## Step 13. Critics, then the director

Run the motion critic and the creative critic as fresh agents (`notes/critics.md`): the MP4, `BRIEF.md`, the director's own words and the references, never your notes on what you fixed. They answer two questions separately: is anything broken, and is it good? Fix the biggest problem first, one feel-change per round, and log each round in `LEDGER.md`. Stop at 8/10 or better with zero gate failures, or go back to the storyboard when three rounds score the same.

## Step 14. Deliver, log, lock

- One file per round, named by what changed (`with-bridge`, `headline-80px`, `drop-on-macro`).
- The report, in this order (`notes/directing-claude.md` H11): any skipped critic or gate first; every question answered, numbered; what's working with frame numbers; the 1 to 3 biggest problems with frame, number and rule; the one next step as a yes or no; NOT CHECKED ("nobody has watched it at full speed with sound").
- Every note goes into `FEEDBACK_LOG.md` word for word; standing notes become one `TASTE.md` rule; an approval is logged and tagged at once (`git tag -a approved-<name>`), and every later round starts from it.

---

## Recipes that were approved

Starting points, each with its tokens in `notes/craft.md` 19.1. Swap in your brand's values; keep the grammar.

| Recipe | Use it when | Where the numbers are |
|---|---|---|
| Desktop to brand (a UI ad) | A product with real screens; 15 to 25 s | `notes/craft.md` Appendix A: every shot, frame and number of a 20 s film |
| One shape that morphs | One element can carry every state (pill, input, card, dot, logo) | `notes/craft.md` 15; every state must be a real, approved still first |
| Keynote white | Oversized UI at extreme close-up, every cut motion-matched | `notes/craft.md` 19.1 and 10.1 |
| Archival brand film with one hero object | A brand film that sells one feeling | `notes/craft.md` 19.1, 14 and 16.3 |
| Landing-page fly-over | You have a landing page | `playbooks/landing-flyover.md` |
| Screenshot brought to life | You have one product screen | `playbooks/screenshot-to-motion.md` |

The paste-ready prompt for this whole playbook: `prompts/launch-film-no-reference.md`.

## Checklists

Before any full render:
- [ ] The one idea is written down, and the three approved stills show it.
- [ ] The storyboard is pictures on the beat grid, passed by a storyboard critic and approved.
- [ ] Hard pieces passed a component critic on a test page.
- [ ] Every changed shot's stills were rendered and described in one sentence each.
- [ ] The old frames folder is deleted. Free disk checked. No other render running.

Before anyone sees it:
- [ ] Frame count, motion_scan, flash_scan, dead_scan and loudness ran on the encoded MP4.
- [ ] Every cut checked on its frame plus and minus 1. A 2 fps contact sheet opened.
- [ ] Banned colours checked on rendered pixels (no purple, indigo or violet unless the brand owns it).
- [ ] The critics ran, or the report says first that they did not.
- [ ] One file, named by what changed, with the scope line and NOT CHECKED.
