# Issues log: verified bug fixes

Scan this before you debug anything. Every entry is a real failure with its cause and a fix that was checked. Unverified fixes are not logged here.

Two parts:
- Part 1: environment, engine and tool gotchas (I1 to I49). Each one happened while building or packaging the engines in this repo.
- Part 2: bugs fixed inside past films, written as symptom, cause, fix. The film-level failures (how a shot looked wrong to the director) are in `notes/corrections.md` and in each playbook's failure table.

Add to it the same way: `symptom -> cause -> fix @ file:line`, and only once the fix is verified on the rendered output.

## Part 1. Environment, engine and tool gotchas

Format: the rule, then the failure that taught it, then a label (TESTED means it was run in the build that packaged this code).

- **I1.** Run every command that starts Chromium outside the Claude Code sandbox. Failure: `bootstrap_check_in ... Permission denied`. TESTED.
- **I2.** Local servers need the sandbox off (or `allowLocalBinding`). Failure: `EPERM listen 127.0.0.1`. TESTED.
- **I3.** Never `--disable-gpu`. WebGL draws black and the render exits cleanly. From an earlier pipeline.
- **I4.** WebGL films print their renderer; "SwiftShader" in gpu mode means the real GPU was not used. TESTED: Metal on an Apple M5; SwiftShader is ~75x slower on a glide frame.
- **I5.** A page error stops `window.ready`, so the render waits for its timeout (180 s). Read the PAGE ERROR lines first. Usual cause: a duplicate top-level name across shot files.
- **I6.** Frames go into ffmpeg as PNG over a pipe. Stripped builds have no rawvideo. TESTED.
- **I7.** Never mux with `-shortest`. Pad or trim the audio to the video length first. TESTED.
- **I8.** fps comes from `frames/_meta.json`. A 30 fps encode of a 29.97 page drifts.
- **I9.** Delete or ignore frames past LAST. Stale frames from a longer cut once ended up in the film.
- **I10.** Wait for `document.fonts.ready` before measuring text. A Google Fonts link needs the network at render time; local font files make renders repeatable (one determinism flag was seen once with web fonts, cause unknown).
- **I11.** No SVG `<text>` under a scaling camera (Chrome caches its layout).
- **I12.** Fractional `translate()` for anything that moves. `left`/`top` stepped 1 px every other frame.
- **I13.** Shadows and reflections tile above ~4x zoom. Switch them off before a big scale; draw big glows as gradient divs.
- **I14.** Cuts on whole frames. Subframes stay inside their shot.
- **I15.** Fast moves (100 px/frame or more) need 64 subframes; samples from speed, copies at most 1.5 px apart.
- **I16.** One browser process per worker (~7x the throughput of pages in one browser, MEASURED).
- **I17.** Check free disk before subframe renders. MEASURED: a full film's subframes reached 18 GB and died with ENOSPC at 14k subframes. After the disk filled, iCloud turned files under Documents into "dataless" placeholders and every Playwright launch hung forever (`ls -lO` shows `dataless`; `find <dir> -flags +dataless` lists them). `mb.py` deletes subframes as soon as their frame is written.
- **I18.** `-nostdin` on every ffmpeg call. Inside a `while read` loop, ffmpeg ate the loop's input and only the first file was processed.
- **I19.** Some ffmpeg builds must run from their own folder (`Library not loaded: libavdevice.dylib`). TESTED.
- **I20.** Read audio by finding the WAV `data` chunk. ffmpeg's WAV starts with a LIST chunk, and a fixed 44-byte skip read noise and a click.
- **I21.** A browser check can read OLD code: the server sends `Cache-Control: no-store`, and a cache-buster on the page URL helps when checking in an open browser.
- **I22.** A hidden browser pane freezes time: `requestAnimationFrame`, ResizeObserver and CSS transitions do not run while a check runs in a pane you cannot see. Do measurements in the headless renderer, not in a hidden pane.
- **I23.** The computed `font` shorthand is empty when `font-variant-numeric` is set; copy the longhands. TESTED.
- **I24.** At device scale 2 the fast CDP capture returned 1920x1080; 4K stills use Playwright's screenshot. TESTED.
- **I25.** With Playwright's clock paused, the page's own timers and animation frames never fire; wait on the node side. TESTED.
- **I26.** Viewport chunks, not one full-page shot: 100vh sections stretched.
- **I27.** Hide sections by headings outside the nav; guard against tiny "sections". TESTED.
- **I28.** At 60 fps, holds need at least ~1.5 %/s of creep, or consecutive frames encode identical. TESTED.
- **I29.** Animating a width inside wrapping text re-wraps words on one frame. Break lines by hand. TESTED.
- **I30.** An exit that leaves the frame before the cut leaves an empty frame (a flash). Cut while the element is still in frame, on the fastest frame. TESTED in the demo.
- **I31.** A shot's first frame is already in motion (39 % in), never an empty frame. TESTED in the demo.
- **I32.** Spinning digits need their own speed in the motion-blur estimate, or they strobe. TESTED.
- **I33.** Lifted text on a light UI: weak shadows, or a ghost copy appears. TESTED.
- **I34.** Exploded slabs are opaque; see-through slabs show grey walls. TESTED.
- **I35.** Exploded heights fall toward the camera; check overlaps with numbers. TESTED.
- **I36.** Blend camera poses in clip space for straight screen paths (explode). Glide's strike still bends (flagged by check.mjs, NOT FIXED).
- **I37.** A cut inside a whip is invisible to cut detection; the flash scan false-alarms inside whips. TESTED limits.
- **I38.** A glide-speed check from pictures needs texture; use the camera maths as the gate. TESTED limit.
- **I39.** Find the music drop as the FIRST big low-end jump, not the biggest. TESTED.
- **I40.** Early drop: fill the opening with an earlier copy of the track. TESTED.
- **I41.** ffmpeg's `-r` resampling mislabels contact sheet times (a "15.0 s" frame from a 14.5 s film); pick frames by number. TESTED.
- **I42.** After any slice-replace edit of a script, grep that every named step still exists. A de-esser, the ducks and an EQ vanished from a mix that way.
- **I43.** Re-mux after the final mix if the sound process may still be writing. A torn track shipped once.
- **I44.** Whisper word times drift across pauses; transcribe speech islands separately. MEASURED up to ~0.8 s.
- **I45.** Measure only from a reference of 1080p or more; below that, find a better copy or say the remake is approximate.
- **I46.** A local video that cannot be seeked plays as one still frame. Symptom: all 120 frames in `cap/vid/mock/` were pixel-identical (mean difference 0.000) and the end card showed an empty product card. Cause: the static server ignored HTTP Range requests (requests for one slice of a file), and a browser cannot seek a video without them, so `currentTime` stayed at 0 after every seek. Fix: answer Range requests with `206 Partial Content` @ `lib/pw.mjs` (`serve`). TESTED: seeks to 1, 2 and 3 s returned 1.00, 2.00 and 3.00 s; the demo capture's `f0000` and `f0060` now differ (mean difference 8.4) and the end card shows the filled chart.
- **I47.** Seek a video to the middle of a frame, not its start. Symptom: after I46, every third captured frame repeated the one before it in the first 1.7 s of the demo video (40 identical pairs out of 119). Cause: seeking to exactly k / 30 s can land on the previous frame. Fix: seek to (k + 0.5) / 30 s @ `engines/flyover/capture.mjs` (video capture loop). TESTED: 0 identical pairs out of 119.
- **I48.** A local server blocked by the sandbox must say so in plain words. Symptom: the probe died with a raw `listen EPERM ... Unhandled 'error' event` stack trace. Fix: an `error` handler that names the sandbox and the setting @ `lib/pw.mjs` (`serve`). TESTED: inside the sandbox it now prints `Cannot open a local web server (EPERM): ...` and exits 1.
- **I49.** A config value the engine copies at capture time cannot be tuned later. Symptom: lowering `camera.landW` after cam_check said `TOO LOW` changed nothing. Cause: cam_check, cues and film.html read the landing width from `cap/layers.json`, written once by the capture. Fix: read `(cfg.camera || {}).landW ?? meta.LANDW` @ `engines/flyover/cam_check.mjs`, `cues.mjs` and `film.html`. TESTED on the demo: `landW` 800 in the config moved the landed card's bottom edge from 1112 to 985 px with no new capture.

---

## Part 2. Bugs fixed inside past films

| # | Symptom | Cause | Fix (verified how) |
|---|---|---|---|
| B1 | Chart axis labels sat at the wrong heights, only when frames rendered in sequence; a frame rendered alone was right | Chrome caches SVG `<text>` layout at the camera zoom it was first drawn at | All labels moved to HTML text. Verified: sequence against solo, 0 px difference |
| B2 | A determinism test reported differences at two timestamps | The test's own loop stepped 0.25 s and ended at 11.25 s, not 11.3 s: a test bug, not a render bug | The loop ends exactly on the target time. Verified: 0 px at every tested time. Check the test before you blame the renderer |
| B3 | Measured layer widths were wrong and words collided | Layers were measured before the web fonts loaded | Await `document.fonts.load(...)` and `document.fonts.ready` before building any layout. Canvas text measured at script load had the same fault: measure lazily on the first render |
| B4 | A cursor's lean differed between a sequence render and a solo render | The lean was read from a variable carried between frames | The cursor is a pure function of t; lean = position at t minus position at t - 1/60. Verified: identical in both orders |
| B5 | Mosaic squares covered a label and read dark grey | The mosaic layer was painted over the toggle, and partial opacity over a black pill turned grey | During that scene the mosaic moves inside the toggle's layer, behind it, and the squares appear at full opacity |
| B6 | A wall of people contradicted a verdict shown earlier in the film ("Possible" at 11.4 s, "Strong" at 3.0 s for the same invented person) | Verdicts were hashed per tile, independently of the earlier scene | Anything already shown earlier is pinned to the value the viewer saw. Truth and continuity beat a random hash |
| B7 | A dark band appeared inside a video player card | The source card slides inside its own source frame, so a fixed crop drifted off it | A per-frame crop centred on the detected card, smoothed. Verified on frames 0, 20, 40, 65 |
| B8 | A beat analysis put the downbeat on the off-beat | The analysis ran on a mix where the sidechain duck was applied to the kick itself, so the off-beat bass outweighed it | Keep the drums out of any duck while you analyse; find the phase with a matched filter against the kick. Verified: 57 kicks at 500.00 ms spacing, 0.02 ms maximum deviation |
| B9 | One of 16 random subframes differed from its solo render by a 0.4 px shift on a blurred, exiting word | Subpixel raster snapping on a moving blurred layer, not state carried between frames | Not fixed; known residual, invisible at speed in that film. Listed so nobody chases it twice |
| B10 | Frame capture took about 650 ms per frame on glass-heavy frames | Playwright's screenshot re-encodes slowly | The browser's own capture (`Page.captureScreenshot` with `optimizeForSpeed`). Verified: 644 to 198 ms per frame on the same frame. Built into `lib/pw.mjs` |
