# Glossary: every term in plain English

Every technical word this skill uses, in alphabetical order. If a playbook uses a word you do not know, it is here.

## Motion and editing

| Term | What it means |
|---|---|
| Accelerating exit | The last 6 to 10 frames of a shot speed up, about 1.5 times faster each frame, so the cut hides inside the motion. Also called the whip pair's first half |
| Anchor (of a camera) | The point a camera move keeps in place on screen, so the thing that matters does not drift out of frame |
| Beat (of a film) | One idea on screen, usually 1.4 to 3.5 s. Not the same as a music beat |
| Blur-dissolve | A hard cut hidden inside blur: the outgoing shot blurs up to about 8 px, the cut lands at the blur peak, the incoming shot starts blurred and sharpens. Not a crossfade |
| Camera | In a code film, one transform (scale and move) applied to a whole layer. Moving the layer is moving the camera |
| Contact sheet | One image holding a grid of small frames from a video, to see a whole film at a glance |
| Crossfade | Two pictures shown half and half while one fades into the other. Banned here: it is what makes a film look like a slideshow |
| Cruise | The fly-over's one steady glide speed down the page, held from 1.6 to 7.3 s |
| Cut | The frame where one shot ends and the next begins. A hard cut changes the picture in one frame |
| d | The mean absolute difference between a frame and the one before it, on a small grey copy, on a 0 to 255 scale. How the tools see motion |
| Dead hold | A stretch where nothing moves. Reads as "the film stopped". Allowed once, at the end |
| Depth of field (DOF) | How much of the picture is sharp. Shallow depth of field means only one distance is sharp and things nearer or further melt |
| Drift | A slow constant movement (1 to 3 px per frame) that keeps a hold alive |
| Easing | How a move speeds up and slows down. The biggest single difference between studio motion and AI-made motion |
| Ember reveal | Words arrive blurred and in a hot accent colour, then cool to ink over about 10 frames |
| Exponential arrival | Each frame covers the same share of the distance still left (12 to 19 %), so a move arrives fast and lands soft |
| Frame | One still picture of the video. "f120" is frame 120, counted from 0 |
| fps | Frames per second. 30 fps: one frame lasts 33.3 ms. 60 fps: 16.7 ms. 24 fps: 41.7 ms. 29.97 fps is written 30000/1001 |
| Frame-locked | Every frame of your film lines up with the same-numbered frame of the reference |
| Hold | Frames where nothing changes on purpose, usually to let the viewer read |
| Keyframe | A frame where you set a value; the frames between are filled in by a curve |
| Log scale (for zoom) | Zooming by equal ratios per frame instead of equal steps, so a zoom from close to very far looks even |
| Look point | The page point under the centre of the fly-over's frame. A piece lifts when the look point passes it |
| Match cut | A cut between two shots that share an object in a similar place, so it seems to continue |
| Monotone cubic spline | A smooth curve through several keys that never overshoots between them and never stops at each key. Use it for every motion table |
| Morph | One shape turning into another (a pill into a card) in one continuous move |
| Motion blur | The smear a real camera catches on fast movement. Here it is made by averaging subframes |
| Motion-matched cut | The outgoing shot accelerates one way, the incoming shot starts already moving the same way and slows down. The eye reads one move |
| Odometer | Rolling digits: each digit column rolls like a car's mileage counter and the columns land left to right |
| Parallax | Layers moving at different speeds, which reads as depth and as a real camera |
| Press frame | One frame where everything is ready and nothing has changed yet, right before a zero-tween change. It makes the change read as caused |
| Push (push-in) | A slow scale-up of the camera. Pull-out is the opposite |
| Reference (REF) | The real film you study or remake. "Ours" is your render |
| Shingle | Adjacent beats overlapping by 1 to 2 frames, so no frame is empty between them |
| Shot | One continuous stretch between two cuts |
| Slot roll | A word swapped in place: the old word moves up and out, the new word comes up from below |
| Snap | The one deliberate zero-tween change on a single frame, usually the climax |
| Snap-settle | The measured entrance curve: p(n) = 1 - 0.61 x 0.78^(n-1) with n in 30 fps frames. 39 % of the move on frame 1, then 22 % of the rest each frame |
| Spring | Motion that settles the way a physical object does, written as a formula of time. Allowed for small pops and morphs, not for product UI |
| Stagger | Siblings arriving one after another, 2 to 4 frames apart, instead of on the same frame |
| Stepping | A lower animation rate hidden inside a video file (every third frame repeats in a 30 fps file = a 20 fps animation). Never copy it |
| Still | One frame saved as a picture |
| Storyboard | The plan of the film as rendered key frames on the beat grid. Never prose |
| Subframes | Several renders inside one frame's time, averaged: real motion blur |
| Shutter | The share of a frame's time the subframes cover. 0.5 is half a frame (180 degrees); 0.25 is a quarter (90 degrees), sharper for thin type |
| Track | A list of measured numbers, one per frame (for example a card's left edge on every frame) |
| Tween | The in-between frames of a move. "Zero tween" means the change happens on one frame |
| U-shaped speed | A camera move that enters fast, slows in the middle for reading, and leaves fast |
| Whip | A very fast camera move that smears into a cut. A whip pair is the accelerating exit plus the next shot entering mid-move |

## Design

| Term | What it means |
|---|---|
| Accent | The one colour that marks one meaning (the hero object, the primary action). Not decoration |
| Cap height | The height of a capital letter. Font size is about cap height / 0.72 for Inter-like fonts |
| Composition | Where things sit in the frame and how much of it they fill |
| Focal point | The one place the eye lands first |
| Hierarchy | The order in which things are seen: one thing first, the rest after it |
| Hex | A colour written as six characters, like #D3602C |
| Leading | The space between lines of text |
| Margin | The empty space between content and the frame edge. 120 px on a 1920 x 1080 frame is a safe default |
| Sheen | How strong the soft light gradient on a logo tile is. 0 is flat |
| Tabular numerals | Digits that are all the same width, so a changing number does not jitter |
| Tracking (letter spacing) | The gap between letters. Tighten it slightly on big type |
| Vignette | Corners slightly darker than the centre |
| Grain | Fine noise like film stock. Generate it fresh every frame or it reads as a static overlay |
| Halation | A soft glow bleeding around bright edges, as on film |
| Chromatic fringe | A thin red and blue split along edges |

## Code and rendering

| Term | What it means |
|---|---|
| Anisotropic filtering | Keeps a picture sharp when seen at a steep angle, like a page tilted away from you |
| BT.709 | The standard colour space for HD video. Encode and tag with it or colours shift slightly in players |
| Chromium | The open-source browser Chrome is built on. Playwright drives it |
| Clip space | The coordinates a graphics chip uses right before it divides by depth to make perspective. Blending two cameras there keeps every point on a straight path |
| CRF | The quality setting of the H.264 encoder. Lower is better and bigger; 14 to 18 is high quality |
| Determinism | The same frame number always draws the same picture, whether rendered alone or in sequence |
| Device scale (DSF) | Pixels per layout pixel. 2 renders a 1920 x 1080 stage at 3840 x 2160 |
| ffmpeg | The free command-line tool that turns pictures and sound into a video file |
| ffprobe | ffmpeg's companion that reads a file's frame rate, size and frame count |
| GPU | The graphics chip. WebGL films render on it; without it they are slow or black |
| H.264 | The video format almost every device plays |
| HDRI | A 360-degree photo of a real lighting setup, used to light 3D objects realistically |
| Headless | A browser running with no window |
| IIFE | Short for immediately invoked function expression: `(() => { ... })();`, a wrapper that keeps one shot file's names from clashing with another's |
| Mipmap | Smaller copies of a picture made in advance, so far-away parts use a small copy and do not shimmer |
| Mux | Put the audio and the video into one file |
| Playwright | A library that drives a browser from code: open a page, wait, take screenshots |
| Pure function | Code whose output depends only on its input. Here: a frame depends only on its frame number |
| Render | Draw the frames |
| Encode | Pack the frames and the sound into an MP4 |
| Sandbox | The safety fence Claude Code runs commands in. Chromium cannot start inside it on macOS, so render commands run outside it with your approval |
| seekFrame(F) | The function every film page has: draw frame F |
| Selector (CSS) | The address of one element on a web page: `#cta` is the element whose id is cta, `.card` is every element with the class card. The fly-over config uses it to pick pieces |
| Stripped ffmpeg | A cut-down ffmpeg bundled inside another app, missing some filters. The scripts here work with it |
| SwiftShader | Chrome's software stand-in for a graphics chip. Slow, but WebGL works anywhere |
| Un-matting | Recovering a cut-out's colour and transparency from pixels that were blended over a known background colour |
| WebGL2 | The browser's way of drawing 3D on the graphics chip |
| Workers | Several render processes in parallel, each with its own browser |

## Sound

| Term | What it means |
|---|---|
| AAC | The standard sound format inside MP4 files |
| Anchor (of an effect) | The point of a sound you line up with the picture: its onset (hits) or its loudest point (whooshes) |
| Attack, onset, transient | The first sharp start of a sound, like the "t" of a click |
| Beat phase | The time of beat 0. Beat k falls at phase + k × 60 / BPM seconds |
| Beat, bar, downbeat | A beat is one pulse of the music. A bar is 4 beats. The downbeat is the first beat of a bar |
| Beat grid | The list of times where beats land: beat k at t0 + k x 60 / BPM seconds |
| BPM | Beats per minute: how fast the music pulses |
| Composition plan | A music generator's list of sections, each with its own styles and exact length |
| Cue, cue sheet | One sound at one moment; the list of all of them with their times |
| dB, dBFS | Decibels, the unit for "how loud". dBFS is decibels below the loudest a digital file can go (0 dBFS) |
| Drop | The moment the full track kicks in, louder and heavier, usually after a short build |
| Ducking | Turning one layer down while another plays, for example the music under a voice |
| Equal-power pan | A pan method that keeps a sound equally loud wherever you place it between left and right |
| High-pass, low cut | A filter that removes everything below a frequency |
| Low-pass | A filter that removes everything above a frequency |
| Kick | The bass drum. The drop usually starts on one |
| Limiter | A fast automatic volume control that stops peaks going over a ceiling. It should act on under 1 % of samples |
| LUFS | Loudness as a person hears it. Platforms turn every video to about -14 LUFS |
| Pan | Where a sound sits between left (-1) and right (+1) |
| Reverb, room, send | Reverb is the echo of a room. A send is how much of a sound goes into it |
| Stem | One layer of the mix saved on its own: music only, effects only, voice only |
| Time-stretch | Making music faster or slower without changing its pitch |
| True peak (dBTP) | The highest point of the waveform including peaks between samples. Keep it at or under -1 dBTP |

## Working with Claude Code

| Term | What it means |
|---|---|
| Agent (subagent) | A separate Claude worker with its own task and its own memory |
| Builder | The Claude Code session that writes the code and renders |
| Critic | A separate agent that only reviews, never edits, and starts from "reject" |
| Director | You: the person who decides, picks references and gives notes. Your word beats any rule here |
| Ledger | `LEDGER.md`: one row per critic round, so you can see whether you are improving or going round in circles |
| Taste file | `TASTE.md`: your standing rules, under 60 lines, each a trigger and an action with a number |
| Feedback log | `FEEDBACK_LOG.md`: every note word for word, what it meant, what changed |
| MEASURED | A number read off real pixels, audio or files with code |
| RULE OF THUMB | A default that held up across builds, or a ruling the director gave after watching a render. Not a law |
| TESTED | Run in the session that wrote the line, with the tool named |
| NOT CHECKED | Nobody has verified it |
| GUESS | An estimate; the line says what would prove it |
