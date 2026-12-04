# Prompt: a launch film with no reference to copy

Paste this into Claude Code in an empty folder. It makes a 12 to 30 s launch film for your product with the measured motion grammar of this skill, and it stops for your OK on the look (3 stills) and on the storyboard before any full render. The method behind every line is in `playbooks/launch-film.md`; every number is labelled in `notes/craft.md`.

Status: each part ran on real builds (the grammar was measured from 18 reference films; the engine and gates were tested when this skill was packaged). This prompt as one piece has not been run end to end from a blank session: NOT CHECKED.

The brackets hold defaults with an invented product ("Northwind", a calendar that protects focus time). Replace them or let Claude ask.

```text
<inputs>
Ask me for everything in one message, with a default for each, and write the answers into BRIEF.md and TASTE.md:
my product name and one plain line on what it does [Northwind: a calendar that protects focus time]; my logo as a file
(SVG or a PNG at least 1000 px wide); brand colours as hex [page #F4F3EF, ink #16181D, accent #5A82B4] or pull them
from the logo; the brand font [Inter 400/600]; my real product screens (screenshots, a link or the HTML, never a
description); size and length [16:9, 1920x1080, 20 s]; the one line for the end card [Your week, sorted.]; music
[a free licensed library track at about 120 BPM, link and licence in audio/SOURCES.md]; US or UK spelling; a never-list
of colours, effects or styles; and 2 to 4 videos I like with exactly what I like in each.
</inputs>

<direction>
First write the film's one idea in one sentence, a concept and not a feature list, then in three sentences: the
product, the story in one line, the emotional trick. If you cannot, stop and ask me.
Look: every element on screen comes from my real product, my brand, or a reason you state. Rebuild my real screens in
HTML from the screenshots (positions and sizes measured from pixels, colours sampled as hex, the real copy). Never invent
UI, numbers, logos or quotes. One focal point per frame; the subject fills 60 to 85 % of the usable frame in feature
beats; at least 40 % of shots crop the subject with a frame edge or scale it above 150 %; 12 to 15 kinds of picture per
30 s; at most 7 words on screen; one font family, two weights; the accent on one meaning only.
Motion law: every entrance uses the snap-settle curve p(n) = 1 - 0.61 x 0.78^(n-1), n in 30 fps frames (39 % of the
move on frame 1, then 22 % of the rest per frame). Every shot enters already 25 to 40 % into its move and leaves on an
accelerating exit (about 1.5x faster each frame), cut on the fastest frame; the next shot continues the direction.
Background and UI ride separate cameras. Nothing holds still longer than 1 s except the end card: drift 1 to 3 px per
frame or push at least 0.25 % scale per frame. Groups enter 2 to 4 frames apart in reading order. Blur follows speed
(about 0.4 px per px moved per frame) and is gone at rest. Every motion table of 3 or more keys goes through a monotone
cubic spline. Typing at about 1.4 characters per frame with a caret. Cuts land 0 to 2 frames before a beat; the drop
lands on the biggest moment.
Banned: crossfades, ease-in-out on arrivals, linear UI moves, bouncy springs on product UI, frozen frames except the end
hold, a centred card on a flat mat in every shot, invented UI or stats, stock footage, decorative particles, glows and
blobs, purple, indigo and violet (unless my brand owns them), rainbow gradients, glitches anywhere but on a real cut,
synthesised music or effects, a click on every moving element, a constant noise bed under the sound.
</direction>

<structure>
Lay out the beat grid before any shot code: beat k at phase + k x 60 / BPM s; at 120 BPM and 30 fps one beat is 15
frames. Then the storyboard as rendered key frames on the grid, one row per shot: shot | frames | beat | what you see |
motion in | transition out | sound | reference frame or named move.
Default 20 s at 30 fps (f0-f599), 120 BPM, cuts 2 frames before beats:
S1 f0-f87 hook: the product already moving on frame 0, oversized and cropped; the problem in one line; accelerating exit.
S2 f88-f237 the product: my real UI doing its one job; a cursor with one meaningful click; a whip pair out.
S3 f238-f387 proof: the result, live (a counter ticking every frame, a row that lands, a chart that draws); a
motion-matched cut out.
S4 f388-f477 the snap: one press frame (committed, nothing changed yet), then every affected value flips on one frame;
the music's drop on that frame; a push in.
S5 f478-f599 end card: the logo and the end line, the only hold, with a 2 to 5 % push across it.
A 12 s film: problem, product, proof, end card. A brand film: one feeling, the brand only at the end, no feature tour.
</structure>

<build>
SKILL = ~/.claude/skills/46-motion-skill (the 46 Motion Skill). If it is installed, use its engines/html (copy
index.html into this folder; core.js has SS, EX, whip, sk, headline, slotRoll, typed, spinIn, clickScale, camera, push)
and its tools; otherwise write the same engine: one HTML page, every frame a pure function seekFrame(F), no timers, no
Date, no Math.random (a seeded hash), no CSS transitions, nothing carried between frames, window.ready only after fonts
and images load, moving positions in transform: translate() with fractional pixels, hard cuts on whole frames.
1. Rebuild my screens and render 3 key frames at full resolution (the opening, the climax, the end card), each next to
   its reference frame. Ask: is ours at least as expensive, frame against frame? Wait for my OK.
2. Music first (find_drop.py to 10 ms), then the beat grid (beatmap.py), then the storyboard stills. A fresh storyboard
   critic until it says GO, then my OK.
3. Hard pieces (a morph, a counter, a typing field, a logo build) on their own test page first: 4 to 6 stills and a 3 to
   4 s proof.
4. Build shot by shot: each shot's first, middle and last frame plus the previous shot's last frame, one sentence each.
   Send me a 3 to 8 s clip of the hardest motion as soon as it moves.
5. Full render with motion blur sized from on-screen speed (MB=1 render.mjs full), encode (encode.py), then on the MP4:
   motion_scan.py, flash_scan.py, dead_scan.py, every cut checked on its frame plus and minus 1, a 2 fps contact sheet
   opened, the frame count equal to the rendered count.
6. Sound per the skill's playbooks/sound-design.md: music carries it, at most 8 effects, the climax at least 3 dB over
   everything else, -14 LUFS, true peak -1 dBTP, check_mix.py, mux with the picture copied, never -shortest.
7. A motion critic and a creative critic, fresh agents with default stance reject, on the stills and the MP4 against
   BRIEF.md and the references. Fix the biggest problem first, one feel-change per round.
</build>

<gotchas>
Ugly frames cannot be saved by motion: six versions of one film polished timing over invented UI and were rejected as
"slop, every single frame". A background must belong to the story; an unrelated cinematic photo read as a slideshow.
Measure text only after the fonts load, or words collide. No SVG <text> under a scaling camera (Chrome caches its
layout). Switch off box-shadow and text-shadow before a camera scale above about 4x, and draw big soft glows as
radial-gradient divs. Break headline lines by hand: a swapped word re-wrapped a line for one frame. An exit that leaves
the frame before the cut leaves an empty frame. A cut inside a subframe window averages two shots into a grey frame. At
about 150 px per frame, 16 subframes put copies 9 px apart ("SSSSaaaa"); the subframe count comes from the fastest
on-screen speed, up to 64. A 30 fps clip inside a 60 fps film shows every other frame identical. A busy background
strobes on whips: use a calm one, softened about 3 px. A counter must never read the previous frame's value: draw text
from the target frame, not a subframe. Any number at the snap is fully drawn on the snap frame. Never mux with -shortest.
You cannot watch motion and neither can a critic: say "nobody has watched it at full speed with sound" until I have.
</gotchas>

<start>
Ask me for the inputs. Write the one idea and show it to me. Then show me the 3 key-frame stills next to their
reference frames and wait for my OK before you storyboard. Show me the storyboard stills on the beat grid and wait for
my OK before any full render. Report after every render: what is working (with frames), the 1 to 3 biggest problems
(frame, number, rule), the one next step as a yes or no, and what nobody has checked yet.
</start>
```

---

## A measured recipe you can drop into `<structure>`

For a desktop-to-brand UI ad (15 shots, 20 s, 29.97 fps), `notes/craft.md` Appendix A has every shot as a frame range with its measured camera, positions, typing rate, logo spin and hard cut frames, rebuilt from a 4K reference. Paste its table into `<structure>` in place of the default, keep the copy in brackets as your own lines, and keep the gotchas at the end of that appendix (a busy wallpaper strobes on whips; the window fly-in start pose must be close; a longer product name widens the lockup; the first letter of the closing line must flash too).
