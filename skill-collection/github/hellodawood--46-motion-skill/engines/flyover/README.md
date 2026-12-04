# The landing-page fly-over engine (`engines/flyover/`)

Any landing page becomes a 14.5 s 3D flight. This file is the reference for the packaged code. The full method, every rule with its number, the failure log and the paste-ready prompt are in `playbooks/landing-flyover.md`. Setup: `setup.md`.

The approved recipe: a 14.5 s, 1440x1152, 60 fps film. The page lies on a bright studio floor and one continuous camera does the rest. It starts low over the hero and moves toward the footer at an even pace, facing back up the page. Then it climbs until the whole page is one strip below it, drops onto the hero, and the hero settles as a card under a two-line title. Pieces lift and stand up as the camera passes, the product video keeps playing inside its card, and four tiles of the brand's own mark fly off beside the button. **Every element comes from the real page or the brand. Nothing is added for decoration.**

## Files

| File | Role |
|---|---|
| `flyover.config.json` | Everything specific to one page (reference below). The shipped one drives the demo. |
| `demo/landing.html`, `demo/mark.svg`, `demo/make_clip.py`, `demo/clip.webm` | An invented landing page with the things that break captures: a sticky header, a cookie banner, a playing product video, a card with its own JavaScript animation, sections to hide, a footer. `clip.webm` is drawn by `make_clip.py` (no third-party footage). |
| `capture.mjs` | `probe` lists what is on the page with coordinates. The default mode captures: page slices, every piece alone, video frames, card animations, the mark. |
| `stitch.py` | Viewport chunks into 2048-page-px slices, small full-page previews, and every piece on magenta (`cap/chk_layers.jpg`). |
| `cam.js` | The camera as a pure function of t (works in the browser and in node). |
| `lifts.js` | Piece lifts, the logo tiles, the cue sheet. Shared by the picture and the sound. |
| `film.html` | The WebGL2 film: page and pieces as quads, per-pixel DOF, shadows, fog, 16 subframes, the DOM title. Copy it into the film folder to tune one page; the film folder's copy wins. |
| `render.mjs` | Renders stills or the film on the real GPU, with workers. Prints the renderer and warns on software. |
| `cam_check.mjs` | Exact camera checks from the maths: glide dips, zoom-ins, the t=0 framing, the end-card fit. |
| `cues.mjs` | `audio/cues.json` from the same functions as the picture. |
| `audio/mix.py` | The music-led mix: the drop on the landing, ducks, at most 8 effects, one shared room, -14 LUFS, plus the cue plot. |
| `audio/eleven.py`, `audio/plan.example.json`, `audio/sfx_prompts.example.json` | Optional paid generation of music and effects (dry run by default). |

## The workflow (each step and its check)

```bash
mkdir landing-film && cp $SKILL/engines/flyover/flyover.config.json landing-film/ && cd landing-film
# edit flyover.config.json: url, brand, title, mark, tiles, hideSections
node $SKILL/engines/flyover/capture.mjs probe       # headings, videos, buttons, cards, chips, fixed bars + cap/probe.png
# write the pieces you want to lift into the config (select or pick), then:
node $SKILL/engines/flyover/capture.mjs              # cap/ + stitch: LOOK at cap/full_small.png and cap/chk_layers.jpg
node $SKILL/engines/flyover/cam_check.mjs            # glide, zoom, t=0 framing, end card: must PASS
node $SKILL/engines/flyover/render.mjs 0,96,150,300,390,558,660     # 7 stills: 0, 1.6, 2.5, 5, 6.5, 9.3, 11 s
STEP=2 WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 500        # quick 30 fps preview of the flight
python3 $SKILL/tools/flow_check.py frames --step 2                  # image cross-check of the glide
WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 869              # the film
node $SKILL/engines/flyover/cues.mjs                                # audio/cues.json
python3 $SKILL/engines/flyover/audio/mix.py                         # music from audio/music.mp3, effects from audio/sfx/<cue>.mp3 -> audio/mix.wav + out/cue_plot.png
CRF=14 PRESET=medium python3 $SKILL/engines/html/encode.py landing-flyover   # MP4 at 60 fps (from frames/_meta.json)
python3 $SKILL/tools/motion_scan.py landing-flyover.mp4 --fps 60 --hold-ok 600-869   # the end card is a planned 4.5 s hold (f600-f869)
```
Show the human the capture sheets, then the seven stills, and wait for an OK each time before going on. Render the picture first, then the sound, then put them together.

TESTED on the demo page with this build: probe; capture in 107 s (19 pieces, 120 video frames, 150 frames of a card animation); cam_check PASS; 10 stills in 4.7 s; **the full 870-frame film in 79 s with 4 workers** (MEASURED on an Apple M5 laptop through Metal); cues; the mix with placeholder sounds; encode (870 frames counted); the gates (results in `setup.md`, "What was tested").

## `flyover.config.json` reference

| Field | Meaning |
|---|---|
| `url` | `https://...` or a local HTML file. Capture only pages you have the right to show. |
| `brand` | The name on the end-card badge. |
| `mark` | The brand's OFFICIAL mark: `{"svg": "path"}` or `{"png": "path"}` in your film folder, or `{"fromPage": "header img"}` to capture it off the page. Never redraw a logo. |
| `title` | `line1` (a statement), `line2` (a short italic tail), `accentWords`, `accent`, `font1` / `font2` (CSS font strings), `fontsCss` (a Google Fonts stylesheet URL: the font is fetched at render time, not shipped). Default look: Geist 500 at 74 px, Instrument Serif italic at 82 px in grey #8b8b92. |
| `tiles` | 4 tiles: `{bg, fg, sheen, tint}` in the brand's own colours. `fg` tints the mark; `"tint": false` keeps its colours. |
| `floor` | Studio floor `[centre, corners]`. Default #F9FBFB / #F2F3F6. |
| `kill` | Selectors removed before capture (cookie banners, chat bubbles). A text heuristic catches common ones too. |
| `hideSections` | Heading text that starts each section to hide (pricing, FAQ, newsletter: anything that does not show the product). |
| `pieces` | `{name, kind, select}` or `{name, kind, pick: [x, y, maxW, maxH]}` (the largest visible element under that page point), plus optional overrides `z0, z1, th, win, time, edge, dx` and `bg` / `radius` for see-through cards (they get the colour the viewer sees behind them). |
| `videos` | `{piece, select, seconds, start}`: stepped 30 frames per second of video and played inside the piece, or on the page itself when `piece` is omitted. |
| `sequences` | `{piece, frames}`: the piece's own JavaScript animation, recorded frame by frame on the paused clock. |
| `camera` | `y0` (look point at t=0, default 420), `yfoot`, `heroH`, `landW`, `endFocus` (page px the focus moves toward the lens on the end card, 9.8-10.2 s; default 150 keeps the card, its logo, lifted pieces and tiles sharp; 0 = the first film). |
| `audio` | `music` (file), `drop` (the drop's time in the file), `sfx` (`{kind: file}`), `levels` (`{kind: dB}`). |
| `tileEnd` | Override the end positions of the tiles. |

## Piece kinds (`lifts.js`)

Lifts are driven by the camera's **look point passing the piece**, not by the clock. `win: [a, b]` starts the lift when the look point is `a` page px above the piece and finishes it at `b` (negative = below).

| Kind | Lift | Stand-up | When |
|---|---|---|---|
| `hero-card` | floats at 18 px | 0 | always (its video plays) |
| `button` | 2 to 34 px | 0 | 0.1-1.35 s, as the tiles pop off it |
| `hero-chip` | 2 to 68 px | 30 deg | 0.1-1.35 s |
| `fly-left` / `fly-right` | 2 to 198 px, sliding 560 px out sideways | 54 deg | look point 550 above to 850 below; passes the frame edge ~2.4 s on a 9,160 px page; hidden once gone |
| `card` (a section's main card, photo or video) | 4 to 116 px | 46 deg | 1250 to 350 above |
| `chip` | 2 to 62 px | 30 deg | 1100 to 300 |
| `tag` | 2 to 32 px | 24 deg | 1100 to 300 |
| `grid` (cards lift in pairs) | 6 to 40 px | 20 deg | 1150 to 350 |
| `testimonial` | 22 to 112 px, shows a 34 px white edge | 30 deg | 1150 to 300 |
| `flat` / `float` | 22 / 24 px | 0 | always |

These are the first approved film's numbers. On a second page a critic pass forced smaller ones, and those numbers are the lessons:
- Keep most lifts small (20-40 px). On that page the button went from 34 to 16 px (it landed on the row below), the hero chips from 68 px / 30 deg to 18 px / 8 deg (they cut through the subheadline), and three cards from 56 px / 24 deg to 28 px / 12 deg (near the lens they blurred into blobs).
- A testimonial that stands up hides whatever sits behind it: 60 px / 24 deg went down to 14 px / 6 deg because it covered a stat caption.
- The demo config shows an override: `"z1": 60, "th": 30` on its dark card, which still read as a huge blur near the lens at 116 px (TESTED, stills).
- Lock the page before timing anything: a section that changes height shifts every lift after it.

## The camera (`cam.js`), keep it exactly

| Time (s) | What happens |
|---|---|
| 0-0.6 | the glide eases in from rest |
| 0.6-1.25 | half speed |
| 1.25-1.6 | doubles to cruise as the hero falls behind |
| 1.6-7.3 | ONE steady cruise. Cruise speed is solved so the look point reaches `footer top - 480` at 8.0 s (MEASURED: ~1,090 page px/s on a 9,160 px page; 540 on the 4,825 px demo page) |
| 7.3-8.3 | eases to 0.12 of cruise |
| 7.75-9.25 | the rise: zoom out in log scale on a trapezoid speed; tilt flattens 8.15-8.95; the page's bottom edge settles 42 px above the frame bottom (handed over 8.0-8.5) |
| 9.25-9.47 | overhead: the whole page as one strip, creeping 3.5 % closer |
| 9.47-9.97 | the dive: a log-scale zoom eased in and out (quadratic), top edge pinned, dropping to y 283; the mask morphs from the page to the hero, corners 24 to 38 px on screen |
| 9.97-14.5 | the end card, creeping 2 % closer; tiles drift a few px |

Glide speed comes from **one speed curve, summed over time into a position**. Position keys (one every half second, say) make the glide stop and surge. Focal length 1880 px, 56 degrees off straight down, distance easing out from 1360 to 1700 px and never back in. No turning, no sideways swing. `Y0` default 420. On one page the wordmark was cut at 420 and the radar graphic still sat blurred near the lens at 750, so it needed 950 before the wordmark and button were whole at t=0. `cam_check.mjs` checks the t=0 framing. The hero lands `LANDW` wide (default 1018), capped at `829 * 1440 / HERO_H` so it fits under the title with ~40 px to spare. cam_check confirms the fit at the landing and at 14.5 s.

## The look (`film.html`)

- **Linear-light compositing:** textures converted from sRGB, composited, converted back once at the end with +-0.5/255 dither, so the soft floor gradient never bands.
- **Depth of field, computed for each pixel:** with the focus at distance F and the pixel at depth d, the blur radius is 75 (F - d) / d in front of the focus and 6 (d - F) / d behind it, never more than 120 px. The shader averages 40 samples laid out on a golden-angle spiral, reading each from the mipmap level that suits its radius, plus a near-field spread so a blurred foreground spills over a sharp background. Razor thin in front, almost none behind: whatever is near the lens melts. Focus = the distance to the look point.
- **Fog:** 45 % toward the floor colour from 1.7x to 5x the focus distance.
- **Shadows:** each lifted piece casts its own picture in flat #1a2133, offset (0.10 z, 4 + 0.36 z), blurred 7 + 0.5 z, 26 % opacity. The page has a soft wide shadow and 24 px corners.
- **Textures:** mipmaps plus 16x anisotropic filtering. Without them, small text on a page tilted 56 degrees shimmers from frame to frame.
- **Pieces stand up** by turning about their own middle line, top edge toward the lens, drawn lowest first with no depth buffer.
- **Motion blur:** 16 subframes across 0.7 of a frame.
- **Removed on purpose:** a constant noise "air bed" under the sound (the director called it a constant 'shhh') and blurred colour orbs drifting near the lens (copied decoration). Banned in the recipe: cuts, crossfades, glide stops or surges, turning or swinging, zooming in and back out, glows, giant blurred blobs or tiles near the lens, any text over the page before the end card, a click on every element that moves.

## Capture gotchas (each one happened)

- **Viewport chunks, not one full-page shot.** Some site builders reflow 100vh sections when Chromium captures beyond the viewport, so a full-page shot came out with stretched sections. The capture scrolls 900 px at a time and `stitch.py` joins the chunks.
- **A fake clock.** The page runs normally while it loads and scrolls, then time is paused, so every JavaScript animation stops at one moment and the chunks match each other. Card animations are recorded by stepping the paused clock 1/30 s at a time. Needs the Playwright clock API (Playwright 1.45 or newer, DOCS). While the clock is paused, the page's own `setTimeout` and `requestAnimationFrame` never fire, so every wait in the capture is on the node side (a video seek waits on its `seeked` event with a 3 s node-side timeout).
- **IntersectionObserver forced "in view".** In-view animations start at load and never reset on scroll; otherwise half the page is captured in its "before" state.
- **Scroll to the bottom in 400 px steps, then back up.** Lazy images load and scroll animations finish. `loading=lazy` images are switched to eager.
- **Close cookie banners and chat bubbles twice.** Some arrive late.
- **Sticky and fixed elements become static/absolute**, so a sticky header appears once, at the top of the page.
- **Pause and seek the page's videos before any screenshot**, or the capture catches a random frame.
- **Videos that do not decode.** The probe lists `readyState` and `videoWidth` per video. A 0 there means the bundled Chromium may not have that codec (often H.264 MP4). Try `CHANNEL=chrome` to use installed Google Chrome (GUESS from Playwright's documentation about proprietary codecs, NOT TESTED here). Embedded players (iframes) cannot be stepped: record the product another way.
- **Hiding sections by heading text** prefers real headings outside the header, nav and footer. *Failure, TESTED:* a nav link called "Pricing" matched first; a size guard skipped the 73 px "section" instead of hiding the header.
- **Pieces get 28 px of padding** for their shadow and blur. See-through cards get the colour the viewer sees behind them (`bg`), or they float as text over the floor.
- **Transparency shows what is underneath.** A phone or card fading out reveals the layers below it. Fade it toward the haze colour first and make it transparent only in its last frames.
- **Logo tiles near the lens become giant blurred blobs.** Only the opening tiles beside the button may pass soft at the top corners, and only before 2.6 s. The end tiles sit outside the header: on one page they covered its own logo and its main button.

## Sound (`audio/mix.py`): the music-led recipe

- Music carries the film; at most **8 effects** in the whole film, never one per element: lift (0.15), swoosh (~2.4, panned left then right), testimonial settle, rise air (8.66), the overhead signature sound (9.30: a shutter if the product captures, a soft click if not), dive (9.84), landing (9.97), one chime under the title (10.12).
- **The landing sits on the music's downbeat and is the loudest moment.** Measure the drop kick to 10 ms with `tools/sound/find_drop.py` and pass it as `--drop` (the drop's time in the music file). Without it the script guesses the first low-end jump within 80 % of the biggest one between 7 and 12.5 s, in 50 ms steps, and tells you to check it. MEASURED: in 50 ms steps one kick read 9.95 s that really starts at 10.02 s, 4 frames late at 60 fps. *Failure, TESTED:* plain "biggest jump" picked a later bar of the groove. Trim or shift a track; never time-stretch it more than 3 %.
- If the track's drop comes early, the aligned copy starts late. The script then lays an earlier copy of the track under the opening and crossfades it (equal power, 1 s), so the film never opens on silence (TESTED with a placeholder track).
- Ducks: -8 dB for the overhead breath, -4 dB under the dive and landing, back to full over 0.6 s. The first 0.5 s fades in (never start on a hit); 1.2 s fade at the end.
- Effects: placed by their loudest point (whooshes, swells) or their first transient (hits: taps, clicks, chimes, impacts), equal-power panned to where the element is on screen, low-passed at 8 kHz, with a 6 ms fade-in so they do not click. One shared soft dark room (1.6 s, low-passed 3.5 kHz). Default levels: dive -10 dB, landing -3 dB on its onset. MEASURED: the earlier defaults (dive -5, landing -6 on its peak) made the dive 2.4 dB louder than the landing and started the impact 149 ms early.
- Master: low cut 35 Hz, a shelf down above 12 kHz, -14 LUFS with a soft tanh limiter, true peak at or under -1 dBTP.
- Every cue time comes from `audio/cues.json`, computed from the same functions as the picture, never by ear.
- `tools/cue_plot.py` runs at the end. You cannot listen, so it plots the loudness against the cues and checks five things (`tools/README.md`). Then tell the human it is ready for THEM to listen.
- Licences: write every file's source and licence in `audio/SOURCES.md`. No audio files ship with this skill.
- `eleven.py` (optional, paid): prints the calls and stops unless you pass `--yes`. **Ask before spending.** The key is read from `ELEVENLABS_API_KEY` (or `ELEVEN_API_KEY`), written only to a temp header file readable by you alone, and deleted after the call; it is never printed. Endpoints as of this build: `/v1/music` with a composition plan and `/v1/sound-generation`. If a call returns 404 or 422, check the current ElevenLabs docs. The plan that worked times the sections so the drop starts at exactly 9.97 s: intro 6.97 s, a 3.0 s build whose last 0.6 s is a near-silent breath with "no kick in the last 0.6 seconds", a 3.03 s drop, a 3 s outro. An earlier plan with the break as its own 0.67 s section was replaced by it. The dry run is TESTED; real calls are NOT TESTED in this build.
