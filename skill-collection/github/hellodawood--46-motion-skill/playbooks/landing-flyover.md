# Playbook: landing-page fly-over

You give it a landing page. You get a 14.5 s 3D film of that page: one camera travels down the page at an even pace while real pieces lift off it, climbs until the whole page is in view, then drops onto the hero, which becomes a card under a two-line title. Music and a few designed sounds go with it. 1440 × 1152, 60 fps, about 11 MB.

Who it is for: a founder or a designer who has a landing page and wants a launch clip that looks like a studio made it. It uses only what is on the page. Nothing is added for decoration.

Use your own page, or one you have permission to use. The capture saves screenshots of everything on it, including the people in its videos. If you make one of someone else's page as a demo, say so when you post it, and never post it as if they made it.

This file has three parts:
1. **Start here**: the packaged engine, step by step, with what you should see after each step. Follow it on your first film.
2. **Part A**: every rule behind the engine, with its number, why it works and the failure that taught it (A1 to A18). Read the part for the step you are on, and the failure log (A18) before you show anyone a frame.
3. **The prompt** (A19, also in `prompts/flyover-v3.md`): paste it into Claude Code to have the whole film made with stops for your OK.

---

## Start here: the fast path with the packaged engine

Before the first film, do `setup.md` once (Node, Python, Playwright with Chromium, ffmpeg, and `export SKILL=~/.claude/skills/46-motion-skill`). Every command below runs from your film folder. Commands that start Chromium (capture, render) must run outside Claude Code's sandbox: approve that when it asks.

**Step 1. Make the film folder and the config (5 minutes).**

```bash
mkdir -p ~/films/landing-film && cd ~/films/landing-film
cp $SKILL/engines/flyover/flyover.config.json .
```

Edit `flyover.config.json`: `url` (your page), `brand`, `title` (`line1` a statement, `line2` a few words in italics that do NOT repeat your hero headline), `mark` (your official logo: `{"svg": "mark.svg"}` in this folder, or `{"fromPage": "header img"}`), `tiles` (four tiles in your brand's own colours), `hideSections` (heading text of sections that do not show the product: pricing, FAQ, newsletter). The field reference is in `engines/flyover/README.md`.

To try the engine first on the invented demo page that ships with it: `cp -R $SKILL/engines/flyover/demo .` and leave the shipped config as it is (it points at `demo/landing.html` and `demo/mark.svg`).

**Step 2. Probe the page.**

```bash
node $SKILL/engines/flyover/capture.mjs probe
```

What you should see: `cap/probe.png` (the page) and a printed list of headings, videos, buttons, cards, chips and fixed bars with their page coordinates. A video with `readyState 0` or width 0 means the bundled Chromium cannot decode it: try `CHANNEL=chrome`. An iframe in the list is an embedded player the capture cannot step (rule C17).

Pick the 15 to 25 pieces a viewer would recognise (the hero button, its chips, each section's main card or video, tags, a grid, one testimonial) and write each into `pieces` in the config, for example `{"name": "heroBtn", "kind": "button", "select": "#cta"}`.

- `kind` decides how the piece lifts: `hero-card`, `button`, `hero-chip`, `fly-left`, `fly-right`, `card`, `chip`, `tag`, `grid`, `testimonial` or `flat` (the table is in `engines/flyover/README.md`, "Piece kinds").
- Copy `select` from the probe when the probe line starts with `#`. That is a CSS selector: the address of one element on the page.
- When it does not (real sites rarely give boxes an id, so the probe prints a bare `div` or `span.x`), use the page point instead. From the probe's box `x,y,w,h`, write `"pick": [x + w/2, y + h/2, w + 10, h + 10]`. Example: the probe line `div box 186,4332,340,360` becomes `{"name": "plan1", "kind": "card", "pick": [356, 4512, 350, 370]}` (rule C5).
- If the probe lists a product video, add it to `videos`: `{"piece": "<your hero-card name>", "select": "#<the video's id>", "seconds": 4, "start": 0}`.

**Step 3. Capture.**

```bash
node $SKILL/engines/flyover/capture.mjs
```

What you should see: `cap/full_small.png` (the whole page, small) and `cap/chk_layers.jpg` (every lifted piece on bright magenta, labelled). Look at both. Every piece whole, no cookie banner, no half-loaded image, the header once at the top. If you listed a video: `cap/vid/<piece>/f0000.png` and `f0060.png` look different; if they are identical, the video did not play. **Stop point 1: show both to the person you are making it for and wait for an OK.** Nothing gets animated before the capture is approved.

**Step 4. Check the camera from its own maths.**

```bash
node $SKILL/engines/flyover/cam_check.mjs
```

What you should see: PASS on four checks (glide speed, no zoom-in, the t = 0 framing, the end-card fit). On a short page, read rule K6 before you go on.

If a check says FAIL:
- Dips in `1 glide` usually mean a short page (rule K6).
- If `3 t=0 framing` says button `CUT` or heading `OUT`, set `"camera": {"y0": 950}` in the config (try 750 to 1010, rule K5) and re-run cam_check.
- If `4 end card` says `TOO LOW`, lower `camera.landW` in the config (default 1018, try 940) and re-run cam_check. The config value overrides the one `capture.mjs` saved, so you do not need a new capture.

**Step 5. Seven stills.**

```bash
node $SKILL/engines/flyover/render.mjs 0,96,150,300,390,558,660
```

What you should see: seven PNGs in `out/stills/`, one each for 0, 1.6, 2.5, 5, 6.5, 9.3, 11 s. Put them in one image and check each against the table in rule S1:

```bash
python3 $SKILL/engines/html/sheet.py out/stills-sheet.jpg 4 0 96 150 300 390 558 660 --dir out/stills
```

**Stop point 2: show them and wait for an OK.** Then look between the stills. Every collision on two past sites (a lifted piece covering the page's own words, rule S2) sat between the seven stills. Render every 12th frame of the flight and look at each one:

```bash
node $SKILL/engines/flyover/render.mjs $(seq -s, 0 12 480)     # 41 stills of the flight into out/stills/
```

**Step 6. A quick preview, then the film.**

```bash
STEP=2 WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 500     # every 2nd frame of the flight: a 30 fps preview
python3 $SKILL/tools/flow_check.py frames --step 2                 # image cross-check of the glide
WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 869             # the film: 870 frames
```

What you should see: the renderer prints `WebGL renderer: ANGLE Metal Renderer: ...` (or your GPU). If it names SwiftShader, the real GPU was not used: stop and read `setup.md`. MEASURED: the demo film took 79 s with 4 workers on an Apple M5 laptop. If a worker dies, re-render only the missing frames (rule R4).

`flow_check.py`: on the demo it prints `RESULT: FAIL` with speed dips at 1.67 to 2.23 s, where the product video playing in the hero card moves through the row it measures, and dips plus zoom-in steps at 3.1 to 3.3 s, where the dark card stands up through that row. That is a known limit of the tool (`tools/README.md`); `cam_check.mjs` is the gate. On your page, open the preview frame at each flagged time (1.77 s is `frames/f0106.png`, 3.1 s is `frames/f0186.png`). If a playing video or a lifted piece crosses the middle of the frame there, it is the same false alarm. If the page itself jumps, stop and read rule Q2.

**Step 7. Sound.** Picture first, then sound, then put them together.

```bash
node $SKILL/engines/flyover/cues.mjs                               # audio/cues.json from the same camera and lift maths
# music: a licensed track saved as audio/music.mp3 (free sources and licences: playbooks/sound-design.md 4.2);
#   also set "audio": {"music": "audio/music.mp3"} in the config.
# effects: up to 8 files in audio/sfx/ named after their cue: lift, swoosh, settle, rise, overhead, dive, land, title
#   (.mp3 or .wav). mix.py finds them by these names only.
python3 $SKILL/tools/sound/find_drop.py audio/music.mp3 10.0 120   # 10.0 = the second in the track where you hear the drop start; 120 = its tempo in BPM (from the track page, or python3 $SKILL/tools/audio_analyze.py audio/music.mp3)
python3 $SKILL/engines/flyover/audio/mix.py --music audio/music.mp3 --drop <the kick time it printed>
```

No sound files yet (the demo)? Skip to Step 8: the MP4 comes out silent.

What you should see: `audio/mix.wav` (14.5 s) and `out/cue_plot.png`, the loudness with a line per cue. Each cue line sits on a bump, the landing at 9.97 s is the highest point, nothing hisses between cues. Write every file's source and licence in `audio/SOURCES.md`. Music and effects: `playbooks/sound-design.md`. Generated audio with ElevenLabs costs money: `engines/flyover/audio/eleven.py` stays a dry run until you pass `--yes`, so say the cost and get a yes first.

**Step 8. Encode, then the gates.**

```bash
CRF=14 PRESET=medium python3 $SKILL/engines/html/encode.py landing-flyover   # landing-flyover.mp4, 60 fps, BT.709, frames counted
python3 $SKILL/tools/motion_scan.py landing-flyover.mp4 --fps 60 --hold-ok 600-869
python3 $SKILL/tools/flash_scan.py landing-flyover.mp4
python3 $SKILL/tools/dead_scan.py landing-flyover.mp4 --fps 60 --hold-ok 600-869
```

What you should see: 870 frames counted; motion_scan with 0 jumps and 0 kinks (a 3-frame near-still right after the landing comes from the approved timing); open every flash the scan reports before calling it real or false (rule Q3), for example:

```bash
python3 $SKILL/engines/html/sheet.py out/flash-408.jpg 3 407 408 409 --dir frames   # the flagged frame between its neighbours (the demo flags f408, setup.md)
```

The end card is a planned 4.5 s hold (f600-f869), so it is exempt.

**Step 9. Critics, then a person.** Run the motion critic and the creative critic (`notes/critics.md`) on the stills and the MP4. Then send the film with the honest scope line: what you checked, with which tool, and "nobody has watched it at full speed with sound". The person watches and listens; you cannot.

---

## How to read Part A

**Labels.** Every number carries a label.

| Label | Meaning |
|---|---|
| **MEASURED** | Read from the code that made a delivered film, or measured on its frames, audio or log files. |
| **RULE OF THUMB** | A default that held up across our builds, or a ruling the director gave after watching a render. Nobody proved it is the best value. |
| **NOT CHECKED** | Written down, never verified. |
| **GUESS** | Our best inference from the evidence. |

**Units.** "f120" is frame 120, counted from 0. The fly-over runs at 60 fps (frames per second), so f120 is 2.0 s. Part B's motion curves count frames at 30 fps even though the clips render at 60 fps; each section says which. "px" means pixels. "Page px" means pixels on the landing page as the browser lays it out at 1440 px wide.

**The builds behind the numbers.** These are other companies' public pages, so their names are replaced.

| Code | What it was | What it taught |
|---|---|---|
| **Site A** | A Mac app for screenshots and screen recordings. Light page, two product videos. The first fly-over. The director approved it. | The whole recipe, the blob and hiss failures |
| **Site B** | An outreach tool on a site builder that sizes sections to the window height. Vimeo hero video blocked for a default headless browser, a cookie banner, cards that animate only when in view. | Scroll-capture, the fake page clock, blocked embeds, end-card tiles covering the brand's header |
| **Site C** | A short developer-tool page (5,811 px, 4,621 after trimming) with a live terminal demo and no video. | Short pages, slabs that leave seams, lifts that cover the page's own copy |
| **Site D** | A creator-commerce page with a hero video, a promo bar and a chat bubble. | Render processes that crash, retrying in small batches |

All money values in this file are invented. The dashboard's real values never appear.

---

# Part A. The landing-page fly-over

## A1. What you make

| Spec | Value | Label |
|---|---|---|
| Frame | 1440 × 1152 px | MEASURED |
| Rate and length | 60 fps, 870 frames, 14.500 s | MEASURED |
| Video | H.264 (the format almost every device plays), yuv420p, CRF 14, about 6.0 Mb/s | MEASURED (Site A) |
| Audio | AAC, 48 kHz, stereo, about 245 kb/s, 14.500 s | MEASURED (Site A) |
| File size | about 11.3 MB with sound | MEASURED (Site A) |

The timeline is the same on every page.

| Time (s) | What happens |
|---|---|
| 0 to 8.2 | The flight: the camera glides down the page at one steady speed, looking up it |
| 7.75 to 9.25 | The rise: the camera climbs and turns to look straight down. It starts while the glide is still slowing, so the camera never stops |
| 9.25 to 9.47 | The overhead: the whole page as one tall strip, creeping 3.5% closer |
| 9.47 to 9.97 | The dive into the hero (the first screen of the page, the part people see before scrolling) |
| 9.97 to 14.5 | The hero as a card under a two-line title that arrives word by word |

Three choices carry the whole look.

1. **One camera, one speed.** No cuts, no stops, no turning sideways, no zooming back in.
2. **Real pieces lift.** The camera passes the page's actual cards, and they rise off it with a shadow under them. That is what makes a flat page read as 3D.
3. **Shallow focus.** Depth of field is how much of the picture is sharp. Here only the middle of the frame is sharp, and anything close to the lens goes soft, like a real camera with a wide-open lens.

**The director's hard rules for every fly-over (RULE OF THUMB, given as rulings).**

1. Every element on screen comes from the real page or the brand. You can point to where each one came from.
2. No decorative blobs, no giant blurred tiles near the lens, no glows.
3. No cuts and no crossfades. The glide never stops or surges. No sideways swing. No zooming in and back out.
4. No cookie banners, pop-ups, error boxes or half-loaded blank pieces in any frame.
5. If the page has product videos or animated UI, record them and play them in their cards.
6. The opening frame is bright and shows the product. It is the thumbnail people see before they press play.
7. No constant hiss or noise bed in the sound. No click or tick on every element that moves.
8. Learn a reference's idea, camera, motion and quality. Never copy its decorations.

## A2. Before you start

**Permission.** Use your own page or one you have permission to use. The capture saves screenshots of everything on it, including the people in its videos. If you make one of someone else's page as a demo, say so when you post it, and never post it as if they made it.

**Tools.**

| Tool | What it is | Install |
|---|---|---|
| Node.js + Playwright | Playwright is a library that lets a script open a browser, scroll, wait and take screenshots | `npm i playwright && npx playwright install chromium` |
| Chromium | The open-source browser Chrome is built on. Playwright drives it with no window (headless) | installed by the line above |
| Python 3 + numpy + Pillow | For stitching, checks and the sound mix | `pip install numpy pillow` |
| ffmpeg | The free command-line tool that packs frames into a video and adds sound | your package manager (Homebrew on a Mac) |

The builds ran on a Mac with an Apple M5 chip. A clean install from scratch: NOT CHECKED. Windows: NOT CHECKED.

**A real graphics chip (GPU).** The render draws every frame 16 times with depth of field. On the GPU that takes about 0.5 to 0.8 s per frame per process (MEASURED). A software renderer is far slower.

**Sandbox.** Inside Claude Code's sandbox on macOS, Chromium cannot launch (the error mentions a Mach port). Run capture and render commands outside the sandbox and approve the prompt. MEASURED.

**Disk.** Site A used 892 MB for 870 frame PNGs, 218 MB for the hero video's frames and 65 MB for one card video (MEASURED). Check free space first. On one build a full disk made a cloud-synced `node_modules` folder unavailable, and every Playwright launch hung with no error. MEASURED.

**Time.** Site A took about 1 h 27 min from the first script to the finished film with sound (MEASURED from file timestamps). On Sites B and C the builder step took 33 to 41 min and each critic round took 14 to 16 min (MEASURED from agent run times).

## A3. The files

The fly-over ships as a packaged engine in `engines/flyover/` (reference: `engines/flyover/README.md`). Every rule below was learned on films built before it was packaged, so the rules name the job, and this table says which packaged file does it.

| Job in the rules below | Packaged file | Run it as |
|---|---|---|
| First look at the page (A4) | `capture.mjs probe` | `node $SKILL/engines/flyover/capture.mjs probe` |
| Capture the page in pieces (A5) | `capture.mjs`, then `stitch.py` (runs by itself) | `node $SKILL/engines/flyover/capture.mjs` |
| A video inside an embedded player (C17) | NOT packaged: the probe lists iframes and warns. Ask Claude to write a `capvid.mjs` from rule C17, or use a screen recording of the product | |
| The camera (A7) | `cam.js` | used by `film.html`, `cam_check.mjs` and `cues.mjs` |
| Camera checks (K8) | `cam_check.mjs` | `node $SKILL/engines/flyover/cam_check.mjs` |
| Lifts, tiles, cue sheet (A9, A10) | `lifts.js` | set per piece in `flyover.config.json` |
| The film page (A6 to A11) | `film.html` | copy it into your film folder only to tune one page; the folder's copy wins |
| Render on the GPU (A13) | `render.mjs` | `WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 869` |
| Optical-flow cross-check (Q1) | `tools/flow_check.py` | `python3 $SKILL/tools/flow_check.py frames --step 2` |
| Glitch checks (Q3, Q4) | `tools/flash_scan.py`, `tools/dead_scan.py`, `tools/motion_scan.py` | see `tools/README.md` |
| Encode (A15) | `engines/html/encode.py` | `python3 $SKILL/engines/html/encode.py landing-flyover` |
| Cue sheet and sound (A16) | `cues.mjs`, `audio/mix.py`, `audio/eleven.py` | `node $SKILL/engines/flyover/cues.mjs`, `python3 $SKILL/engines/flyover/audio/mix.py` |

Run everything from your film folder (the one holding `flyover.config.json`). Never edit the shared engine to make one film work: copy the file into the film folder and edit the copy.

---

## A4. Step 1: probe the page

**What to do.** Open the page at 1440 × 900, device scale 1. Scroll to the bottom in 500 px steps with 150 ms waits, then back to the top. List: page height, every `<video>` (source, position, length), every image wider than 60 px, every h1/h2/h3 with its y, the header logo SVG, the favicon links, the body background and font. Save a full-page screenshot.

**Why.** Many pages load images only when you scroll near them (lazy images) and play their animations on the way down. One pass down and back up settles both.

**Check.** Look at the screenshot. Every image loaded, nothing stuck halfway through an animation, the header appears once. Site A was 16,792 px tall with two product videos (MEASURED).

---

## A5. Step 2: capture the page in pieces

These are the capture rules. C1 to C8 are the Site A recipe. C9 to C24 came from Sites B, C and D.

**C1. Capture at device scale 2.** MEASURED (all four sites).
- Why: every screenshot gets twice the pixels in each direction, so text stays crisp when the camera gets close. It is one of four settings that stop far text from shimmering (see W4).
- How: `browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })`.

**C2. Scroll the whole page once before anything else.** MEASURED.
- How: 400 px steps, 160 ms each, to the bottom; wait 2.5 s; back to the top; wait 1.5 s. Also set `img[loading=lazy]` to eager and wait for every image's `onload` (8 s cap per image). Site B: 106 of 106 images loaded (MEASURED).

**C3. Hide sections that do not show the product.** MEASURED.
- Why: the flight lasts about 8 s whatever the page height. A shorter page gives every section that stays more time on screen.
- How: default hide list is pricing, FAQ, newsletter and anything with no product in it. Find each section by the text its heading starts with, climb to the highest ancestor that is still a real box (not `display: contents`) and shorter than 60% of the page, and set it to `display: none`. Skip it and log it if that box is taller than 2,500 px or shorter than 200 px, because then the climb found the wrong box.
- Numbers: Site A went from 16,792 to 9,160 px (six sections hidden). Site B from 13,526 to 10,060 (three). Site C from 5,811 to 4,621 (two). All MEASURED.

**C4. Decide what to hide before the capture, then lock the page.** RULE OF THUMB.
- Why: the film works from the screenshots, not your live site. Hide one more section later and every section after it moves, so every lift and every sound timed to it moves too.

**C5. Mark the pieces that will lift.** MEASURED.
- What lifts: the hero button, the chips under it (chips: small rounded labels), feature icons, each section's main card or video, section tags, grids of cards, one or two testimonials, the closing card. Pick 15 to 25 a viewer recognises (RULE OF THUMB).
- How: you give a list of spots: `[name, x, y, maxWidth, maxHeight]` in page px (in `flyover.config.json` this is `{name, kind, pick: [x, y, maxW, maxH]}`). At each spot the script picks the largest visible element that contains the point, is no wider than maxWidth and no taller than maxHeight (default 1.3 × maxWidth), and does not contain or sit inside an already-marked piece. "Visible" means neither it nor its 8 nearest ancestors is hidden, `display: none` or below 0.98 opacity. It tags it `data-layer="name"`.
- Order matters: list containers before the icons inside them.
- Site A: 25 spots, 22 captured, 21 used (one came out almost empty and was dropped). MEASURED.

**C6. Stop every video before the page screenshot.** MEASURED.
- Why: otherwise the capture catches a random frame.
- How: `v.pause(); v.loop = false; v.currentTime = t;` then wait for `seeked` (3 s cap) and two animation frames.

**C7. Screenshot the page without the pieces, in slices up to 2,048 page px tall.** MEASURED.
- Why: at scale 2, Site A's page was 2880 × 18,320 px, taller than a GPU will take as one texture (a texture is a picture loaded onto the GPU). GUESS on the exact limit; slicing works.
- How: add a style `[data-layer],[data-layer] *{visibility:hidden!important}` and take `fullPage` clips of 2,048 px each. Take the same slices with everything visible, for checking.

**C8. Screenshot each piece alone, with 28 px of space around it, and save every position.** MEASURED.
- How: mark the current piece `data-cur`, then this style, then a screenshot with `omitBackground: true` clipped to the piece plus 28 px on each side:

```css
html,body{background:transparent!important}
body *{visibility:hidden!important}
[data-cur],[data-cur] *{visibility:visible!important}
[data-cur] [data-layer],[data-cur] [data-layer] *{visibility:hidden!important}
```

- Save to `cap/layers.json`: each piece's x, y (add `scrollY`), width, height and corner radius; every heading with its y; the button's background colour; the accent colour; the footer's y; the page height; the logo mark.
- Why the 28 px: shadows and the soft edge of depth of field need room, and a stood-up piece shows its edge.

**C9. Use a normal desktop Chrome user agent and hide the automation flag.** MEASURED (Site B).
- Failure: a quick scout of Site B with Playwright's default headless browser showed a black panel where the hero video should be: "We couldn't verify the security of your connection". With a normal user agent the same video played.
- How:

```js
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, userAgent: UA, locale: 'en-US' });
await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => undefined }); });
```

**C10. Remove cookie banners, chat bubbles and promo bars. Never click accept or decline.** MEASURED (Sites B, C, D).
- Why: clicking consent changes what the page does and agrees to terms on the owner's behalf. Removing the element from your own capture changes nothing on their side.
- How: remove fixed-position elements whose text starts with the banner's words (Site B's started with "Cookie Settings"). As a guard, hide `[id*=cookie]`, `[class*=cookie]`, `[class*=consent]`, `[id*=intercom]`, `[class*=crisp]`, `#crisp-chatbox`. Hide promo bars by their text. Run the removal again after the scroll pass, because some banners appear late.
- Do not hide every `iframe` as a guard. Video players live in iframes. One build's guard did, which was harmless only because that page had no video. RULE OF THUMB.

**C11. Make sticky and fixed elements show once, in their place.** MEASURED (Site B).
- Why: a sticky header or card repeats in every scrolled strip, or sits on top of the wrong section.
- How: every element with `position: sticky` becomes `static`; every `position: fixed` element wider than 50 px becomes `absolute`. Then check the header appears once, at the top.

**C12. If the page sizes sections to the window height, capture by scrolling, not with a full-page screenshot.** MEASURED (Site B).
- Failure: Site B's builder sizes sections from the window height. A full-page screenshot makes the window as tall as the page, so every section grew: the closing heading moved from y 12,215 to 16,989.
- How to detect: read a heading's y at 1440 × 900, then set the viewport to the page height and read it again. If it moved, scroll-capture.
- How: neutralise sticky and fixed (C11), then scroll a 1440 × 900 window in 900 px steps (the last step lands on page height minus 900), screenshot the viewport each time, and check `scrollY` landed where you asked. `stitch.py` pastes the strips at their scroll offsets (× 2) into one tall image and cuts 2,048-page-px slices. Pieces alone: scroll so the piece sits mid-viewport, then clip.

**C13. Freeze the page's own clock, so JS animations hold one consistent state.** MEASURED (Sites B, C).
- Why: moving avatars, tickers and typing demos otherwise sit at a different moment in every strip.
- How: `await ctx.clock.install()` before loading. After the scroll pass: `const now = await page.evaluate(() => Date.now()); await ctx.clock.pauseAt(now + 400);`. Every JS animation stops there. `ctx.clock.runFor(ms)` steps it forward.

**C14. Tell the page every element is in view, so in-view animations start and keep looping.** MEASURED (Site B).
- Why: Site B's cards play their animation only while on screen. In a capture most of them never are.
- How: replace `IntersectionObserver` before the page loads:

```js
await ctx.addInitScript(() => {
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; this.t = new Set(); }
    observe(el) { this.t.add(el); Promise.resolve().then(() => { if (!this.t.has(el)) return; const r = el.getBoundingClientRect();
      this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1, boundingClientRect: r, intersectionRect: r, rootBounds: null, time: performance.now() }], this); }); }
    unobserve(el) { this.t.delete(el); } disconnect() { this.t.clear(); } takeRecords() { return []; }
  };
});
```

**C15. Record animated cards frame by frame and play them in the film.** MEASURED (Sites B, C).
- Failure: on Site B a reviewer found card 1 played frozen while the live site animated it. The rule is to record it.
- How (JS animation): isolate the card (C8 style), freeze the clock (C13), then for i = 0..N: `runFor` to `i × 1000/30` ms and screenshot. Site B recorded 240, 150, 150 and 96 frames for four cards (MEASURED).
- How (CSS animation): `for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }`.
- How (SVG animation): on each top-level `<svg>` that has `<animate>` children, `svg.pauseAnimations(); svg.setCurrentTime(ms / 1000);`.
- How (a typing demo): step the page clock in 100 ms steps until the run restarts (its line count drops to 2 or fewer), then record at 30 fps. Site C recorded 286 frames of a terminal (MEASURED).
- In the film: start the card's sequence when the camera's look point is 1,500 page px above it, so it is mid-run when the card is on screen (MEASURED, Site B). Swap in the frame `round((t − t0) × 30)`, clamped to the last frame.
- Time the recording so its key moments happen while the card is sharp. A reviewer found Site C's terminal half empty during its sharp window (6 to 8 s), with the product's core moment (a balance ticking down) happening out of focus. Shifting the demo's start by 0.75 s put two value changes inside the sharp window (about 6.2 s and 8.0 s, computed). MEASURED failure; the fix was applied and not re-reviewed.

**C16. Record product videos by seeking the page's own player. Do not download the file.** MEASURED.
- Why: you capture exactly what the page shows, at its size, inside its card.
- How (a plain `<video>`): pause, seek to `t`, wait for `seeked` (3 s cap) and two animation frames, screenshot the card. 30 frames for every second of video. The film shows them at 30 fps inside a 60 fps film, so each video frame shows for 2 film frames.
- Site A: 436 hero frames (JPEG quality 92) in about 3.5 min and 250 card frames (PNG on transparent) in about 55 s. MEASURED.

**C17. A video in an embedded player: record it from inside the player, and retry when it is blocked.** MEASURED (Site B).
- How: find the player's frame (`page.frames().find(f => f.url().includes('player.vimeo.com'))`). Wait up to 30 s for its `<video>`. If it never appears, screenshot the failure, reload, wait 5 s, and try again, up to 4 times with a backoff. Inside the player, hide everything except the video (`*{visibility:hidden!important} video{visibility:visible!important}`) so its buttons and badges never show. Seek, then wait until `readyState` is at least 3 (up to 8 s). Log any frame with `readyState < 3` or `videoHeight < 720` as low quality.
- Numbers: 102 frames in 78.7 s and 184 frames in 211.3 s, 0 low-quality frames. The first run of the second capture hit the security block; the retry with backoff got every frame. All MEASURED.

**C18. Choose video segments on purpose.** MEASURED (Site B).
- Opening: start on a frame that already shows the product. Failure: Site B's segment started on a near-blank title frame, so 89% of the first frame was near-white (Site A's: 28%). MEASURED.
- End card: play footage that proves the closing line. Failure: Site B's first end-card segment showed a card in a banned colour (violet) for 2.1 s right after the title landed, and carried its own captions that fought the title.
- How: scan the video every 0.5 s and look at the strip to map its scenes. Run a hue scan on the chosen frames (violet: hue 250 to 290°, saturation above 0.35, value above 0.3) and a freeze scan (mean frame-to-frame change under 0.5 on a 0 to 255 scale for more than 1 s). After the fix: 0 violet frames, longest slow stretch 1.00 s with the content still moving. MEASURED.

**C19. Re-record single bad frames.** MEASURED (Site C).
- Failure: one hero frame (f200) came out with its connector lines missing.
- How: compute the change between neighbouring recorded frames; any outlier gets re-recorded alone. After the fix the largest change over 436 frames was 0.07. MEASURED.

**C20. Pieces whose own box is see-through need the page colour behind them.** MEASURED (Site B).
- Why: a testimonial card with a transparent box looks white on the page because the page is white. Cut out alone, it becomes floating text.
- How: for those pieces add `[data-cur]{background:#fff!important;border-radius:16px!important}` (use the page's own colour and the card's radius).

**C21. Pieces that touch the page edge lose their padding.** MEASURED (Site C).
- Failure: a full-width blue band touched both page edges. The clip at x = −28 was cut to 0, so the texture had no side padding. The film still drew it with 28 px padding, which stretched it 3.9% and made it hang 28 px past the page on each side.
- How: in the film, read the padding from the texture instead of assuming 28: `padX = (tex.w / 2 − r.w) / 2`, `padY = (tex.h / 2 − r.h) / 2` (textures are at scale 2).

**C22. Take the logo from the brand, never redraw it.** MEASURED.
- How: the header's SVG path, the favicon SVG, or the site's own icon image rendered alone on transparent. Site A read the SVG path; Site B used its icon image (1340 × 1480 px); Site C used the favicon SVG.

**C23. Make a check sheet on bright pink and look at it.** MEASURED.
- How: every cut-out over (255, 0, 200), six to a row, each labelled. See-through areas, empty pieces and pieces cut in half show at once.

**C24. Stop and show the director the page and the sheet.** RULE OF THUMB.
- This is the first of two stop points. Nothing gets animated before the capture is approved.

---

## A6. Step 3: the film page (WebGL2)

`film.html` draws the film with WebGL2, the part of a browser that draws 3D on the GPU.

**W1. Every frame is a pure function of time.** MEASURED.
- `window.seekFrame(F)` draws frame F at t = F / 60. No timers, no CSS transitions, no random numbers that change between runs. Video frames are chosen from t, once per film frame (not per subframe).
- Why: the same F always gives the same picture, so you can render any frame in any order on any number of processes, and re-render one frame to fix it.

**W2. The page is flat quads, drawn lowest first, with no depth buffer.** MEASURED.
- A quad is a flat rectangle in 3D with a picture on it. The page slices lie on the floor at height 0. Each piece is its own quad at its own height. Every frame, the pieces and logo tiles are sorted by height and drawn lowest first. A depth buffer (the GPU's memory of what is in front of what) is not used.
- World units are page px: x right, y down the page, z up off the page.

**W3. Draw order.** MEASURED (Site A): floor, page shadow, page slices, the live hero video frame over the hero area (raised 0.01 px), then every piece and tile by height.

**W4. Mipmaps and 16× anisotropic filtering on every texture.** MEASURED.
- A mipmap is a stack of smaller copies of a picture made in advance, so the GPU uses a small copy for far parts. Anisotropic filtering keeps a picture sharp when it is seen at a steep angle, like a page tilted away from you.
- Why: without them, small text far from the camera flickers and crawls from frame to frame (shimmer). Four settings together prevent it: scale-2 capture, mipmaps, 16× anisotropic, 16 subframes of motion blur. Nobody kept a version without them, so there is no measured shimmer to show. RULE OF THUMB.
- How: `texStorage2D` with all mip levels, `LINEAR_MIPMAP_LINEAR`, `generateMipmap` after every upload, and `EXT_texture_filter_anisotropic` at 16.

**W5. Mix colour in linear light, in 16-bit float buffers, with a dither at the end.** MEASURED.
- Linear light means doing colour maths the way light adds up (decode sRGB with power 2.2 first). It avoids muddy dark edges on blurs.
- Buffers are `RGBA16F`. The output pass applies power 1/2.2 and adds noise of plus or minus half a step (1/255) so soft gradients never show bands.

**W6. The floor and the page.** MEASURED.
- Floor: `#f9fbfb` in the middle blending to `#f2f3f6` in the corners: `k = smoothstep(0.15, 0.95, length((uv − 0.5) × (1.25, 1.0)))`.
- Page corners: a rounded-rectangle mask, 24 px radius.
- Page shadow, colour `#1a2133`: a wide layer at 16% opacity offset 26 px down, fading from 40 px inside the edge to 170 px outside, plus a tight layer at 8% offset 6 px, fading from 6 px inside to 30 px outside.

**W7. Haze.** MEASURED. Anything farther than 1.7 × the focus distance fades toward the floor colour, reaching 45% at 5 × the focus distance. It adds depth and hides the far end of a long page.

**W8. The title is ordinary HTML over the canvas,** driven by the same t (badge, line 1, line 2). MEASURED.

**W9. Report ready only when everything has loaded.** MEASURED. Page slices, every piece, both fonts (`document.fonts.load` then `document.fonts.ready`), then `window.ready = true`. The renderer waits for it, up to 180 s.

**W10. Swap video textures only while they are on screen.** MEASURED. Site A's hero video frames were used only before 3.4 s and after 8.4 s, when the hero is visible.

---

## A7. Step 4: the camera

The camera is a pure function of time in `cam.js`. It always aims at a point on the page's centre line (the look point), so it never turns or swings sideways.

| Setting | Value | Label |
|---|---|---|
| Focal length (how zoomed-in the lens is) | 1880 px | MEASURED |
| Tilt from looking straight down | 56° | MEASURED |
| Look point x | always 720 (the page's centre line) | MEASURED |
| Start | look point y = 420 on Site A (950 on Site B, see K5), distance 1360 | MEASURED |
| Distance during the flight | 1360 + 340 × smootherstep(0.2 s to 8.0 s), so 1360 to 1700, only ever growing | MEASURED |
| Focus | at the look point (focus distance = camera distance), except K7 | MEASURED |

**K1. Drive the glide from one speed curve, never from position keys.** MEASURED.
- Why: position keys every half second give a speed that wobbles at every key. A speed curve added up over time (integrated) gives a position that can never jump or stutter.
- The speed as a share of cruise (the steady speed of the glide):

| Time (s) | Share of cruise |
|---|---|
| 0 to 0.6 | 0 easing up to 0.5 |
| 0.6 to 1.25 | 0.5 |
| 1.25 to 1.6 | 0.5 easing up to 1.0 |
| 1.6 to 7.3 | 1.0 |
| 7.3 to 8.3 | 1.0 easing down to 0.12 (cosine) |
| after 8.3 | 0.12 |

**K2. Work cruise out from the page.** MEASURED.
- Target: the look point reaches the footer's top minus 480 page px at exactly 8.0 s. The same rule on three sites: 8,480 − 480 = 8,000 (Site A), 9,336 − 480 = 8,856 (Site B), 4,040 − 480 = 3,560 (Site C).
- The share curve adds up to 6.94 s of full-speed travel by 8.0 s, so: **cruise = (target − start) / 6.94** page px per second.
- Site A: (8,000 − 420) / 6.94 = 1,092 page px/s. On screen at the frame centre that looks like 670 to 820 px/s, slowly falling as the camera drifts back; measured median 722 px/s (24.1 px per 1/30 s). All MEASURED.

**K3. Never move closer during the flight.** MEASURED. The distance only grows from 0 to 9.25 s. This is the real guarantee against a zoom-in, because the optical-flow check cannot prove it (see Q2).

**K4. Lift windows follow the look point, not the clock.** MEASURED. A window "1100 to 300" means the piece starts lifting when the look point is 1,100 page px above the piece's centre and finishes when it is 300 px above. Because the camera position comes from the speed curve, every lift lands at the same place on screen whatever the page.

**K5. Choose the start point for the first frame, which is the thumbnail.** MEASURED (Site B).
- Failure: at Site A's start (look point 420), Site B's product sat below the frame, its wordmark was cut to a fragment at the left edge, and 89% of the first frame was near-white.
- Fix: try several starts and look. Site B tried 750, 850, 900, 950 and 1010 and chose 950: headline at the top, product near focus, logo and main button whole. Near-white fell from 89% to 69%. MEASURED.
- Moving the start moves every section's timing; re-run `cam_check.mjs` before timing anything else.

**K6. A short page slows the glide.** MEASURED (Site C), with a GUESS for the fix.
- Site C's trimmed page gave a cruise of 452 page px/s, 41% of Site A's. A reviewer measured half Site A's motion energy (centre speed 10.5 vs 25.1 px per 30 fps step) and said 2 to 5 s "plays as a tilted page scrolling past". MEASURED.
- Options, in order: hide fewer sections; tell the director the cruise you got next to Site A's 1,092 before building on it; fly the camera lower (start distance about 1,050 instead of 1,360) so cards read bigger and the depth effect roughly doubles. The lower camera: GUESS, NOT CHECKED.

**K7. Pull focus onto big pieces as they cross the middle.** MEASURED (Site C).
- The builder pulled focus onto the terminal card as it crossed the middle: `w = 1 − smoothstep(160, 440, |sy − frameHeight/2|)` and `focus = lerp(focus, d, w)`, where `sy` is the piece's screen y and `d` its depth. Its typing read sharp from about 6.0 to 8.0 s.
- Failure: a blue band below it, one of the main lifts, was never sharp while it was big (sharpness 1.2 to 1.8 against 2.0 to 2.5 for the terminal); its headline read as mush.
- Fix applied in the delivered film: a second pull onto the band as its headline comes within about 300 px of the middle (`1 − smoothstep(220, 380, ...)`), applied after the first, so the nearer piece wins. The farther one stays almost sharp because blur behind the focus is 12 times weaker than in front (D1). Not re-checked by a reviewer: NOT CHECKED.

**K8. Check the camera numerically before rendering.** MEASURED. `cam_check.mjs` checks the camera from its own maths, with no rendering: the on-screen glide speed per 30 fps step never dips more than 4 % (or 0.6 px) and never surges in the cruise, the camera only zooms out during the flight, the hero button and first heading are whole at t = 0, and the landed hero fits under the title with at least 40 px to spare. It prints PASS or FAIL per check. During cruise Site A's look point moved 109 page px per 0.1 s. The one question behind it: does the distance only ever grow during the flight?

**The camera, in full.** Sites A, B and C used this camera with only the page numbers changed. Set `PH`, `Y0`, `YFOOT`, `LANDW` for your page. MEASURED: this listing, run with Site A's numbers, gives the same look point, distance and tilt as the original file at 0, 1.6, 5, 8, 8.5, 8.95, 9.25, 9.47, 9.84, 9.97 and 14.5 s (for example distance 1360, 1903, 16,124, 2,659 and 2,607 at 0, 8, 9.25, 9.97 and 14.5 s).

```js
// cam.js: the camera as a pure function of t. World = page px, x right, y down the page, z up.
// The camera looks at (720, Ly, 0).
(function (G) {
const F = 1880, W = 1440, HF = 1152;
const PH = G.PH || 9160;        // page height after hiding sections
const Y0 = G.Y0 || 420;         // look point at t = 0 (choose for the first frame, see K5)
const YFOOT = G.YFOOT || 8000;  // look point at 8.0 s = footer top - 480
const LANDW = G.LANDW || 1018;  // hero card width on the end card
const TILT = 56 * Math.PI / 180;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const s5 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); };
function share(t) {
  if (t < 0.6) return 0.5 * ss(0, 0.6, t);
  if (t < 1.25) return 0.5;
  if (t < 1.6) return 0.5 + 0.5 * ss(1.25, 1.6, t);
  if (t < 7.3) return 1.0;
  if (t < 8.3) return 0.12 + 0.88 * (1 + Math.cos(Math.PI * (t - 7.3))) / 2;
  return 0.12;
}
const DT = 1 / 1200, N = Math.ceil(12 / DT), S = new Float64Array(N + 1);
for (let i = 1; i <= N; i++) { const t = (i - 0.5) * DT; S[i] = S[i - 1] + share(t) * DT; }
const Si = t => { const x = Math.max(0, t) / DT, i = Math.min(N - 1, Math.floor(x)); return S[i] + (S[i + 1] - S[i]) * (x - i); };
const CRUISE = (YFOOT - Y0) / Si(8.0);
const P = t => Y0 + CRUISE * Si(t);
const Dfl = t => 1360 + 340 * s5(0.2, 8.0, t);
function proj(c, x, y, z) {   // world point -> [screen x, screen y, depth]
  const ct = Math.cos(c.tilt), st = Math.sin(c.tilt);
  const cy = c.Ly + c.D * st, cz = c.D * ct;
  const dx = x - 720, dy = y - cy, dz = z - cz;
  const fd = -dy * st - dz * ct, up = -dy * ct + dz * st;
  return [W / 2 + F * dx / fd, HF / 2 - F * up / fd, fd];
}
const lerp = (a, b, u) => a + (b - a) * u;
const DOVER = F * PH / (HF - 84);   // overhead: the whole page fits with 42 px above and below
const DEND = F * 1440 / LANDW;      // landing: the hero lands LANDW px wide
const PIN = HF - 42;                // the page's bottom edge settles 42 px above the frame bottom
function solveLy(D, tilt, yEdge, target) {  // halve the search 60 times until the edge lands on target
  const st = Math.sin(tilt), ct = Math.cos(tilt);
  let hi = 30000, lo = st > 1e-4 ? yEdge - D * st - (D * ct * ct - 50) / st : -30000;
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; const s = proj({ Ly: m, D, tilt }, 720, yEdge, 0)[1]; if (s > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function trap(t) {  // trapezoid speed for the rise: up 7.75-8.35, even to 8.95, down to a stop at 9.25
  const a = 7.75, b = 8.35, c = 8.95, d = 9.25;
  const v = x => x < a ? 0 : x < b ? (x - a) / (b - a) : x < c ? 1 : x < d ? 1 - (x - c) / (d - c) : 0;
  let s = 0, tot = 0; const n = 400;
  for (let i = 0; i < n; i++) { const x = a + (d - a) * (i + 0.5) / n; const w = v(x) * (d - a) / n; tot += w; if (x < t) s += w; }
  return s / tot;
}
function cam(t) {
  let c;
  if (t < 9.25) {                                    // flight + rise
    const tilt = TILT * (1 - ss(8.15, 8.95, t));
    let D = Dfl(t);
    if (t > 7.75) D = Math.exp(lerp(Math.log(Dfl(7.75)), Math.log(DOVER), trap(t)));   // zoom out in log scale
    let Ly = P(t);
    const HO = G.HO || [8.0, 8.5];                   // hand the glide to a camera that pins the page bottom
    if (t > HO[0]) {
      const pg = proj({ Ly: P(t), D, tilt }, 720, PH, 0);
      const bg = (pg[2] > 50) ? Math.min(pg[1], 2600) : 2600;
      Ly = solveLy(D, tilt, PH, lerp(bg, PIN, ss(HO[0], HO[1], t)));
    }
    c = { Ly, D, tilt };
  } else if (t < 9.47) {                             // overhead: creep 3.5% closer
    const u = ss(9.25, 9.47, t);
    c = { Ly: PH / 2, D: DOVER * (1 - 0.035 * u), tilt: 0 };
  } else {                                           // dive, then the end-card hold
    const D0 = DOVER * 0.965; let D;
    if (t < 9.97) { let u = (t - 9.47) / 0.5; u = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      D = Math.exp(lerp(Math.log(D0), Math.log(DEND), u)); }
    else { const u = Math.max(0, t - 9.97), r = u < 0.6 ? u * u / (2 * 0.6) : 0.3 + (u - 0.6);
      D = DEND / (1 + 0.02 * r / (0.3 + 3.93)); }   // the card creeps 2% closer by 14.5 s
    const top0 = HF / 2 - (PH / 2) * F / D0;        // page top edge on screen when the dive starts
    const top = lerp(top0, 283, ss(9.62, 9.97, t)); // top edge pinned, then dropped to y 283
    const Dl = t <= 9.97 ? D : DEND;
    c = { Ly: (HF / 2 - top) * Dl / F, D, tilt: 0 };
  }
  c.F = c.D; c.t = t; return c;   // c.F = focus distance
}
G.CAM = { cam, proj, P, share, CRUISE, F, PH, DEND, DOVER, ss, s5, lerp };
})(typeof window !== 'undefined' ? window : globalThis);
```

---

## A8. Step 5: depth of field

**D1. The blur formula.** MEASURED.
- Each pixel stores its blur size (the circle of confusion: how wide a blurred point spreads) next to its colour.
- In front of the focus: radius = 75 × (focus − depth) / depth. Behind it: 6 × (depth − focus) / depth. Both capped at 120 px.
- Why: the front is 12 times stronger than the back, so things near the lens melt while the page behind the subject stays almost sharp. That is the look of a fast lens close to a tilted page.

**D2. The blur pass.** MEASURED.
- 40 sample points ("taps") on a golden-angle spiral (2.39996 radians apart, about 137.5°, which spreads points evenly with no pattern) inside a disc of the blur radius: radius of tap i = sqrt((i + 0.5) / 40) × R.
- Each sample reads from the mipmap level that suits its blur radius: `lod = log2(max(1, R × 0.30))`. Wide blurs stay smooth and cheap.
- A tap only counts if its own blur reaches this pixel, so a sharp edge behind never smears onto a blurred thing in front.
- Near objects spill over sharp ones behind them, like a real lens: each pixel also checks a 3 × 3 grid of neighbours 56 px apart on a coarse copy (mip 5) of the blur map and uses 2.6 × the largest nearby front blur.
- Below 0.6 px, no blur at all.

```glsl
float coc(float d){ return d < uFocus ? min(120., 75.*(uFocus-d)/d) : -min(120., 6.*(d-uFocus)/d); }
// in the blur pass: rc = this pixel's coc
float near = 0.;
for (int j = 0; j < 9; j++) { vec2 o = vec2(float(j%3-1), float(j/3-1)) * 56. * px; near = max(near, textureLod(uC, vUV+o, 5.).r); }
float R = max(abs(rc), min(120., near*2.6));
if (R < .6) { o = sharp; return; }
float lod = log2(max(1., R*.30));
vec3 acc = sharp.rgb; float wsum = 1.;
for (int i = 0; i < 40; i++) {
  float r = sqrt((float(i)+.5)/40.)*R, an = float(i)*2.39996323;
  vec2 uv = vUV + vec2(cos(an), sin(an))*r*px;
  float tc = textureLod(uC, uv, 0.).r;
  float w = smoothstep(r-6., r+2., abs(tc));
  if (tc < rc) w = max(w, smoothstep(r-2., r+.5, abs(rc)));
  acc += textureLod(uS, uv, lod).rgb*w; wsum += w;
}
o = acc/wsum;
```

**D3. Focus on the piece passing through the frame's centre.** MEASURED. Default: focus = camera distance (the look point is the frame centre). Override with K7 for big pieces and D4 for the end card.

**D4. End card: put the focus on the tiles' plane, and keep tiles away from the logo.** MEASURED failure (Site C), fix NOT CHECKED.
- Failure: the end-card focus sat 90 px in front of the card, between the card and the corner tiles. The brand's own header logo was half soft (sharpness 6.8 to 25 against 31 to 46 elsewhere) for the whole 4.5 s hold. Two reviewers caught it. GUESS on the cause: a tile's blur spreading onto the logo.
- Fix applied in the delivered film: from 9.8 s, `focus = distance − 150 × smoothstep(9.8, 10.2, t)`. The card then sits 150 px behind the focus, which the formula turns into a blur of about 0.3 px, under the 0.6 px cut-off, so card, logo and tiles should all be sharp. The two top tiles also moved 32 px further out (T6). Nobody re-checked the logo after the fix: zoom into f660 and f864 yourself.
- Packaged: `cam.js` pulls the focus in by `camera.endFocus` page px from 9.8 to 10.2 s (default 150; set 0 for the first film's focus). TESTED on the demo page while packaging this skill: at f660 the card, its header logo, the button, the chips and all three tiles render sharp; with 0 the lifted button and chips and the top-left tile were visibly soft.

---

## A9. Step 6: lifts, stand-ups, shadows

**L1. A lift is a rise plus a stand-up about the piece's own middle.** MEASURED.
- The piece rises to height z. It turns about its own horizontal middle line by angle θ, top edge rising toward the lens. That is what "stands up" means.
- Corners: for b = −1 (top) and +1 (bottom): `y = cy + b × hh × cos θ`, `z = z0 − b × hh × sin θ`.
- Some pieces also show their thickness: a light grey strip (RGB 0.93, 0.935, 0.945) along the bottom edge, extruded along the piece's normal. Site A's testimonial showed a 34 px edge.

**L2. Shadows.** MEASURED.
- Every piece casts a shadow on what is under it: the same picture filled flat `#1a2133` at 26% opacity, offset (0.10 z, 4 + 0.36 z) px, blurred 7 + 0.5 z px (12 golden-angle taps on its alpha, from a matched mip level). The shadow quad is grown by 1.2 × the blur on each side so the blur has room.
- Why it works: the higher the piece, the farther and softer its shadow. That is the cue that reads as height.

**L3. Site A's lift table (the approved film).** MEASURED.

| Piece | Rises to | Stands up | When |
|---|---|---|---|
| Hero product mockup | 18 px, fixed | 0° | always |
| Hero button | 2 to 36 px | 0° | 0.1 to 1.35 s |
| Two chips under it | 2 to 70 px | 0 to 30° | 0.1 to 1.35 s |
| Outer two feature icons | 2 to 200 px, plus 560 px sideways (× e^1.4) out past the frame edges | 0 to 54° | 1.45 to 2.75 s |
| Middle three feature icons | 2 to 62 px | 0 to 30° | window 1100 to 300 |
| Each section's main card or video | 4 to 116 px | 0 to 46° | window 1250 to 350 |
| Section tags | 2 to 32 px | 0 to 24° | window 1100 to 300 |
| Large screenshot | 24 px, fixed | 0° | always |
| 2 × 2 card grid, in pairs | 6 to 40 px | 0 to 20° | window 1150 to 350 |
| First testimonial | 22 to 112 px, 34 px edge | 0 to 30° | 5.45 to 6.3 s |
| Second testimonial, closing card | 22 to 24 px, fixed | 0° | always |

The lift easing is smoothstep over the window.

**L4. Keep most lifts small (20 to 40 px).** RULE OF THUMB (from the recipe, confirmed on Sites B and C). Big lifts are for one or two hero moments.

**L5. The page's own copy wins over the recipe's heights.** MEASURED (Sites B, C).
- Failures: Site B's hero chips rose through the subheadline for about 0.8 s, leaving word fragments between them. Site B's testimonial stood up over a stat card's caption, so the site's headline number showed with no label. Site C's input bar hid "the line above it" for 2 s. Site C's terminal stood up through all three stat subtitles.
- Why: near the top of the frame a lifted piece appears to shift up about 2.4 × its height (the Site C builder's reading; not re-measured), so it covers whatever sits above it on the page.
- Fixes that worked: Site B chips 2 + 18 px at 8° (from 2 + 44 at 24°); button 2 + 16 px; testimonial 22 + 14 px at 6° with an 8 px edge (the reviewers' 30 and 20 px still hid the caption; 14 px was tested clean). Site C: the input bar rises 12 px and lies back down before the hero falls away (`z = 2 + 10 × ss(0.1, 1.0, t) × (1 − ss(1.3, 1.9, t))`); the terminal starts standing up later (window 250 to −200 instead of 380 to −120, 90 px and 36°). Start a tall piece's stand-up after the text above it has left the frame. Site B's fixes were checked frame by frame by the builder (MEASURED). Site C's were applied in the delivered film and not re-reviewed (NOT CHECKED).

**L6. Nothing big blurs near the lens.** MEASURED (Site B).
- Failure: three 3D renders on Site B lifted early and high, entered the frame close to the lens, and read as the banned blurred blobs (260 × 380 px soft shapes at the frame edge).
- Fix: lift them later and lower so they stand up only inside the sharp band: window 450 to 100, z 4 + 28, 12°.
- Remaining risk: a flat piece entering the bottom of the frame is as soft as the page text beside it. That is the depth of field doing its job, but it can still read as a blob. Show the director that frame.

**L7. A slab that lifts leaves a hole.** MEASURED (Site C).
- Failure: Site C's full-width blue band lifted as one slab. The page slice under it was white (the capture hid the band), so a white strip up to 89 px tall opened between the band and the dark footer from 7.5 to 8.6 s. The slab also hung 25 to 35 px past the page edges.
- Fix applied in the delivered film: the full-width band stays part of the page; only its children lift (its input bar 2 + 16 px at 8°, its mark 2 + 40 px at 24°); a solid quad in the band's own colour fills its slot anyway, so no white can show at its edges. A full-width slab must never stand wider than the page on screen. Not re-reviewed: NOT CHECKED.

**L8. Fly-outs only work if their slots leave the frame quickly.** MEASURED (Site C).
- Failure: on Site C's slow glide, two step icons flew out past the frame edges and their empty slots stayed on screen for about 4.5 s, connector lines pointing at nothing. Their parked shadows left grey smudges on the floor outside the page (about 8 to 12 grey levels darker than the bare floor).
- Fix applied in the delivered film: all three icons stay in their slots with a small lift (window 800 to 250, z 2 + 20, 16°). Other options the reviewers gave: skip a piece's shadow once it moves sideways, or push parked pieces past 1,000 px so they leave the visible floor.
- On Site A it worked: its feature row passed the middle of the frame quickly, and the icons crossed the edges at about 2.4 s.

**L9. Fade into the haze before going transparent.** MEASURED.
- Why: a phone or card that fades out with transparency shows whatever is behind it, often another piece, for a few frames.
- How (the dive): pieces below the hero fade to the floor colour from 9.47 to 9.78 s, and the mask cuts them away only from 9.74 to 9.9 s.

**L10. Every lift lies flat again by the overhead.** MEASURED (Site C).
- Failure: Site C's overhead showed the terminal squashed (74 px tall instead of about 101) and soft, and the stats row doubled and blurred, because they were still lifted and standing.
- How: during the rise, ease every lift down to 1 to 3 px and its stand-up to 0: `st = ss(7.8, 9.2, t)`, `z = lerp(z, z1, st)`, `θ = θ × (1 − st)`. Everything lies flat and in focus by 9.25 s. Applied in the delivered film, not re-reviewed (NOT CHECKED). Not packaged in `lifts.js` (the approved first film kept its hero chips lifted); if a lifted piece looks squashed in your overhead still, ask Claude to add this ease to your copy of `lifts.js`.

**L11. Richness comes from real content only.** MEASURED (Site B), with the fix GUESS.
- A white page reads pale. Luma spread (the standard deviation of brightness, a rough measure of how much is going on in a frame) over Site B's flight frames averaged 22 against Site A's 63. MEASURED.
- What to do: put the page's own product UI on screen (record its card animations, pick video frames that show the product), stand the main cards up to the recipe's 100 to 120 px and 46°, lift the saturated pieces (photos, avatars, coloured icons). Never add decoration to make it richer.

---

## A10. Step 7: the logo tiles

**T1. Build the tiles in code from the official mark.** MEASURED.
- A 512 px square, 118 px corner radius (23%), the mark at half size in the centre, drawn from the SVG path with even-odd fill, on a canvas with a 40 px margin.
- Colours from the page: the button's colour, the accent, a dark and a white. Site A: button blue, white with a blue mark, near-black, and an orange from the page.

```js
function tileCanvas(bg, fg, grad) {  // grad 0 if the brand's own icon is flat
  const M = 40, s = 512, c = document.createElement('canvas'); c.width = c.height = s + 2 * M;
  const x = c.getContext('2d'); x.translate(M, M);
  x.beginPath(); x.roundRect(0, 0, s, s, 118); x.fillStyle = bg; x.fill();
  if (grad > 0) { const g = x.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, `rgba(255,255,255,${grad})`); g.addColorStop(1, `rgba(0,0,0,${grad * 0.6})`); x.fillStyle = g; x.fill(); }
  x.save(); x.translate(s * 0.25, s * 0.25); x.scale(s * 0.5 / 24, s * 0.5 / 24);   // a 24-unit icon path
  x.fillStyle = fg; x.fill(new Path2D(MARK), 'evenodd'); x.restore();
  return c;
}
```

**T2. Match the brand's own icon geometry.** MEASURED (Site C). If the favicon is flat, set the gradient to 0. Site C's favicon matched exactly: 224/1024 corner radius, mark inset 18.75%, mark 62.5%. A reviewer flagged the default gradient as invented.

**T3. White tiles need a visible border.** MEASURED (Site C). On a white page, an 8 px stroke on the 512 px canvas shrinks below 1 px at 32 px, so the tile vanishes and the mark reads as a loose symbol. The fix used a 24 px stroke (1.5 px at 32 px, 5 px on the end card) in the page's own line colour plus the page's own card shadow. The card's lighter border colour vanished in the opening blur at every width that still looked right on the end card (the builder tested several).

**T4. The choreography.** MEASURED (Site A).
- Four 32 px tiles start beside the hero button, two on each side, 24 and 60 px out.
- 0.1 to 1.35 s: they lift and grow to about 90 px and move to camera-space spots near the top corners. Camera space means a screen position plus a distance from the lens, so the tile stays put on screen while the camera glides.
- They drift up and out of the top of the frame by about 2.55 s, passing soft. Only these opening tiles may pass soft near the lens, only in the first 2.6 s.
- From 2.7 s three tiles are pinned to page spots around the hero, so they come back in the overhead view and sit on the end card at 150 px. One leaves for good. From 9.97 s they drift up to 7 px.
- Tile shadows fade out as tiles rise from 250 to 700 px.

**T5. Switch a tile to its page spot only while that spot is off screen.** MEASURED (Site C). On a slow glide a tile's end-card spot stays in view longer (until 5.47 s on Site C, computed from the camera), so a single switch time would have made the tile pop in. Give each tile its own switch time, after both its flight path and its spot have left the frame.

**T6. End-card tiles sit outside the hero card's corners.** MEASURED (Site B).
- Failure: Site B's tiles covered the brand's own header for the whole 4.5 s hold: the logo read as a fragment and the main button lost a word. Site A got away with corner spots because its header is a centred pill.
- Fix: anchors at about (−80, −25) and (1,520, −25) page px instead of (10, 20) and (1,422, 16). Check f600, f660, f700, f869: logo and main button whole, tiles clear. MEASURED (the builder checked all four frames).
- Site C had the same problem in a smaller way; its tiles moved 32 px further out. Not re-reviewed.

**T7. No tile comes close to the lens after the opening.** MEASURED (Site A). The first Site A film flew a tile past the lens, big and blurred, at about 5.4 s. It read as random decoration and was removed.

---

## A11. Step 8: rise, overhead, dive, title

**E1. The rise, 7.75 to 9.25 s.** MEASURED.
- Distance grows in log scale (equal ratios per step, so a zoom from close to very far feels even) on a trapezoid speed: speeding up 7.75 to 8.35, even 8.35 to 8.95, slowing to a stop at 9.25.
- Tilt flattens from 56° to straight down between 8.15 and 8.95 s.
- From 8.0 to 8.5 s the glide camera blends into a second camera that keeps the page's bottom edge 42 px above the frame bottom.
- Overhead distance = 1880 × page height / (1152 − 84). Site A: 1880 × 9,160 / 1,068 = 16,124.

**E2. The overhead, 9.25 to 9.47 s.** MEASURED. The full page, centred, as one long strip, moving 3.5% closer (16,124 to 15,560 on Site A).

**E3. The dive, 9.47 to 9.97 s.** MEASURED.
- Log-scale distance on a quadratic ease in-out, from the overhead to the landing distance = 1880 × 1440 / card width. Site A: 1880 × 1440 / 1018 = 2,659, so the hero lands exactly 1018 px wide.
- The page's top edge stays pinned near the frame top, then drops to y 283 between 9.62 and 9.97 s. The look point is solved from that edge.
- A rounded-rect mask shrinks from the full page to the hero, its corners growing from 24 px to 38 px on screen.
- Pick the card width so the hero keeps a margin under it: Site B's hero was 1,222 px tall, so it landed 980 px wide. MEASURED.
- The dive is 500 ms, inside the 400 to 750 ms band that the duration law (transitions 400 ms or less, holds 750 ms or more) forbids. A reviewer noted it as inherited from the approved film and did not score it. RULE OF THUMB: keep it.

**E4. The dive's motion blur.** MEASURED. At 16 subframes the dive shows stepped ghost copies of the hero text. Rendering f570 to f598 at 32 subframes differed from 16 by a mean of 0.35 to 0.38 grey levels; the streaks are mostly the zoom blur itself. It costs little, so use 32 there.

**E5. The title card.** MEASURED (Site A).

| Element | Spec |
|---|---|
| Badge | white pill at y 44: logo in a 26 px square plus the brand name, Geist 500 at 21 px; fades in 10.02 to 10.32 s, rising 8 px |
| Line 1 | Geist 500, 74 px, colour #111, letter spacing −0.035 em, top at 88 px; words from 10.12 s, one every 0.06 s |
| Line 2 | Instrument Serif italic, 82 px, grey #8b8b92, top at 166 px; words from 10.36 s, one every 0.05 s |
| Each word | 0.34 s: rises 16 px out of a 12 px blur, cubic ease-out; opacity reaches 1 at about 60% of its time |
| Hold | the card creeps 2% closer until 14.5 s, so the hold never freezes |

Both fonts are free on Google Fonts. Load them and wait for them before reporting ready.

```js
function title(t) {
  const go = (id, t0, dt) => [...document.getElementById(id).querySelectorAll('.w')].forEach((w, i) => {
    const u = Math.min(1, Math.max(0, (t - t0 - i * dt) / 0.34)), e = 1 - Math.pow(1 - u, 3);
    w.style.opacity = Math.min(1, u * 1.6); w.style.transform = `translateY(${(1 - e) * 16}px)`; w.style.filter = `blur(${(1 - e) * 12}px)`;
  });
  go('l1', 10.12, 0.06); go('l2', 10.36, 0.05);
}
```

**E6. The closing line must not repeat the hero headline.** MEASURED (Site C).
- Failure: Site C's title sat 300 px above the same words inside the landed hero card. The payoff stuttered instead of resolving.
- Rule: a two-part line (a statement, then a few words in italics) that says something new. Use the brand's own words from elsewhere on the page, or the director's line. Site A's line was different from its hero headline. Site C's delivered film kept the repeat because the brief named that line; changing it was the director's call.

**E7. Fonts are a choice the director makes.** RULE OF THUMB. Site C's builder switched line 1 to the brand's own heading font; a reviewer matched its letter spacing to the site's H1 (−0.04 em). Both are reasonable; neither is the approved default. Ask.

---

## A12. Step 9: stills before the render

**S1. Render seven stills and stop.** MEASURED. At 0, 1.6, 2.5, 5, 6.5, 9.3 s and 11 s (frames 0, 96, 150, 300, 390, 558, 660). A still takes seconds; the film takes minutes. Put each beside the approved film's frame at the same time (or the reference's) in one sheet. This is the second stop point.

| Still | What you should see |
|---|---|
| 0 s | The hero tilted away, headline sharp, product visible, four small tiles beside the button, the bottom of the frame soft |
| 1.6 s | Full speed, the hero sliding up the frame, the tiles large and soft at the top corners |
| 2.5 s | The next section's main card standing up toward you |
| 5 s | Cards lifted, sharp in the middle of the frame, soft at the bottom |
| 6.5 s | The testimonials passing, the first one standing up |
| 9.3 s | The whole page from straight above as one strip, nothing cut off, everything flat and sharp |
| 11 s | The hero as a card under the two lines, three tiles around it, nothing else, brand logo and main button whole |

**S2. Look at frames between the stills too.** MEASURED. Every lift collision on Sites B and C sat between the seven stills. Reviewers rendered every 10 to 15 frames through each lift window, or all 870 frames.

**S3. One test question per fix.** RULE OF THUMB. A fix that moves a lift ends with re-rendering the frames that lift crosses and naming them.

---

## A13. Step 10: render on the GPU

**R1. The renderer.** MEASURED.
- A tiny local web server serves the film folder. Playwright launches Chromium with the GPU flags, opens `film.html` at 1440 × 1152, scale 1, waits for `window.ready`, prints the GPU it got, then for each frame calls `seekFrame(F, 16, 0.7)` and saves a PNG clipped to 1440 × 1152.
- Flags: `--enable-gpu --ignore-gpu-blocklist` plus `--use-angle=metal` on a Mac. On Windows `--use-angle=d3d11` (NOT CHECKED).
- Check the GPU line in the log. It said "ANGLE Metal Renderer: Apple M5" on every run. If it names SwiftShader or another software renderer, stop. (ANGLE is the browser's translator to the GPU; Metal is Apple's GPU interface.)

**R2. Motion blur from subframes.** MEASURED.
- Each frame is drawn 16 times across 0.7 of a frame's time (from 0.35 before to 0.35 after), each with its own depth of field, and the 16 are averaged in a float buffer. That is real motion blur, as if a camera shutter were open for 0.7 of each frame.

```js
window.seekFrame = async function (f, N = 16, span = 0.7) {
  const t = f / 60; await setVideo(t);   // video textures chosen once per frame
  clear(accumulator);
  for (let s = 0; s < N; s++) {
    const ts = Math.max(0, (f + (N > 1 ? (s / (N - 1) - 0.5) * span : 0)) / 60);
    const c = drawScene(ts);               // scene + per-pixel blur size into float targets
    addToAccumulator(depthOfField(c.F), 1 / N);
  }
  present(accumulator);                    // gamma + dither
  title(t);
  await new Promise(r => requestAnimationFrame(() => r())); gl.finish(); return true;
};
```

**R3. Split the frames across render processes.** MEASURED.

| Build | Processes | Result |
|---|---|---|
| Site A | 6 processes in two rounds (4, then 2) | 870 frames in 3 min 36 s; 0.6 to 0.7 s per frame per process |
| Site B | 4 | 102 to 157 s per process of 217 to 218 frames |
| Site C | 4 | 147 to 172 s per process of 217 to 218 frames |
| Site D | 4 | one finished 218 frames in 383 s; three crashed |

- Use 3 processes if another render shares the GPU. RULE OF THUMB.
- An older or smaller machine takes longer; drop to 2 processes if it struggles. RULE OF THUMB.

**R4. When a render process dies, render only the missing frames, in small batches.** MEASURED (Site D).
- Failure: three of four processes died with `page.screenshot: Timeout 30000ms exceeded` after "fonts loaded". The missing frames were listed (two lists of about 150 frames), and the first retry of both lists died the same way. Later, smaller passes finished. The last frame landed about 33 minutes after the first, instead of about 3. Cause: NOT CHECKED. GUESS: the GPU was shared with other heavy work at the time.
- How: give `render.mjs` a list mode (`node render.mjs 339,340,341`), find the missing frames, and re-run them in batches of 40 to 60 with at most 2 processes at a time. Then scan every frame for blank frames and one-frame flashes, which Site D's final check did (0 found).

With the packaged renderer: four workers, then sweep up whatever is missing or older than your last code change.

```bash
WORKERS=4 node $SKILL/engines/flyover/render.mjs 0 869                 # one browser process per worker
python3 - <<'PY'
import os
code = [f for f in ['flyover.config.json', 'film.html', 'cam.js', 'lifts.js'] if os.path.exists(f)]
newest = max(os.path.getmtime(f) for f in code)
bad = [F for F in range(870) if not os.path.exists(f'frames/f{F:04d}.png') or os.path.getmtime(f'frames/f{F:04d}.png') < newest]
for i in range(0, len(bad), 50): print(','.join(map(str, bad[i:i + 50])))
print(len(bad), 'frames to redo')
PY
OUT=frames node $SKILL/engines/flyover/render.mjs <one printed line>   # at most 2 of these at a time
```

**R5. Every frame must be newer than the last code change.** MEASURED. One frame left over from older code is easy to miss in a 14.5 s film. Site A's 870 frames ran 22:20:03 to 22:23:39 after the last `film.html` edit at 22:19:59. The sweep above checks it (it compares against the film folder's own files; if you edited a file inside the engine instead, add it to the list).

**R6. Delete frames only after the final encode.** RULE OF THUMB.

---

## A14. Step 11: checks

| Check | Tool | Can it see the thing? |
|---|---|---|
| Camera numbers | `cam_check.mjs` | yes, numerically |
| Glide speed never dips | `tools/flow_check.py` on a 30 fps pass | yes, with limits (Q2) |
| Never zooms in | the camera code | yes; flow cannot prove it |
| One-frame jumps | `flash_scan.py` | yes, numerically |
| Frozen stretches | `dead_scan.py` | yes, numerically |
| Frame provenance | file times vs code times | yes |
| Frame count, durations | ffprobe | yes |
| "Looks as expensive as the approved film" | reviewers on stills and frame strips | partly, stills only |
| Lag, float, rhythm, sound | the director at full speed with sound | only a human |

**Q1. Optical flow.** MEASURED. Optical flow measures how far the picture moved between two frames by matching small patches. The original check compared every second frame from 0 to 8.2 s: a 160 × 160 patch at the frame centre, searched 70 px up and down, refined to a fraction of a pixel with a parabola through the three best matches. It flags any drop of more than 4% (or 0.6 px) between 0.1 and 7.3 s. Site A: cruise median 24.1 px per 1/30 s, low 20.3.

The packaged version of this check is `tools/flow_check.py` (`python3 $SKILL/tools/flow_check.py frames --step 2` on a `STEP=2` preview render). It measures 8 textured patches across one row instead of one centre patch, so a single piece passing the centre cannot fake a dip as easily.

**Q2. Know the tool's limits.** MEASURED.
- The original single-patch check, run on Site A's approved frames, printed the same median (24.1) and low (20.3) as the original script, and flags 21 drops. The biggest sit at 2.17 to 2.33 s, where the flying icons cross the centre patch (a spike, then the fall back to cruise). The on-screen speed also falls slowly through the whole cruise (about 817 px/s at 2 s to 671 at 7 s, computed from the camera) because the camera drifts back. So a flag is a place to look, never a verdict.
- The side patches meant to measure zoom hit the edge of their search window (plus or minus 2.17%), so flow cannot prove "no zoom-in".
- The camera code is the proof: the page speed comes from one integrated speed curve (K1), and the distance only grows from 0 to 9.25 s (K3).

**Q3. Flash scan.** MEASURED. Each frame shrinks to 384 × 304 grey and splits into an 8 × 8 grid. A cell scores `min(|c[n] − c[n−1]|, |c[n] − c[n+1]|) − |c[n+1] − c[n−1]|`: high when frame n differs from both neighbours while they agree. Flag scores above 6. Site A's final frames got 8 flags (6.3 to 17.5); the three opened showed no visible jump; f589 is mid-dive. A flag near 17 inside the dive's mask ramp is the same on the approved film (17.3 at f589, 17.5 at f591). Open every flag before calling it real or false.

**Q4. Dead scan.** MEASURED. A frame is near-static when the mean change from 10 frames earlier is under 0.35 (480 × 270 grey). The script fails runs over 30 frames, which is 1 s at 30 fps but 0.5 s at 60 fps. Judge the result in seconds. Site C's end hold changed 0.56 to 0.90 per frame thanks to the 2% creep: no dead frames.

**Q5. Count the frames in the final file.** MEASURED. 870 video frames, 14.500 s for both streams.

---

## A15. Step 12: encode and mux

**M1. Encode.** MEASURED settings (Site A): libx264, yuv420p, CRF 14, preset medium, 60 fps, 870 frames. CRF is the quality setting; lower is better and bigger. With the packaged engine:

```bash
python3 $SKILL/engines/html/encode.py landing-flyover        # reads frames/_meta.json (60 fps, frames 0..869), tags BT.709, counts the frames
```

What it does, as one ffmpeg line (useful if you have a full ffmpeg and want to see it plainly):

```bash
ffmpeg -framerate 60 -i frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 14 -preset medium \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 out/film.mp4
```

The colour tags were added after a reviewer found a file tagged BT.709 in one field and "unknown" in two others.

**M2. Mux without re-encoding the picture, and never with `-shortest`.** MEASURED. Muxing means putting the sound into the video file.

```bash
ffmpeg -i out/film.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out/film-sound.mp4
```

`-c:v copy` keeps the picture byte for byte (Site A's video bitrate matched before and after). `-shortest` with AAC drops trailing frames.

---

## A16. Step 13: sound

The fly-over's sound went through two versions. The second is the current method.

**Version 2 (Site A, retired).** 36 cues from 12 free library effects: a click for the button, four pops for the tiles, ticks for chips and icons, swooshes, a shutter for the overhead, a whoosh for the dive, an impact for the landing, ticks for title words. Every time came from the camera and lift code (the five section passes at 3.03, 3.53, 3.99, 6.08 and 7.19 s matched the computed heading crossings at 3.02, 3.53, 3.98, 6.08 and 7.19). MEASURED.

Three lessons from it (1 and 2 MEASURED on the mix, 3 a ruling from the director):
1. **A constant noise bed reads as hiss.** A "camera air" layer of shaped noise at −37 dB followed the camera speed to join the cues. The director heard a constant "shhh" and it was removed. After that the level fell to between −43 and −69 dBFS between sounds.
2. **The biggest move gets the loudest sound, and everything builds toward it.** The opening pops first competed with the dive. Rebalanced: pops −20 dB, dive −5, landing −11. Measured, the pops peaked about 11 dB under the dive.
3. **A tick on every element sounds robotic.** The director rejected the result as robotic and stock-sounding. That is why version 3 caps effects at 8 for the whole film.

**Version 3 (the current method).** Music carries the film; a few designed sounds punctuate it. Built and measured on Site D. The director's verdict on this mix is not recorded in these notes: NOT CHECKED by ear.

**SD1. Music.** RULE OF THUMB (prompt), MEASURED (Site D).
- A 15 s minimal track: soft pulse, warm low end, no vocals, 110 to 124 BPM (beats per minute).
- The landing at 9.97 s falls exactly on a downbeat (the first beat of a bar). With 4 beats a bar, bar length = 4 × 60 / BPM, so start offset = 9.97 mod bar length. At 120 BPM a bar is 2.0 s and the downbeats fall at 1.97, 3.97, ..., 9.97.
- It builds through the rise (7.75 to 9.25 s), drops to near silence for the overhead (9.25 to 9.47 s), and the full groove returns on the landing.
- With your own track: trim and offset it, and never time-stretch more than 3%.

**SD2. Generating the music (ElevenLabs).** MEASURED (Site D).
- A plain text prompt that asked for a build from 7 s, a near silence at 9.3 s and a drop exactly at 10 s did not follow the brief.
- A composition plan did. A plan is a list of sections with styles and exact durations. The first plan had a 670 ms "break" section and had to be redone; the working plan merged build and break into one 3 s section and described the break in seconds:

```json
{"composition_plan": {
  "positive_global_styles": ["minimal modern tech product launch", "warm soft synth pulse", "gentle plucks", "clean premium", "120 bpm", "instrumental"],
  "negative_global_styles": ["vocals", "cheesy", "EDM drops", "harsh", "silence gaps", "lo-fi hiss"],
  "sections": [
    {"section_name": "Intro pulse", "positive_local_styles": ["soft continuous synth pulse from the first second", "airy pads", "light hi-hat ticks", "steady, never silent"],
     "negative_local_styles": ["silence", "fade-in from nothing"], "duration_ms": 6970, "lines": []},
    {"section_name": "Build into break", "positive_local_styles": ["rising energy", "filter opening", "snare roll building for 2.4 seconds",
     "then a sudden near-silence breath for the last 0.6 seconds, one held soft pad"], "negative_local_styles": ["drop", "kick in the last 0.6 seconds"], "duration_ms": 3000, "lines": []},
    {"section_name": "Drop", "positive_local_styles": ["confident warm groove", "deep soft kick on the first beat", "full chords", "satisfying"],
     "negative_local_styles": ["harsh", "distorted"], "duration_ms": 3030, "lines": []},
    {"section_name": "Outro", "positive_local_styles": ["groove gently thinning out", "soft ending"], "negative_local_styles": ["abrupt stop"], "duration_ms": 3000, "lines": []}
  ]}}
```

- 6,970 + 3,000 ms puts the drop at 9.97 s. Measured on the result: the drop landed at 9.95 s, so the track was nudged 20 ms later. To find a drop: take the low band (under 160 Hz), its loudness every 20 ms, and the largest jump (mean of the next 0.3 s minus mean of the previous 0.5 s) between 7 and 12.5 s. Then confirm by looking at the beat onsets.
- Send it with `python3 $SKILL/engines/flyover/audio/eleven.py music audio/plan.json audio/music.mp3`. It prints the call and stops; add `--yes` only after you have said what it costs and got a yes. The key comes from `ELEVENLABS_API_KEY` and is never printed.

**SD3. The effects, each made for its moment.** RULE OF THUMB (the list), MEASURED (the prompts used on Site D, ElevenLabs sound effects, `prompt_influence` 0.6).

| Time (s) | Moment | Prompt used | Length (s) | Level (dB) |
|---|---|---|---|---|
| 0.15 to 0.32 | tiles pop off: one soft airy lift, not four clicks | soft airy whoosh lifting upward, gentle breath of air, warm, premium product film, no clicks | 1.2 | −10 |
| about 2.4 | the two icons pass the edges: one wide swoosh, panned left then right | smooth wide cinematic swoosh passing left to right, soft and warm, low-mid, no harsh highs | 1.0 | −9 |
| testimonial settles | one warm soft tap | (not used on Site D) | | |
| 8.66 | the rise: let the music build carry it, a quiet air layer | slow rising air whoosh building up over two seconds, soft cinematic riser, warm, no hiss | 2.2 | −12, 0.4 s fade |
| 9.30 | the overhead: the one signature sound for the product (a shutter if it captures or records, a soft tone if not) | single soft digital confirm tone, warm glassy bell, premium app notification, gentle | 1.0 | −10, onset on time |
| 9.84 | the dive: a short dark whoosh | short dark fast whoosh diving down, soft and deep, cinematic, no clicks | 0.8 | −10 (Site D shipped −5) |
| 9.97 | the landing: a deep soft impact with a long tail, on the downbeat | deep soft cinematic impact with long warm tail, subtle boom, premium, no distortion | 3.0 | −3 on its onset, 2.0 s fade (Site D shipped −6 on its peak) |
| 10.12 | one soft chime under line 1, nothing per word | very soft warm chime, single note, airy, elegant product reveal | 1.5 | −16, onset on time |

- Levels: the dive and landing levels in this table were corrected after measurement. As shipped on Site D (dive −5, landing −6 placed by its peak) the dive measured 2.4 dB louder than the landing, so the climax was not the loudest moment. The corrected levels passed every check in `tools/sound/check_mix.py` (`playbooks/sound-design.md`, section 12).
- Send the requests one at a time: several at once can be refused as "too many requests". Retry a refused one alone. RULE OF THUMB.
- Each sound effect request cost about 12 credits (MEASURED, from the API's own error message). Check the balance and tell the director the cost before spending anything; a 0-credit account refuses every request with a clear message.
- Keep the key in a `.env` file that git ignores. Read it into a shell variable; never print it, never paste it into chat.
- No key: pick free licensed sounds and a free licensed track (for example from mixkit.co) and write each link and licence in `audio/SOURCES.md`. Never commit the audio files of a third-party library to a public repo.

**SD4. Placing each effect.** MEASURED.
- Time every effect from the picture's own timeline, never by ear.
- Anchor: for a whoosh or a swell, its loudest point (on a 10 ms smoothed level) lands on the time; for a hit (a tone, a tap, an impact), its onset (the first moment over 10% of its peak) does. MEASURED: the Site D landing was placed by its peak, and its attack came 149 ms early.
- Pan from where the element sits on screen: left edge −1, centre 0, right edge +1; page x to pan = (x − 720) / 720. Sum to mono first, then equal-power pan: `L = cos((pan + 1) π/4)`, `R = sin((pan + 1) π/4)`.
- A 4 to 6 ms fade-in on every effect so nothing clicks at its start.
- Every effect soft and warm: low-pass at 10 kHz, nothing sharp above 8 kHz, no plastic UI clicks.

**SD5. The mix.** MEASURED (Site D).
- Music under the picture at −3 dB, with a gain envelope: full until 9.2 s, down 8 dB from 9.32 to 9.88 s (overhead and dive), back to −4 dB at 9.97 s, full again by 10.6 s, fading out from 13.3 to 14.5 s.
- One shared room: a 1.6 s reverb made from decaying noise (time constant 0.4 s), low-passed at 3.5 kHz, slightly different left and right. Effects send 25%, music 4%, returned at 0.5.
- Master: low cut at 35 Hz, a gentle shelf down above 12 kHz, loudness set to −14 LUFS integrated (LUFS: the loudness unit streaming platforms use) in three passes with a soft clip (tanh) between them, peak at most −1 dBFS, 1.2 s fade at the end. The first 0.4 s starts quiet, never on a hit.
- Measured on the result: about −14 LUFS; the landing was the loudest moment (−15 dB RMS from 9.95 to 10.4 s against −17.8 dB from 5 to 7 s); 870 frames, 14.5 s.

**SD6. You cannot listen, so check by numbers, then hand it over.** MEASURED.
- Plot the loudness against the cue times (a vertical line per cue) and check: every effect peaks on its moment; the landing sits on a downbeat; the loudest point is the landing; integrated loudness reads −14 LUFS; no hiss between cues; no tick on every element.
- Then say the sound is ready for the director to listen to. The director judges the sound.

---

## A17. The team loop that made Sites B and C

**One writer, three reviewers, one final judge.** MEASURED (the workflow that ran).

1. **Builder**, the only one who edits code: copies the approved pipeline, adapts capture, camera and film to the page, renders the seven stills and a sheet beside the approved film's frames, looks at them and fixes what is obviously wrong.
2. **Three reviewers in parallel**, on the stills and any frames they render themselves (never editing code): motion and camera; creative direction and brand fidelity ("would their team repost it"); provenance and capture quality (every element from the page, no banners, error boxes or blank pieces). Each scores 0 to 10; pass is 8; each lists exact fixes.
3. **Fix round** by the builder, up to two rounds.
4. **Render, sound, encode** by a renderer that edits only the audio and encode scripts.
5. **Final judge** extracts frames every 0.5 s, assumes something is wrong, and compares with the approved film at the same times.

Scores in round 1, all failing: Site B 6, 6, 7.5; Site C 5, 6, 6.5 (MEASURED). Most Site B and C rows in A18 came from these reviews; the capture problems (rows 6 and 7) the builder found and solved. What reviewers caught that the builders had claimed was fine: "nothing big blurs near the lens" (contradicted), "only 3 px of overhang" (contradicted), "the shorter bar fixes the hidden line" (contradicted). RULE OF THUMB: a builder's "fixed" is a claim until a reviewer has opened the frame.

On later builds the review rounds were cut to save time: Site C was rendered in the middle of its fix round with lighter motion blur, and Site D shipped with no review round. That trade is the director's call, and the delivery note must say which rounds were skipped. MEASURED.

---

## A18. Failure log (symptom, cause, fix, rule)

| # | Build | Symptom | Cause | Fix | Rule |
|---|---|---|---|---|---|
| 1 | A | Giant blurred colour blobs near the lens and in the end card's bottom corners; a tile flying past the lens at 5.4 s | A reference prompt's decoration was copied literally | Removed; only the four tiles that lift off the real button may pass soft, in the first 2.6 s | Learn a reference's idea, never its decorations. Every element comes from the page or the brand |
| 2 | A | A constant "shhh" under the film | A noise bed meant to join the cues | Removed | Quiet between sounds is fine. No noise bed |
| 3 | A | Opening pops as loud as the dive | Levels set per sound, not for the film | Pops −20, dive −5, landing −11 | The biggest move gets the loudest sound |
| 4 | A | The mix sounded robotic | A tick or pop on every element, stock sounds | Version 3: music-led, at most 8 effects, each made for its moment | Fewer, better sounds |
| 5 | A | Far text shimmer (prevented) | A big texture drawn small | Scale-2 capture, mipmaps, 16× anisotropic, 16 subframes | Always all four |
| 6 | B | A security error panel where the hero video should be | Default headless user agent blocked by the video host | Desktop Chrome user agent, automation flag hidden, retries with reload and backoff | Never show an error panel |
| 7 | B | Section positions moved in a full-page screenshot | Sections sized to the window height | Scroll-capture in 1440 × 900 strips, stitched | Compare a heading's y at two window heights first |
| 8 | B | A card played frozen | Its animation runs only in view and on the page's clock | Fake clock plus always-in-view observer; recorded 150 frames | Animated UI plays in its card |
| 9 | B | First frame 89% near-white, wordmark cut | Start point copied from another page; video segment started on a title frame | Start point 950 (tested five values); segment moved | Choose the first frame on purpose; it is the thumbnail |
| 10 | B | End-card tiles covered the logo and the main button for 4.5 s | Corner anchors copied from a page with a centred header | Anchors moved outside the card corners | Tiles never cover the brand |
| 11 | B | Hero chips ran through the subheadline | Recipe heights on a tighter layout | Chips 18 px at 8°, button 16 px | The page's copy wins over the recipe |
| 12 | B | A testimonial hid a stat's caption | Lift too high over a row behind it | 14 px, 6°, 8 px edge (reviewers' 30 and 20 still hid it) | Re-render the frames a lift crosses |
| 13 | B | 3D renders blurred near the lens at the frame edge | Lifted early and high | Window 450 to 100, z 28, 12° | Stand up only inside the sharp band |
| 14 | B | End-card video showed a banned colour and its own captions | Segment picked without a scan | Hue scan and freeze scan, a segment that proves the line | Scan every video segment you use |
| 15 | B | Pale film (luma spread 22 vs 63) | A white page, cards showing blank panels | Recorded card animations, main cards stood up to 110 px and 46° | Richness from real content only |
| 16 | C | Glide felt slow, half the motion energy | Short page, cruise 452 | Not fixed in the delivered film; options in K6 | Report cruise next to 1,092 before building |
| 17 | C | White seam under a lifted band | The slot under the slab was white | The band stays flat, its children lift, its slot filled with its colour (applied, not re-reviewed) | A slab never leaves a hole |
| 18 | C | Band hung past the page edges, texture stretched 3.9% | Padding clamped at the page edge but assumed 28 px | Padding read from the texture | Measure padding, do not assume it |
| 19 | C | Empty icon slots for 4.5 s, smudges on the floor | Fly-out on a slow glide; parked shadows | Small lift in their slots instead (applied, not re-reviewed) | Fly-outs only where slots leave the frame fast |
| 20 | C | Overhead showed squashed, blurred pieces | Lifts still up at 9.25 s | Every lift eased flat from 7.8 to 9.2 s (applied, not re-reviewed) | Everything flat by the overhead |
| 21 | C | Brand logo half soft for the whole end card | Focus 90 px in front of the card; GUESS: tile blur spreading onto it | Focus on the tiles' plane, tiles 32 px further out (applied, not re-reviewed) | Check the logo at full size on the hold |
| 22 | C | End title repeated the hero headline | The brief named the hero line | Not changed: the line was the director's call | The close says something new |
| 23 | C | White tiles vanished, marks read as loose symbols | Stroke too thin at small size | A 24 px border in the page's line colour plus its card shadow | Tiles must read at 32 px |
| 24 | C | The big band never sharp | Focus followed the terminal above it | A second focus pull onto the band (applied, not re-reviewed) | Focus follows what crosses the middle |
| 25 | C | A tile would have popped in mid-glide (caught by computing where its spot was) | One switch time for all tiles | A switch time per tile, after its spot leaves the frame | Never switch a visible thing |
| 26 | D | Three of four render processes died | `page.screenshot` timed out at 30 s; cause NOT CHECKED | Missing frames re-rendered in smaller batches; full flash and blank scan | Render must resume and retry |

---

## A19. The prompt (fly-over, version 3, generalised)

Paste this into Claude Code running on your own computer, in an empty folder. It asks for your inputs, captures your page, stops twice for your OK (the cut-out pieces, then seven stills), renders the picture, builds the sound and puts them together.

**Status.** Every part of this prompt ran in a real build: the capture, camera, focus, lifts, rise, dive and title on Sites A to D; the version 3 sound on Site D. The prompt as one piece has not been run end to end from a blank session: NOT CHECKED. Rendering starts Chromium on your GPU; approve it if Claude Code says it must run outside its sandbox.

```text
<inputs>
Before you build anything, ask me these in one message, each with the default shown:
1. The landing page: a link, or an HTML file in this folder.
2. The brand name as it should read on the end card.
3. The logo mark alone, without the wordmark: an SVG or PNG I put in this folder (default: take it from the page header).
4. The closing title in two parts: a plain statement, then a short tail set in italics. It must say something my hero headline does not.
5. Should the page's own product videos play inside their cards? (default: yes, when there are any)
6. Which sections to leave out (default: pricing, FAQ, newsletter sign-up, and any section with no product in it).
7. The one signature sound for the overhead moment (default: a shutter sound for a product that records or captures the screen, otherwise one soft click).
8. A music track and its licence, if I have one (default: you find or make one, see Sound in <build>).
When you have looked at the page, list the pieces you plan to lift and let me change that list before you capture anything.
</inputs>

<direction>
The film: 14.5 s, 1440 x 1152, 60 fps. One unbroken camera move over my real landing page, with music and a handful of designed sounds.
The set: my page rests on a pale studio floor, #F9FBFB at the centre shading to #F2F3F6 at the corners. The page has 24 px rounded corners and a broad, soft shadow.
The move: the camera begins low over the hero and travels toward the footer at an even pace while it keeps looking back up the page. Then it rises until the whole page lies below it as one long strip, drops onto the hero, and the hero settles as a card beneath a two-line title.
Focus: very shallow. Anything closer to the lens than the subject dissolves into blur; anything further away softens only a little.
Pieces: as the camera passes, real parts of my page come up off it (photos, chips, cards, the testimonial), rise toward the lens and tip up to face it, each casting a soft shadow on the page. Product videos keep running inside their cards, so the viewer sees the product at work.
Logo tiles: at the start, four small tiles carrying my logo peel up next to the hero button and leave the frame past its top corners. Three of them are pinned to the page around the hero, so they return in the overhead view and end up resting on the end card.
Type: the statement in Geist 500, the italic tail in Instrument Serif.
Real material only: everything on screen is taken from my page or my brand. Add nothing for decoration.
Never: a cut or a crossfade; the glide stopping, slowing or surging; the camera turning, swinging sideways, or a zoom that pushes in and then pulls out; glow effects; large blurred blobs or tiles drifting close to the lens; any words laid on the picture before the title appears; a hiss or noise bed under the sound; a click or tick for each moving element.
</direction>

<structure>
Five phases, the same on every page. Keep their times exactly:
- 0.00 to 8.20 s: the glide
- 7.75 to 9.25 s: the rise (it overlaps the end of the glide)
- 9.25 to 9.47 s: the overhead
- 9.47 to 9.97 s: the dive
- 9.97 to 14.50 s: the end card and title
The lift times below fit a typical page. Move each one to where my real pieces sit. Where my page has nothing to match (side icons, a testimonial, a card grid, a hero video), drop that move and tell me which ones you dropped.
Moment by moment:
- 0.00 s: the camera sits 56 degrees from straight down, 1,360 px from the point it aims at, aimed at the upper half of the hero. The hero product is sharp and its video is already running. Four 32 px logo tiles wait beside the button.
- 0.00 to 0.60 s: the glide starts from rest and eases up to half speed.
- 0.10 to 1.35 s: the button comes up 34 px. The tiles peel off, grow to between 90 and 150 px and hover beyond the two upper corners of the page. The chips under the hero come up 70 px and tip back 30 degrees.
- 1.25 to 1.60 s: the glide doubles to full speed while the hero drops behind.
- 1.45 to 2.75 s: the next section's two icons climb about 200 px, tip to 54 degrees and leave past the left and right edges near 2.4 s.
- During the glide: each section's main card or video comes up 100 to 120 px and tips to 46 degrees while it crosses the frame; its tags come up 30 px; card grids lift two at a time.
- 3.00 to 7.30 s: every remaining section goes by at that same even speed, in focus where it crosses the frame's centre, softer underneath.
- 5.45 to 6.30 s: the testimonial climbs from 22 px to 112 px, tips to 30 degrees and shows a 34 px white edge.
- 7.30 to 8.20 s: the glide slows down as the footer comes in.
- 7.75 to 9.25 s: the rise. The zoom-out runs at an even log rate; the tilt flattens between 8.15 and 8.95 s; the bottom of the page comes to rest 42 px above the bottom of the frame.
- 9.25 to 9.47 s: the overhead. The full page, centred, as a single long strip, drifting 3.5 % closer.
- 9.47 to 9.97 s: the dive. While the page grows, its upper edge stays locked to the top of the frame; everything under the hero fades away; then that top edge drops to y 283 and the hero lands as a card 1,018 px wide with 38 px corners and a soft shadow, its video still running. Three sharp logo tiles sit at its corners, and nothing else.
- 10.02 s: a white pill holding the logo and brand name (21 px) appears at y 44.
- 10.12 s: title line 1 at 74 px, a new word every 0.06 s.
- 10.36 s: the italic tail at 82 px in grey #8B8B92, a new word every 0.05 s. Each word comes up 16 px out of a 12 px blur over 0.34 s.
- 10.60 to 14.50 s: the hold. The card moves 2 % closer; the tiles drift by a few px.
</structure>

<build>
Capture
1. Load my page in headless Chromium through Playwright at 1440 x 900, device scale 2. Scroll to the bottom and back once, so lazy images load and scroll-triggered animations finish.
2. Tag each piece that will lift with a data-layer attribute: the hero button, chips, product mockups, feature photos, cards, the testimonial.
3. Save three things: the full page with the tagged pieces hidden; each piece on its own on a transparent background with a 28 px margin; and a JSON file holding each piece's position on the page.
4. For each product video: pause the page's own player, step through it at 30 steps per second of video and screenshot every step inside its card, so the film can play it.
Film page
5. One WebGL2 page, 1440 x 1152. A function seek(t) draws the frame for time t from scratch. Nothing may depend on timers or CSS transitions, and video frames are picked by t.
6. The page is one textured rectangle lying on the floor; each piece is its own textured rectangle at its own height. Draw them lowest first, without a depth buffer.
7. Generate mipmaps and switch on 16x anisotropic filtering for every texture. Without both, small far-off text shimmers.
Camera
8. Drive the glide from a single speed curve, and add it up over time to get the page position. Never key positions every half second: keys make the glide stop and surge.
9. Lens and pose: focal length 1,880 px, tilt 56 degrees, distance easing out from 1,360 px to 1,700 px and never coming back in, no turning.
10. Speed, measured against cruise (the full glide speed): 0 at 0 s; 0.5 at 0.6 s, held until 1.25 s; 1.0 at 1.6 s, held until 7.3 s; then down to 0.12 at 8.3 s. Set cruise from my page so the look point (the page point under the centre of the frame) reaches the top of my footer at 8.0 s. On a 9,160 px page that came to about 1,090 page px per second.
11. Lift windows: a section starts lifting when the look point is 1,100 to 1,250 px above it and is fully up when the look point is 300 to 350 px above it.
Focus
12. Depth of field for every pixel. For a pixel at depth d with the focus at distance F: in front of the focus (d < F) the blur radius is 75 (F - d) / d; behind it (d > F) it is 6 (d - F) / d. Never more than 120 px. Take 40 samples spread on a golden-angle spiral, and sample from the mipmap level whose size suits the radius. The focus tracks the piece passing through the frame's centre.
Lifts and shadows
13. A lifting piece turns about its horizontal centre line, its top edge coming toward the lens.
14. Each piece drops a shadow on whatever lies under it: its own silhouette filled with #1A2133, shifted by (0.10 z, 4 + 0.36 z) px, blurred by 7 + 0.5 z px, at 26 % opacity, where z is the piece's height above the page.
Rise and dive
15. Rise: zoom out on a log scale with a trapezoid speed profile, speeding up from 7.75 to 8.35 s, steady from 8.35 to 8.95 s, slowing to zero at 9.25 s. Between 8.0 and 8.5 s, blend from the glide camera to a camera that keeps the page's bottom edge on that 42 px line.
16. Dive: zoom on a log scale with a quadratic ease-in-out, and work out where the camera aims from the top edge you keep fixed. A rounded-rectangle mask closes in from page size down to the hero's outline while its corner radius grows from 24 to 38 px.
Render
17. Render on the real graphics chip through Playwright: --use-angle=metal on a Mac or --use-angle=d3d11 on Windows, plus --enable-gpu and --ignore-gpu-blocklist. 60 fps, with 16 subframes spread over 0.7 of each frame for motion blur. Split the frames over 3 or 4 render processes. Encode to H.264 MP4.
Sound
18. The music carries the film; designed effects mark a few moments. At most 8 effects in the whole film, never one per element.
19. Music: about 15 s, minimal, a soft pulse and a warm low end, no vocals, 110 to 124 BPM. Choose its tempo and start offset so a downbeat falls exactly on the landing at 9.97 s. It builds through the rise, drops almost to silence for the overhead, and the full groove comes back on the landing. With my track, fit it the same way: trim it, and never stretch its timing by more than 3 %. Without one: if I give you an ElevenLabs key, generate it from a composition plan with exact section lengths and tell me the credit cost before you spend anything; if not, pick a free licensed track and write its link and licence in audio/SOURCES.md.
20. Effects, each made for its moment (ElevenLabs when I gave a key, otherwise the closest free licensed sound, softened):
    0.15 s: one soft, airy lift as the tiles peel off (one sound, not four)
    about 2.4 s: one wide swoosh as the two icons leave, panned left, then right
    the testimonial settling: one warm, soft tap
    8.66 s: the rise; the music's build does the work, add only a quiet layer of air
    9.30 s: the overhead; my one signature sound
    9.84 s: the dive; a short, dark whoosh
    9.97 s: the landing; a deep, soft impact with a long tail, on the downbeat
    10.12 s: the title; one soft chime under line 1, nothing for each word
21. Every effect is soft and warm: weight in the low mids, nothing sharp above 8 kHz, no plastic interface clicks. Time each one from the film's own timeline: a whoosh's loudest point sits on its moment, a hit's first attack sits on its moment. Pan each to where its element is in the frame. The landing is the loudest moment, at least 3 dB above every other effect.
22. Mix: duck the music 4 dB under the dive and the landing and bring it back over 0.6 s. Effects and music share one soft, dark reverb of about 1.6 s. Master to -14 LUFS integrated with the true peak at -1 dBTP, a low cut at 35 Hz, a gentle high shelf down above 12 kHz, and a 1.2 s fade at the end. The first 0.4 s stays quiet; never open on a hit.
</build>

<gotchas>
- If this session cannot execute code on my machine, say so first: it can show a live preview, but the MP4 needs Claude Code.
- If the 46 Motion Skill is installed (~/.claude/skills/46-motion-skill), use engines/flyover and follow playbooks/landing-flyover.md instead of writing these files. If it is not, write capture.mjs, cam.js, film.html, render.mjs and a sound script in the film folder, and render on the real GPU as in step 17.
- Transparency shows what is underneath. A phone or card that fades out reveals the layers below it, so fade it toward the haze colour first and make it transparent only in its last frames.
- Keep most lifts small, 20 to 40 px. Lock the page before you time anything: when one section's height changes, everything after it moves.
- A logo tile near the lens turns into a large blurred blob. Only the opening tiles beside the button may pass soft at the top corners, and only in the first 2.6 s. After that, keep every tile far from the camera.
- Before any screenshot, take cookie banners, chat bubbles and pop-ups out of the page (remove them; never click accept or decline), and make sure a sticky header shows once, at the top.
- Pause or seek every video on the page before the full-page screenshot, or it catches a random frame.
- Some video players show a security error to a default headless browser. Use a normal desktop Chrome user agent and hide the automation flag. Never put an error panel in the film: find the real player and record it from inside, retrying with a reload. Do not hide every iframe, because video players live in them.
- If my sections are sized to the window height (a heading moves when the window gets taller), capture by scrolling a 1440 x 900 window and stitching the strips, not with one full-page screenshot.
- If my cards animate, freeze the page's clock, record them at 30 frames per second and play them inside their cards.
- The first frame is the thumbnail: make it bright, and make it show my product.
- If a lifted piece covers my page's own words, lift it less or later. My copy beats these heights.
- Every lift is flat again by 9.25 s, so the overhead is sharp.
- On the end card, keep the tiles outside the hero card's corners, never over my logo or my main button, and put the focus on the tiles' plane so my logo stays sharp.
- If the trimmed page is short and cruise comes out well under about 1,090 page px per second, tell me before you build on it.
- Check the motion before the final render: render a 30 fps preview and read it with optical flow (a measure of how far each part of the picture moved between frames). During the glide, page speed may not fall at any point, and the camera may only pull back, never push in.
- You cannot hear the mix. Plot its loudness against the cue times and check: every effect on its moment, the landing on a downbeat and loudest of all, -14 LUFS integrated, no hiss, no click for each element. Then tell me it is ready for me to listen. I judge the sound.
- If a render process dies, list the missing frames, render only those in small batches, and check that every frame is newer than your last code change.
</gotchas>

<start>
Make a folder called landing-film/, then put the questions in <inputs> to me. After that, capture my page. Show me the full-page screenshot and a sheet of every cut-out piece on bright magenta, then wait for my OK. Build the film. Show me stills at these seven times, side by side: 0, 1.6, 2.5, 5, 6.5, 9.3, 11 s. Wait for my OK before rendering. Render the picture first, then make the sound, then put the two together.
</start>
```

**Where this prompt comes from.** The six-part format (inputs, direction, structure, build, gotchas, start), the shape of the film and its starting numbers come from a free prompt another creator posted publicly on X: [the original post](https://x.com/twoclipping/status/2110329502676951367). That post grants no licence, so it is linked here, not reproduced. The prompt above is written from scratch in our own words and order.

- **From that post:** the 14.5 s length, 1440 × 1152 at 60 fps, the floor colours, the 24 px page corners, the five phase times, the 1,880 px focal length, the 56 degree tilt and the 1,360 to 1,700 px distance, the speed shares, the depth-of-field factors (75 and 6, capped at 120 px, 40 golden-angle samples), the shadow formula, mipmaps with 16x anisotropic filtering, 16 subframes over 0.7 of a frame, the end-card layout (y 283, 1,018 px wide, 38 px corners, the pill at y 44) and the title type (Geist 500 at 74 px, Instrument Serif at 82 px in #8B8B92, a word every 0.06 and 0.05 s).
- **Added or changed by our builds** (Sites A to D, Part A of this playbook, each number labelled there): cruise worked out from the page's own length (MEASURED: about 1,090 page px/s on a 9,160 px page), lift windows tied to the look point, three logo tiles pinned for the overhead and the end card, the 2.6 s limit on tiles near the lens, every capture fix (user agent, cookie banners, window-height pages, animated cards, iframes, video seeking), the render split and retry, the camera and focus checks, and all of the sound design (version 3).
