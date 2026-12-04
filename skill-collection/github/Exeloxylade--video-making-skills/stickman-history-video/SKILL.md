---
name: stickman-history-video
description: Make a stickman history / war / "simple history" explainer video in code (SVG stickmen, maps, armies, counters, karaoke captions, free neural voice, music + SFX) with ONE continuous camera (no cuts, zoom-out/pan/zoom-in between scenes). HyperFrames render. Tested 2026-10-31 with "The Fall of Constantinople, 1453" (63 s).
---

# Stickman history video: best route

Test film: `C:\Users\Ahmad\.kiro\crew\workspace\videos\stickman-1453\renders\stickman-1453-share.mp4` (63 s, 7.8 MB, rendered ~1.5 min).
Template (working, copy and edit): `template\index.html` + `template\script.json`.
Shared tools: `C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\` (`tts.py`, `words.py`, `world.js`, `stick.js`, `probe.mjs`).

```
script.json --tts.py--> voice.wav + timing.js (word times)
                          |
index.html: #world canvas with 5-8 .scene boards -> world.js camera keys at HFW.cue(seg, word)
            stick.js figures/armies keyed to words, GSAP pops/draw-ons keyed to words, HFW.captions
                          |
check -> snapshot (read the sheet!) -> fix -> render -> share copy -> audio measure
```

## Steps (in this order; ~25 min for a 60 s film)

1. **Story (5 min).** 6-8 beats, ~150-170 words for 60 s. Beat 1 = hook: the most dramatic fact + tease 2-3 payoffs ("a giant cannon, a chain, and seventy ships on a hill"). One joke/understatement every ~10-15 s ("Not great odds."). Last beat = the big consequence, ends on a question card. Check facts; use round, well-known numbers and say "around".
2. **Voice (1 min).**
   ```
   mkdir <proj>\lib,<proj>\assets ; copy tools\world.js,tools\stick.js <proj>\lib\
   python C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\tts.py <proj>\script.json --out <proj>\assets
   python C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\words.py <proj>\assets\timing.json
   python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out <proj>\assets --duration <len+1> --bpm 100 --mood epic
   ```
   Voice `en-US-AndrewMultilingualNeural`, `"rate": "+15%"` (~160 wpm, energetic). Copy hyperframes.json/meta.json/package.json from the template's project.
3. **Boards.** One `.scene` div per beat (1920x1080, `data-x/y/w/h` = its place on `#world`). Lay boards on a grid with 480 px gaps so zoom-outs show neighbours. A board can be reused later (the map is visited 3 times: intro, chain, ending).
4. **Characters.** `Stick.make(sel, {color, hat, item, scale})` and `Stick.army(sel, {n, cols, dx, dy, color, hat, item, seed})`; `.keys([{t, pose, x, y, face, flip}])`. Poses: stand walk run march point cheer think shrug sad fight block sit fall dead. Faces: happy sad angry shock smug dead. Faction = colour (red Ottoman, purple Byzantine). Change pose/face ON the word (`t: C("mehmed","determined")`).
5. **Motion graphics on words.** Badges/numbers pop (`back.out`), walls/arrows/routes draw on (`stroke-dashoffset`), territory fades in, counters count up (cubic out, 1-1.2 s), flags swap, cannon recoil + flash + ball arc + cracks. Every 3-7 s something new moves.
6. **Camera.** `HFW.camera([...])`: hold each board (push 0.03-0.06), move ~1 s around each segment start (`C(seg,0)-0.4` to `C(seg,0)+0.7`), `via:"out"` between far boards (zoom-out-pan-in = the transition), `via:"direct"` to zoom INTO a detail rect (walls, the hit point). End: zoom out to ALL boards = recap.
7. **Captions + sound.** (Music clip `data-duration` = the music file length you generated, not the film length.) `HFW.captions("#cap")` inside `<div id="capHost" class="clip"><div id="cap">`. Music 0.15 under the voice. Whoosh on each camera move, pop on badges, impact on the hook, the big hit and the end card, riser 2 s into the end card.
8. **Test.** `check --json` (print findings only), `snapshot --at` every ~3 s, READ the contact sheets, fix, render, `ffmpeg` share copy, `audio --json`.

## Rules

- Hidden draw-on lines: `pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"`, animate offset to 0.
- Detail rects for the camera are in WORLD coordinates (board x/y + inner x/y), 16:9.
- `.clip` elements that need a full-frame box (end card) get `position:absolute; inset:0` yourself.
- Keep scene labels >= 28 px at the zoom they are seen; tiny labels in the final overview are fine (check warns).
- Write project files with full paths: `[IO.File]::ReadAllText("index.html")` resolves against the WORKSPACE, not `cd`.
- Text over a coloured fill: white, >= 30 px (purple + cream label failed contrast).

## Lessons from the 1453 test

| Found | Fix |
|---|---|
| Captions blank in render, fine in Chrome | Dynamic innerHTML must be in a non-clip child of a clip host |
| Caption words glued together | Spacing via span margin, not join(" ") (inline-block eats spaces) |
| Army legs a tangled mess | Rows: back rows higher, smaller, half-step offset, drawn first |
| Dead/fall pose drew a broken shape | Whole-body rotation (`body`, `lift`) around the feet |
| Chain shot showed mostly land | Detail rect moved to the real chain coords; check snapshot of each detail shot |
| Final overview squeezed in a corner, end card top-left | Overview rect = world bbox centred; end card needs inset:0 |
| "½ TON BALLS" on screen 0.46 s | Show a badge on an EARLIER word, inside the next camera rect |
| Edits silently not applied | ReadAllText needs an absolute path |
| 2nd test "Why Rome split" (34 s): scaffold -> voice -> build -> finish took ~6 min | Route generalises; reuse ONE map board with detail rects for several beats |
| Zoom-in rects cropped the badges at the bottom | Put detail rects so badges sit in the middle third; snapshot each zoom |
| Faded region (opacity 0.15) behind white label failed contrast | Fade to a dark colour (`#5d4a3a`) instead of low opacity |
| Mix -19 LUFS | `tts.py` now normalises the voice to -15 LUFS -> mix ~-16.8 |

## Armies marching along map arrows

```js
// path needs pathLength="1"; arrow head is an SVG <g> shaped like a chevron
HFW.arrow("#route", C("seg","marched"), 2.0, "#routeHead");
Stick.army("#g-blue", { n: 6, cols: 3, dx: 30, dy: 10, color: "#2e6fd1", hat: "helmet", scale: 0.55, seed: 11 })
  .keys([{ t: 0, pose: "stand", x: 0, y: 0, face: "angry" }])
  .along("#route", C("seg","marched") + 0.3, 2.0, { pose: "march" });   // start 0.3 s after the arrow
```
Same easing as `HFW.arrow`; the block trails the tip by its own width (+40 px, `gap`). Flips to face the way it walks.
Use a small scale (0.4-0.6) on maps.

## Ideas that fit this format

Map arrows for army moves (draw-on path + small army walking along it), split-screen "vs" counters, a calendar flipping days for sieges, a king's crown falling off on defeat, labels on stickmen ("ORBAN", "EMPEROR"), side gags (one soldier at the back with `shrug`/`shock`).
