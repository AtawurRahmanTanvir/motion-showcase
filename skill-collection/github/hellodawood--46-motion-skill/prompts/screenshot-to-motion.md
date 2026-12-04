# Prompt: screenshot to motion

One screenshot of a product screen becomes a 3 to 8 second clip in one of four templates: count-up, 3D glide, exploded view, build-in. Every number in it, and the failure behind each gotcha, is in `playbooks/screenshot-to-motion.md`.

Status: assembled from the four briefs that ran, the shared prep brief and every critic fix. NOT RUN AS WRITTEN from a blank session.

```text
<inputs>
Ask me for: the screenshot (a PNG taken at 2x if I can; a compressed WebP or JPEG loses edge detail); anything that must never be shown (side panels, customer names, emails, avatars, a stat I don't want seen); which numbers are real and must never change; the one real event worth celebrating that is already on the screen (a sale row, a signup, a total); the size (1920x1080 by default, or 1080x1080 or 1080x1920); and which template: count-up, 3D glide, exploded view or build-in (default 3D glide).
</inputs>

<direction>
Camera-led, close and big: the screen fills the frame, never a small UI in a big dark frame. When the hero number matters it is at least 8% of the frame height. At rest every frame shows the screenshot's real pixels; typeset digits appear only while they move, and the clip cuts to the real pixels on the frame a value lands. One curve for entrances and lifts: p(n) = 1 - 0.61 x 0.78^(n-1), n in 30 fps frames. Exits accelerate about 1.5x per frame. Every transition 400 ms or less, every hold 750 ms or more, nothing in between. Nothing frozen more than 1 s except a final hold under 1 s, with a slow creep. One climax: the real event lands on one frame with zero tween, with one held press frame before it and its sound on that frame. No frame ever shows a value above the real final value. No text line cut by the frame edge; the event row at least 40 px above the bottom; a chart's end dot at least 80 px inside the frame edge; never a crop edge of the screenshot floating in space (extend the page below its edge with real repeated pixels if you need room). Banned: grey skeleton blocks, glows, particles, confetti, card shapes my product doesn't have, counting from zero, fading to black.
</direction>

<structure>
Pick one template:
Count-up (8 s loop): open on the final total at 2.7x; whip out to the chart (fast part about 330 ms) and on the whip's fastest frame jump to the chart's real low; the line draws left to right and every step rolls the total up on an odometer laid out with the real font's widths, columns landing left to right 2 frames apart with a hard stop; pull out to the whole screen; the sale drops in and on its landing frame the total, the receiving row and the chart's last step flip at once; push back in to the total and hold.
3D glide (about 7.5 s): the screen in 3D, focal length 4000 px, tilt 50 degrees, yaw about -1 degree; a constant-speed drift already moving on frame 0 while the total spins up and locks left to right, the chart draws behind a hot end point, and each card lifts 40-72 px as it enters the focus band; then one strike on the curve to a flat end pose (whole screen, 44 px margins), cards touching down 1-4 frames behind; 2 frames dead still; the event row mounts on one frame; hold 0.8 s.
Exploded view (about 4.6 s loop): tilt into 3D, the real layers pop up one by one 0.1 s apart (heights falling toward the camera so nothing slides over what is behind it), contents lift off their cards, then accelerate into a beat where everything lands flat at once. Blend the rest camera and the exploded camera in clip space so every point travels on a straight line. Lift only real cards; content with no card lifts as content only. Yaw under 1 degree so every amount stays level with its label.
Build-in (about 3-4 s): money first from frame 0 (the total's digits roll and stop dead left to right), the sidebar slides in while its rows wipe, each card rises 16-22 px while its contents wipe in (each wipe under 400 ms), the chart line draws on, the camera pushes to the event row in 400 ms, two press frames, the event amount snaps on with zero tween and the camera kicks the last 1.5% in; hold 0.8 s.
</structure>

<build>
PREP (one writer, before any motion):
One writer cuts the screenshot into pieces before any motion. Crop away everything I said never to show. Replace names with a neutral placeholder like "New member", typeset in the screenshot's own font (find it by rendering candidates at device scale 2, downscaling to the screenshot's scale and comparing pixels), clear avatar initials by repainting the disc, and paint hidden lines with the page's background colour. Never change a money value; prove it with a pixel diff of zero inside every value. Grep every output file for the real names. Save base_clean.png and every piece as its own PNG with alpha, un-matted against the page background so it reproduces the screenshot exactly over that colour. Make plates: rows with their amount painted out, cards with their rows removed. Trace any chart line to one point per pixel column with its colour, width and end dot. Fit the font, size and spacing for every number that will move. Write PIECES.md with every box, colour and font. Show me base_clean.png at 2x and a sheet of every piece on a bright pink background, and wait for my OK.

BUILD:
One HTML page per template; every frame a pure function seekFrame(F) with no timers and no randomness. Render with Playwright, WebGL templates on the real GPU. Motion blur from subframes, the count chosen per frame from the fastest on-screen move (about one sample per 0.5-1.5 px of travel), one sample on still frames. The page writes its own cue list for the sound.

SOUND:
Music carries it, with at most a few designed effects, never one per step. The climax is the loudest moment, on its frame. Energy above 300 Hz so phones play it, real stereo, only sounds for things on screen, a decaying tail under the final hold, tails wrapped across the loop point on loops. No constant hiss. Ask me before spending credits on generated audio.

CHECKS:
Run the flash scan and the dead scan on frames decoded from the final MP4. Compare the rest frame with base_clean.png (mean difference about 1.5/255 or less). Check privacy on every frame at 6x contrast. Check the value a viewer reads on every frame never exceeds the real final value. Count the frames. Then show me 8 stills next to the screenshot and tell me what nobody has checked yet (nobody has watched it at full speed or listened to it).
</build>

<gotchas>
The first attempt at every template looked weak for the same reasons: the UI sat small in a big dark frame, the camera
barely moved, there was no hero moment, it counted from zero, the payoff was never held, the loop dipped to black, and
the sale changed nothing. Open close on the number; ride the line with the camera; land the real event on one frame.
A lossy screenshot keeps its soft edges and ringing in every piece; ask for a PNG at 2x. The computed CSS font shorthand
comes back empty when font-variant-numeric is set; copy the longhand properties. At 60 fps a hold that creeps under
about 1 % per second encodes as identical frames; creep 1.5 to 2 % per second. A spinning odometer column moves while
its box stands still: give it its own speed in the motion-blur estimate or its digits strobe. In 3D, a yaw of -5 degrees
put an amount level with the row above; use about -1 degree. Interpolating pitch and scale bends screen paths (points
dipped 20 to 45 px and snapped back); blend two real cameras in clip space. On a light UI, lifted text with a strong
shadow casts a ghost copy of itself; keep content shadows weak. Phone speakers barely play 85 to 163 Hz: put the
sound's energy above 300 Hz. Run the scans on frames decoded from the final MP4, not on the renderer's PNGs.
If the 46 Motion Skill is installed (~/.claude/skills/46-motion-skill), use engines/screenshot (cut.mjs or unmatte.py,
then the ui2d, glide or explode template) and follow its playbooks/screenshot-to-motion.md instead of writing the
engine from scratch.
</gotchas>

<start>
Work in a new folder called screen-film/. Ask me for the inputs. Do the prep and wait for my OK. Write a storyboard of 6 key frames (opening, the first UI event, the busiest moment, the climax's press frame, the climax, the end pose), render them as stills next to the screenshot, and wait for my OK. Then build, render and deliver the MP4, a GIF 960 px wide under 8 MB, and a stills sheet.
</start>
```
