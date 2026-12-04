---
name: video-automation
description: BRANCH 1 - VIDEO MAKING. START HERE, then read QUALITY.md before anything else. For any automated video (finance/news documentary explainer, stickman history/war explainer, 3D how-it-works explainer, AI news report, map/travel video, 3D intro, Shorts). Picks the right format skill, holds the shared tools (free neural TTS with word timings, continuous-camera runtime, stickman rig, captions, music/SFX, one-command check+render+measure) and the rules every format follows: code only, one continuous camera, no hard cuts.
---

# Branch 1: Video Making (router + shared toolkit)

> **STOP. Read `QUALITY.md` (same folder) first.** It is the bar every film must pass: the fixed path,
> what must be in the video, the not-a-slideshow rules, and the good/bad checks. A film that breaks a MUST is not done.

## 0. Pick the engine first

| The user wants | Engine | Start with |
|---|---|---|
| A video in the look of a reference channel (drawn stickman, storybook, cartoon, photo-like), made fast and long, pictures drawn by AI | **Automated Lunch Free** (the app: Google Flow pictures + code camera + overlays) | skill `automated-lunch-free-make`; `npm run make -- --topic "..." --style <id> [--funny low\|medium\|high]` |
| Exact motion design, real-data charts, real footage, real documents, one continuous camera | **Code films** (this skill + the format skills below, HyperFrames) | section 1 below, the `vm` command |
| "Match this video", "add this reference" | **REVA** (Branch 2) first, then deliver to one of the two above | skill `reva`: `reva start` / `measure` / `deliver` |

App styles live in `C:\Users\Ahmad\OneDrive\Documents\A AGENTIC AI WORKS\Agentic AI\Automated Lunch Free\styles\`.
A style made from a reference **wins over the app's preset** (style mode). Check one with `npm run style-check -- <id>`,
test its pictures with `npm run style-test -- --style <id>` (pass = 6 of 8 beats), rules in that app's
`docs\reference-styles.md`. The "no cuts" rule in section 4 is for code films; an app video follows its style
(a reference that hard-cuts every 3.4 s gets hard cuts).

## Quick start: one command, one settings file

```
set VM=C:\Users\Ahmad\.kiro\crew\skills\video-automation\vm.cmd
%VM% new my-film --from indo-crash      copy a working project (code, settings, fonts, flags)
  edit  videos\my-film\script.json        your words, one segment per beat
  edit  videos\my-film\project.json       voice, data, photos, footage, map, sound
  edit  videos\my-film\src\film.html      the scenes (keyed to voice words with S/W/E)
%VM% status my-film                       what is done, what is next
%VM% all my-film                          every step not done yet, then check
%VM% snap my-film                         contact sheets - READ them
%VM% render my-film                       render + share copy + loudness
```
Steps in order (each skips itself when done; `--force` redoes one): `voice` -> `data` -> `photos`
-> `footage` -> `flags` -> `map` -> `sound` -> `build`, then `check`, `snap`, `render`.
Photos stop on purpose the first time: open `assets\_hunt_<name>.jpg`, set `"pick": N`, run again.

Code layout (`video-automation\`):
| File | Job |
|---|---|
| `vm.py` / `vm.cmd` | the command |
| `vmkit\paths.py` | every machine path (ffmpeg, skills, Automated Lunch Free) - change here only |
| `vmkit\project.py` | reads `project.json` (format documented at the top of the file) |
| `vmkit\steps.py` | one function pair per step: `*_done()` and `*_run()` |
| `vmkit\util.py` | run commands, two-pass loudness, JSON |
Older per-tool commands below still work; `vm` calls them for you.

Two branches:
- **Branch 1, Video Making** (this skill and the format skills below): makes videos.
  GEM (`gem-3d-world`, Generated Epic Motion) is part of it: 3D world Shorts with their own `gem` command.
- **Branch 2, REVA** (`reva` skill): studies a reference video, measures its techniques, and writes them back into these skills. Use it when the user says "match this video / style".

## 1. Pick the format

| Want | Skill | Look | Test film |
|---|---|---|---|
| Finance / markets / news documentary | `tscs-finance-explainer` | Paper + contour lines, red accent, real-data charts, photo cards, real news clips, chapter slates | `indo-crash` (v2) |
| Charts from real numbers (any format) | `finance-charts` | Yahoo Finance + World Bank data, D3 charts that draw on to the voice | `technique-lab\linechart` |
| History, war, "simple history" | `stickman-history-video` | SVG stickmen, armies, maps, counters, real photos | `stickman-1453`, `stickman-1453-photo`, `rome-split` |
| How a machine / tech works | `3d-explainer-video` | Three.js single-take fly-through, x-ray, labels | `how-jet-engine-works`, `how-a-lock-works` |
| AI news (model, paper, method) | `ai-news-video` | Real document pages, zoom + highlight, rebuilt charts | `ai-news-test` |
| Places, routes, "top spots" | `map-video` | Real satellite flight, border draw, pins | `yogyakarta-spots` |
| Simple animated map (zoom in, a line, names) | `animated-map` | Paper vector map, d3-geo + Natural Earth, one command | `script-map.mp4` (Jakarta → Bandung) |
| Short 3D logo/title intro | `3d-motion-video` | Three.js hero object + title slam | `3d-intro-test.mp4` |
| Business Short in a low-poly 3D world | `gem-3d-world` | One toon world, one camera, numbered titles, dollhouse dive | see that skill |
| Drawn "why / how did they" explainer in a reference look | the app, style `stickman-why-explainer` | Round-head stickman storybook, drawn numbers, hard cuts every ~3.4 s, Funny drawing levels | `why-don-t-we-ride-zebras` (app project) |
| 3D world business Short (Davin Azhar look) | `gem-3d-world` (GEM) | Low-poly world, one camera, cards, tags, cutaway, night; styles `warung` + `kolam`; own `gem` command | `warung-lintas` (35 s), `nila-terpal` (2m 16s) |
| Any of the above as a Short | this skill, 3c | 9:16 boards | `short-spartans` |

All under `C:\Users\Ahmad\.kiro\crew\workspace\videos\<name>\renders\*-share.mp4`. Gallery: `videos\research\gallery.jpg`.

Time to make (this PC, after the skill was written): stickman 30-35 s ~6 min, stickman 60 s ~20 min,
3D mechanism 30 s ~25 min, AI news 60 s ~20 min, vertical short 20 s ~10 min. Render ~1-3 min each; map bake +14 min.

Mix them: a stickman film can open on a `map-video` bake; a news film can cut-free into a 3D shot by zooming into a board that holds a Three.js canvas.

## 2. The best route (every format)

1. **Research + facts** (format skill says where). Write `research.md` with sources.
2. **Script** `script.json`: 6-10 segments, one idea each. Hook first (most dramatic fact + tease the payoff). ~150-170 wpm for stickman/news, ~140 for 3D.
3. **Voice**: best = Gemini voice with feeling via Automated Lunch Free (`tscs-finance-explainer` -> "Voice with feeling"; `scripts\voice-script.js`). Free fallback: `python tools\tts.py script.json --out assets`. Both write `voice.wav`, `timing.json`, `timing.js`. Then `python tools\words.py assets\timing.json` to pick cue words.
4. **Sound**: `python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out assets --duration <len+1> --mood dark|epic|bright`.
5. **Build**: finance / news documentary -> `vm new <x> --from indo-crash` (NEVER blank). Other formats -> `tools\scaffold.ps1 -Format stickman|3d|news -Name <x>` copies that format's tested film. Key EVERY change to a word: `HFW.cue(seg, word)`.
6. **Finish**: `powershell -NoProfile -ExecutionPolicy Bypass -File tools\finish.ps1 -Project <dir>` = check + snapshots + render + share copy + loudness. READ the contact sheets. Fix. Repeat once or twice.

## 3. Shared tools (`C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\`)

| Tool | Job |
|---|---|
| `tts.py` | Free neural voice (edge-tts) with real word times; `--engine sapi` offline. Paid TTS later = new engine returning wav + word times |
| `words.py` | List words with index + time, for cue keys |
| `world.js` | 2D continuous camera over one big `#world` canvas: `camera`, `cue`, `captions`, `arrow`, `count`, `highlight`, `onFrame` |
| `stick.js` | Stickman rig: 14 poses, 6 faces, hats, items, armies |
| `scaffold.ps1` | New project from a format template |
| `finish.ps1` | Check -> snapshot -> render -> share copy -> LUFS |
| `probe.mjs` | Headless debug: eval JS at times, `SHOT=1` screenshots |
| `get_image.py` | Free-licence photo from Wikimedia Commons (PD/CC0/CC BY/BY-SA only) + `credits.js` |
| `..\reva\scripts\sfx_probe.py` | (Branch 2 tool) measure transition sounds in your film or a reference |
| `image_hunt.py` | BEST photo for a subject: many queries + Commons categories, numbered thumbnail sheet to judge by eye, `--pick N` saves full size + credit + licence + source URL. Use this for anything a viewer will look at closely (company HQs, leaders, landmarks). |
| `thumbnail.mjs` | 1280x720 (or 1080x1920) thumbnail from a project frame, captions + credit chips hidden |
| `get_footage.py` | Free-licence video clip from Wikimedia Commons (or a local file), cut + converted + credited |
| `footage_hunt.py` | BEST real footage: `search` (YouTube, facts + thumbnail sheet), `shots` (download a section at 1080p, one frame per shot / every 6 s), `cut --as <clip>` (one continuous shot, 1920x1080, light grade, credit). For full-bleed b-roll: QUALITY.md section 7 |
| `sfx_kit.py` | SOFT sound kit (swell_a/b/c, swell_long, pop_a/b, hit) measured on the reference; `--voice` writes `sfx_gains.json` (each volume set against your voice). Run by `vm sound`. QUALITY.md section 8 |
| `make_audio.py` (in `C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\`) | Music bed + whoosh/pop/impact/riser SFX; `--duration --bpm --mood epic|dark|bright` |

## 3b. Real photos in a code video (tested in `videos\stickman-1453-photo`)

```
python tools\get_image.py "Theodosian Walls Istanbul" --out <proj>\assets --name walls   (--list to see, --pick N)
```
Board: `<div class="photo scene" id="phWalls" data-x.. data-w="1920" data-h="1080"><img src="assets/walls.jpg"><div class="tag">THE REAL WALLS, TODAY</div></div>`
(`.photo` = cream 14 px frame, object-fit cover). Put photo boards in a row ABOVE the drawn boards, so the camera
"zooms out" from the drawing up to the real thing and back = the drawing-to-reality reveal, no cut.
Credit chip: a clip host over the photo's time window, text from `window.__CREDITS[name]`:
"Photo: <author> / Wikimedia Commons, <licence>", top-right, 28 px. `check` warns it is on screen short; that is fine for credits.
Photo boards at negative x/y: widen the final overview camera rect (and `#world`) to include them, or the recap clips them.
`get_image.py`: run with `--list` first to see results (index 0-7), then again with `--pick N` to download.

**Real footage** (tested `videos\_footage-test`): `python tools\get_footage.py "robot arm" --out <proj>\assets --name clip --list`
then `--pick N --start 2 --dur 7` -> `assets\clip.mp4` (H.264, 1280 wide, no audio, keyframe every 10 frames) + credit.
For a company demo / GitHub video you downloaded yourself: `--file <path> --credit "OpenAI demo video"`.
Board: `<div class="tv scene" id="footage" data-x.. data-w="1920" data-h="1080"><video class="clip" src="assets/clip.mp4" data-start=".." data-duration=".." muted playsinline></video></div>`.
Two rules from the test:
1. A `<video>` with `data-start` may NOT sit inside another timed element (`video_nested_in_timed_element` error).
   When a world has footage, make `#worldHost` a plain untimed div: `<div id="worldHost" style="position:absolute;inset:0">`.
2. The clip must run until the camera has left its board: `data-start + data-duration` >= the next camera move
   (a clip that ends early leaves a BLACK board). Cut it long enough with `--dur`.

## 3c. Vertical shorts (1080x1920) - tested `videos\short-spartans` (21 s, -15.5 LUFS)

- Root `data-width="1080" data-height="1920"`, viewport + html/body 1080x1920. `world.js` reads the size from the root.
- Boards 1080x1920 (all camera rects 9:16!). Gaps 240 px. 3-4 boards for 20-30 s.
- One giant number per board (230-300 px), words <= 4 per board.
- Captions in the middle-low band (`top: 1250px`, 78 px, 14 px stroke): clear of the app UI at the bottom and right.
- ~166 wpm (`rate +18%`), hook word in the first 0.5 s, a twist ("Sort of.") by 3 s.
- Badges must sit inside every zoomed rect that shows them (snapshot each zoom).

## 3d. Paid TTS later

`tts.py` engines return `(wav, [(word, start, end)])` per segment; everything after that is engine-free.
To add ElevenLabs / OpenAI / Azure: write `def <name>_one(text, voice, out_wav) -> words` using the API's
word timestamps (ElevenLabs `with-timestamps` returns per-character times: merge to words), add it to
`--engine` choices, and keep `timing.json` the same. Put the API key in an env var, never in script.json.

## 3e. Retention checklist (run before `finish.ps1`, from research Top 15)

| Check | How we do it |
|---|---|
| Hook in the first line, payoff teased | Segment `hook` = most dramatic number/claim + "it came down to X, Y and Z" |
| Loop opened early, paid late | Hook names 2-3 things; each gets its own beat later; ending answers the hook |
| Nothing static | Camera push 0.03-0.06 on every hold; something new every 3-7 s (pop, draw-on, count, pose) |
| Pace fits format | stickman/shorts `+15..+18%` (~160-166 wpm), news `+12%`, 3D `+5%` |
| One idea per frame | Board text = 2-4 keywords said aloud; no paragraphs except a highlighted document |
| Numbers animated | `HFW.count` + pop SFX; dates as badges |
| Joke / twist every 10-15 s | Understatement badges ("NOT GREAT ODDS", "SORT OF"), a confused stickman |
| Captions | 1 line, current word gold, >= 1.5 s per line |
| Facts + licences | `research.md` / `facts.md`; `credits.js`; source chip on screen |

## 3f. Title + thumbnail

Title formula (40-60 chars): subject + superlative/twist + number. e.g. "How 70 Ships Crossed a Hill and Ended an Empire",
"This AI Keeps 99.6% of Its Score With 1/3 the Compute".
Thumbnail: `node tools\thumbnail.mjs --project <proj> --at <s> --words "70 SHIPS OVER A HILL" --big "1453" --side right`
(renders the frame from the project with captions/source chips hidden; `--video <mp4>` works too; `--vertical` for 1080x1920).
2-4 huge words, last word in the accent colour, text on the emptier side, one giant number. Read the PNG before using it.
The words and number are drawn ON TOP of the live frame: pick `--at` on a frame with empty space on `--side`, and never one
that already shows big text or your own hero number (the blind test got "21,000" three times). Output: `<proj>\renders\thumb.png`.
`--big` is ONE short token (a number like `1453`, `94%`, `1/3`); longer text auto-shrinks but reads worse. Put words in `--words`.

## 4. Rules (all formats)

- **No cuts.** Scenes are boards on one canvas (2D) or places in one 3D world. Transitions = zoom-out-pan-in, push-in to a detail, fly-through, morph. Camera always moving a little (push 0.03-0.06 on holds).
- **Voice is the clock.** Visual change on the stressed word; something new every 3-7 s.
- **Code only**: SVG/CSS/HTML/Three.js + GSAP. Real images/documents only from licensed or quoted sources, credited on screen.
- **HyperFrames contract**: `.clip` + data-start/duration; one paused GSAP timeline registered last; per-frame drawing in `hf-seek`; no network, timers or unseeded random at render; data in local `<script src>` files.
- **Dynamic text** (captions, counters) inside a non-clip child of a clip host.
- **Captions**: 1 line, <= 5 words, current word gold, thick black stroke, bottom 70 px.
- **Text**: >= 28 px at the zoom seen, >= 0.5 s + 0.3 s/word on screen, contrast >= 3:1 (dark plate over images).
- **Sound**: voice 1.0, music 0.12-0.18. Documentary / news films use the SOFT kit from `tools\sfx_kit.py` (made by `vm sound`): a warm `swell_a/b/c` on about 60% of the cuts (start 0.35 s before the cut), `swell_long` into chapter slates (0.65 s before), `pop_a/b` when a chip lands, `hit` on a stamp. Volumes come from `assets\sfx_gains.json` (swell 17 dB, pop 24 dB, hit 20 dB under the voice), never typed by hand. Do NOT use `swish_*`, `tick`, `thud`, `whoosh_*` or `riser` in documentary/news films: measured as clicks (0 ms attack, 1.5-2 kHz) or long hiss, and the user found them annoying. Check with `C:\Users\Ahmad\.kiro\crew\skills\reva\scripts\sfx_lab.py events <video>` against the reference numbers in QUALITY.md section 8. Target ~-14 LUFS, peak <= -1 dB.
- **Windows**: `npx.cmd`; absolute paths in `[IO.File]` calls; UTF-8 no BOM; `Start-Process` for long jobs; re-read a just-written image if "not found".

## 5. Research

`C:\Users\Ahmad\.kiro\crew\workspace\videos\research\viral-styles.md`: what makes each format work (hooks, pacing, visual gags, retention) and the free data/image sources.

## 6. Index of tested films (`C:\Users\Ahmad\.kiro\crew\workspace\videos\`)
Contact sheet: `videos\research\gallery.jpg` (12 films). Copy the closest one as a start point.

| Format | Film folder | Length | Notes |
|---|---|---|---|
| Stickman | stickman-1453 | 63 s | armies, siege, thumb.png |
| Stickman + photos | stickman-1453-photo | - | photo boards, thumb.png |
| Stickman | rome-split | 34 s | fast route (~6 min) |
| Stickman (blind) | great-wall | 45 s | built from docs only |
| Stickman short | short-spartans | 21 s | 1080x1920 |
| 3D | how-jet-engine-works | 46 s | labels a bit small |
| 3D | how-a-lock-works | 32 s | thumb.png |
| 3D (blind) | how-bike-gears-work | 40 s | built from docs only |
| AI news | ai-news-test | 59 s | paper capture + boxes |
| AI news | ai-news-visual-routing | 48 s | news_pipeline.py route |
| AI news (blind) | ai-news-blind | 42 s | built from docs only |
| Footage board | _footage-test | 9 s | untimed #worldHost rule |
| Map | yogyakarta-spots | 60 s | border draw + 8 spots |
