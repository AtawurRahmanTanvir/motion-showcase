# Prompt: remake a reference frame for frame

Paste one of these into Claude Code, in an empty folder, with the reference video in it. The method behind every line is in `playbooks/remake.md` (rule codes R1 to R53). If the 46 Motion Skill is installed, Claude uses its engine (`engines/html/`) and its remake kit (`tools/remake/`); if not, it writes equivalent scripts.

Status: every step below ran on real remakes (a 65 s launch ad, a 20 s 4K desktop ad, a 22 s tool promo, a 12 s sting, a 71 s 3D launch). The prompts as written here have not been run end to end from a blank session: NOT CHECKED.

Two versions:
- **Short**: up to about 30 s, one session builds everything.
- **Full**: longer films, parallel builders, every acceptance number spelled out.

---

## Short version

```text
<inputs>
Ask me for, in one message, with a default for each: the reference video (mp4) and my confirmation that I am allowed
to use it as a reference; my product name and one line on what it does; my logo (SVG or a PNG at least 1000 px wide);
my colours as hex (default: pull them from the logo); my real product screens (screenshots or a link, never a
description); what to swap (for example one app's interface for another's); invented names and photos I have the right
to use for any faces (default personas: Marlow Reeve, Priya Nair); one line for the end card; my music track and its
licence (default: a free licensed library track, link and licence written in audio/SOURCES.md); US or UK spelling.
</inputs>

<direction>
A frame-locked remake. Played side by side with the reference it is clearly synced: same cut frames, positions, sizes,
easing, camera moves, blur on or off, cursor path, typing speed, holds, beat grid, and dark where it is dark. Played
alone, nobody can tell what it was made from: every picture, word, colour, face, logo, font and sound is mine.
Acceptance, as numbers: cuts 0 frames off; key positions within 1% of the frame (19 px across, 11 px down at
1920x1080); typing, cursor and camera on the same frames; per shot, motion-energy lag within 1 frame and correlation
at least 0.80; ours at least as polished as the reference at every storyboard frame, judged at full resolution.
Banned: describing instead of measuring; smoothing measured tracks; reusing any of the reference's words, music,
voice, footage, logos or screens; invented UI or stats; random particles; decorations copied without a reason;
recolouring a signature shot and calling it new; muxing the reference's audio into anything I receive.
</direction>

<structure>
The structure is the reference's own: its shot table, its cut frames, its holds and its beat grid, measured, not
described. Write it into SPEC.md: header (file, resolution, exact fps as a fraction, frame count, how each number was
measured), the film in one paragraph, style tokens (hex with frame and region, type size from cap height), repeated
motion motifs with their numbers, the shot table (id | f0-f1 | content | transition in | transition out | camera |
luminance), per-shot motion, every on-screen line with its character count (slots to replace, never to reuse), the
audio (beat formula, drop, hit table with kinds marked as guesses, voice lines), and a NOT PINNED list.
</structure>

<build>
SKILL = ~/.claude/skills/46-motion-skill (the 46 Motion Skill). If it is not installed, write equivalent scripts.
1. ffprobe the file; keep the frame rate as a fraction. Extract every frame 0-based (ref/full/f0000.jpg) and the audio
   (python3 $SKILL/tools/extract_ref.py ref/src.mp4). Find cuts with tools/remake/cuts.py and confirm each one by eye
   with around.py. Label each candidate: hard cut, in-shot swap, fast entrance, flash frame. List holds and stepping.
2. Measure every moving element per frame into measure/*.json (camera.py, bbox.py, tmatch.py, cursor_tip.py,
   blur_sigma.py), typing as characters per frame, the beat grid and hits with audio_grid.py. Write SPEC.md. Do this
   yourself; do not delegate it.
3. Run validate_tracks.py and fix every single bad reading by hand. Fit each move with its own curve (fit_move.py:
   arrival a and r, exit g) or interpolate through clean samples. Never smooth a whole track.
4. Write BRIEF.md: keep / change / ban, a slot table with character counts for every word, open questions.
5. Build the engine at the reference's resolution and frame numbers: one HTML page, seekFrame(F) a pure function of F,
   shots registered with the reference's ranges, measured tracks in data/tracks.js, at least two cameras per shot
   (background and interface), fractional transforms only, cuts on whole frames. Build shot by shot; after each shot
   look at the compare sheet (render.mjs compare) and stack.py, and log MATCHES / CLOSE / ROUGH with the residual in px.
6. Render. Run gate.py, scan.py, flash_scan.py and brand_scan.py, and count the frames. Make the side-by-side and the
   stacked sync check with my mix (side_by_side.py). Run a fresh critic that judges beauty and sync separately.
</build>

<gotchas>
Below 1080p every measurement is noise: find a better copy or tell me the measurement ceiling before you start.
Number frames from 0; a 1-based folder shifts every cut by one frame with no error message. One bad reading is one
visible glitch: a single wrong logo position made a lockup lurch sideways. Measure fly-in start poses close; a far
start pose makes windows pop in late. Check every cut on its frame plus and minus 1. Add motion blur only where the
reference shows it; a detailed background whipping with no blur strobes, so use a calm one softened about 3 px.
Never mux with -shortest (with AAC it dropped the last 4 frames); make the mix exactly the film's length. Rewrite every
word: "you copied every word" cost a full round. A recolour of the reference's signature shot is still recognisable:
change the shape family and keep the timing. Hand-modelled 3D props look like plastic toys: use photoscanned CC0
models lit by a studio HDRI, and prove 2 shots at full resolution before you rebuild everything.
</gotchas>

<start>
Ask me for the inputs. Do the teardown and the measurements. Show me the shot table and 6 compare frames (the opening,
a typing shot, a camera move, an interface swap, a transition, the end card) and wait for my go. Then send me a 3 to 8
second clip of the hardest motion before the full film. Deliver the film, the side-by-side, the stacked sync check, and
every remaining difference with frame numbers, grouped as forced by the swaps / measured residual / NOT CHECKED.
</start>
```

---

## Full version (long films, parallel builders)

```text
<inputs>
REF = [ref/src.mp4], a copy I am allowed to use. PRODUCT = [one line]. LOGO = [path]. LOOK = [one line of decisions:
background hex, accent hex, type family and weight, materials]. IMAGES = [my real screens | CC0 or public-domain
photos | objects drawn in code]. FACES = invented personas. MUSIC = [licensed track and its licence]. SPELLING = [US/UK].
Ask me for anything missing before Phase 0, with a default for each.
</inputs>

<direction>
A frame-locked remake of REF. Side by side it is visibly frame-locked; alone nobody can tell it came from REF.
KEEP IDENTICAL (measured, never eyeballed): every cut frame, shot length, layout slot, element size and position per
frame, entrance/settle/exit frame, easing, camera move, typing cadence (characters per frame), cursor path and press
frames, transition coverage per frame, luminance per shot, blur on/off per move, REF's holds, beat grid, drop frame,
every sound hit time. Do NOT copy REF's frame stepping (a lower animation rate inside its file): render smooth.
CHANGE EVERYTHING ELSE: every image, object, word, colour, texture, interface, logo, face, font, music, effect and voice.
ACCEPTANCE (report every number):
- cuts 0 frames off REF (gate.py); per shot motion-energy lag within +-1 frame and correlation >= 0.80 (gate.py);
- 10 stacked moments per shot, key edges within 1% of the frame (stack.py --blend);
- scan.py: 0 frozen runs where REF moves, < 5 jerky steps, 0 jumps, no stepping; flash_scan.py: 0 flashes ours only;
- brand_scan.py: no REF brand colours; a fresh critic shown ours alone cannot name REF;
- a fresh critic answers YES to "is ours at least as beautiful as REF at this frame, full resolution" on every
  storyboard frame;
- final frame count = rendered frame count; the mix exactly the film's length, no -shortest.
</direction>

<structure>
PHASE 0, TEARDOWN (lead, personally; no building): exact fps as a fraction; every frame 0-based plus the audio; 2 fps
contact sheets; cuts with cuts.py, each confirmed by eye on around.py sheets and labelled; holds and stepping listed;
SPEC.md (header with how each number was measured; style tokens; motion motifs; shot table; per-shot motion; verbatim
text slots with character counts; audio with the beat formula, drop, loudness per section, hit table with kinds marked
as guesses, voice lines from per-island speech-to-text; NOT PINNED list); measure/*.json for every moving element,
camera, cursor and typed field with units in each file; validate_tracks.py; fit_move.py per move. SWAPS: a slot table
(REF text, chars, ours, chars). A longer line extends its shot by whole beats; everything after shifts by the same
amount; the side-by-side holds REF there with a 2% push.
PHASE 1, ENGINE (lead): one HTML page at REF resolution; seekFrame(F) pure in F; SHOT({id, f0, f1, render(lf, F)}) with
REF's ranges; window.ready after fonts and images; data/tracks.js from measure/ with one conversion step; one palette
object plus one recolour filter over each frame's HTML; one shared definition of cursor, logo and windows; at least two
cameras per shot; fractional transforms only; cuts on whole frames.
PHASE 2, BUILD: contiguous frame ranges, one builder each, each writing only its own shots file and never the core.
PHASE 3, VERIFY: full render, every gate, seam sheets, the two comparison videos, a fresh critic.
</structure>

<build>
SKILL = ~/.claude/skills/46-motion-skill (the 46 Motion Skill): its engines/html/ and tools/remake/ are the toolkit.
Up to about 30 s: build it yourself. Longer: one builder per contiguous range, each with the builder brief (the bar,
the swap list, the spec sections it owns, the reference frames as the truth, the one file it may write, at most about
15 frames per render call, one render at a time, its own output folder). First and last frames of each range match REF
exactly. Hard pieces (a 3D object, a morph, a chat, a logo build) on test pages first, judged by a fresh critic. Per
shot: compare sheets (first, last, keyframes, 2 frames into each transition), a stack.py sheet, and a table row
shot | frames | MATCHES/CLOSE/ROUGH | residual px | drift frames | spec errors found. Nobody writes MATCHES without
viewing REF beside it. One audio agent in parallel: licensed library music conformed to REF's tempo with the drop on
REF's drop frame, recorded effects placed by their own loudest point (whooshes) or onset (hits) on REF's hit frames,
voice lines starting on REF's line starts. After integration: render the last 2 and first 2 frames at every seam and
cut; gate.py, scan.py, flash_scan.py, brand_scan.py, frame count; side_by_side.py side and stacked with our mix.
</build>

<gotchas>
The lead measures and checks every shot; a lead that relayed a builder's "matches" without looking produced a failed
remake. A single session on a 71 s film forgot what it had built and broke earlier scenes: split long films. Read every
frame, not every second frame: a spec timed from every-second-frame sheets had 51 timing errors. Speech-to-text word
times drift up to 0.8 s across long pauses: transcribe each speech island alone. Whoosh files placed by their first
rise read 0.6 s late: place each by its loudest point. A scripted edit of the mix script silently deleted the
de-esser, the ducks and the EQ: after any scripted replace, check every named step still exists. Mux only after the
final mix is written; re-mux with the picture copied if the mix changes. Stop the critic loop when critics contradict
each other: decide the rule yourself or show me both.
</gotchas>

<start>
Phase 0 first, personally. Show me SPEC.md's shot table, the slot table and 6 compare frames, and wait for my go before
any builder starts. Send me a 3 to 8 s clip of the hardest motion before the full film. Deliver remake.mp4,
side-by-side.mp4, sync-check.mp4, SPEC.md, BRIEF.md, measure/, LEDGER.md, DIFFERENCES.md (forced / measured residual /
NOT CHECKED, with frame numbers) and audio/ with licences.
</start>
```

---

## After the remake: turn the measurements into a prompt that needs no reference

A finished remake leaves you a measured grammar: cut frames, curve numbers, start poses, typing rates, a beat grid. Write them into a prompt with blanks for product, logo, colours and lines, plus "show me 4 stills before the full render". Someone can then make a film with the same rhythm and none of the reference's assets. `notes/craft.md` Appendix A is one such film written out shot by shot; `prompts/launch-film-no-reference.md` shows the prompt shape.

```text
Turn this remake into a prompt that needs no reference. Read SPEC.md, BRIEF.md and data/tracks.js. Write
PROMPT_NO_REFERENCE.md in the six blocks <inputs> <direction> <structure> <build> <gotchas> <start>:
- <inputs>: every slot a new user must fill (product, logo, colours, every line with its character budget), each with a
  default made of invented names.
- <direction>: the motion law stated once with its numbers, the palette rules, the banned list.
- <structure>: every shot as a frame range with its measured camera and position numbers, the beat grid as a formula,
  the cut frames.
- <build>: the engine rules and the gates.
- <gotchas>: every failure we hit on this remake, with its fix.
- <start>: ask for the inputs, show 4 stills, wait for my OK.
Use none of the reference's words, names, logos or colours anywhere in the prompt.
```
