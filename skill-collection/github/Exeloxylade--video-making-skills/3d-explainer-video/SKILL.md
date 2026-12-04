---
name: 3d-explainer-video
description: Make a 3D "how it works" explainer video (MP4) in code - a single continuous camera take that flies through, orbits, pushes in, and x-rays/explodes a machine built from procedural Three.js geometry, with voice narration (edge-tts), word-synced labels on leader lines, karaoke captions, and generated music + SFX. Rendered by HyperFrames. Tested on this Windows machine. Use for jet engines, motors, pumps, chips, mechanisms, systems - any "how does X work" dive.
---

# 3D "how it works" explainer: continuous single-take fly-through

Tested end to end 2026-10-31 ("How a jet engine works", 45.7 s, 1080p):
`check` all green, rendered 1373 frames in ~1m17s, audio -17.4 LUFS, true peak -1.4 dB, 0 clipping.

The signature of this format (Jared Owen / Animagraffs / Branch Education): the camera
**never cuts**. It orbits the whole object, pushes inside as the casing goes x-ray, dollies
down the axis stage by stage, lets each part glow/ignite on the voice cue, then pulls back
out for the payoff. Calm VO (~130-150 wpm); the moving camera is the retention lever, not cuts.

## Files in this skill

| File | Job |
|---|---|
| `tools/explain3d.js` | `window.EX` helpers: deterministic rng, camera keyframes as a pure function of t, **label projection from 3D -> DOM with leader lines**, `explode`, `highlight`, `xray` (opacity cutaway), `ramp` (smoothstep), `flicker`. No deps beyond THREE 0.149 + GSAP. |
| `templates/index.html` | The full working jet-engine film - copy it and swap the "BUILD THE MACHINE" + "camera path" + "labels" + "per-frame" blocks. Everything else (captions, sound wiring, renderer, cue helper) is reusable as-is. |
| `templates/script.example.json` | Voice script shape for `tts.py` (hook + one segment per stage). |
| `templates/hyperframes.json`, `templates/package.json` | Project config (pinned CLI 0.8.222). |

Shared tools it leans on (do not edit; copy if you must change one):
`tts.py`, `make_audio.py`, `probe.mjs` under `C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\`
and `C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py`.

## Machine facts (Windows)

- Use `npx.cmd`, never `npx` (PowerShell blocks `npx.ps1`). Pin: `npx.cmd -y hyperframes@0.8.222 <cmd>`.
- First ever run: `npx.cmd -y hyperframes@0.8.222 browser ensure` (downloads render Chrome, cached in `~/.cache/hyperframes/chrome`). Already done on this machine.
- ffmpeg at `C:\ffmpeg\bin`. Python 3.x, no numpy (both audio/tts tools are stdlib-only / edge-tts).
- Write HTML UTF-8 **without BOM**; prefer the file edit tools over `Set-Content`.
- `read_file` on a PNG written moments ago can say "not found" - read it again.
- `probe.mjs` is your fast loop: it dispatches `hf-seek` and seeks the main timeline exactly
  like the renderer, and prints JS/page errors. Use it BEFORE the slower `check`/`snapshot`.

## Best route (the efficient order)

1. **Topic -> script.** Pick the object and its 4-6 stages in flow order. Write `script.json`:
   a hook segment (open on the finished thing doing its impressive thing, or a big number),
   then one segment per stage, then a payoff. Measured: `"rate": "+5%"` gives ~160 wpm with normal sentences
   (all 3 tests: 145-163). For a calmer 130-150 wpm use `"rate": "-5%"`. Budget words = seconds x 2.4. Voice
   `en-US-AndrewMultilingualNeural` or `...BrianMultilingualNeural`. One
   segment `id` per stage - those ids become your animation cues. See `script.example.json`.
2. **Voice (the clock).**
   ```
   cd <workspace>\videos\<name>
   python C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\tts.py script.json --out assets
   ```
   Writes `voice.wav` + `timing.json` + `timing.js` (word timings in FILM seconds). Note the
   printed total duration - that is your root `data-duration`.
3. **Scaffold.** Use `powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\Ahmad\.kiro\crew\skills\video-automation\tools\scaffold.ps1 -Format 3d -Name <x>`
   (copies template, `script.json`, `lib\explain3d.js`). Do this FIRST, before step 1-2. Manual fallback: make `assets lib renders` dirs; copy `templates/index.html` -> `index.html`,
   `templates/hyperframes.json`, `templates/package.json`, and `tools/explain3d.js` -> `lib/explain3d.js`.
   Set `meta.json` `{id,name}`. (Or `npx.cmd -y hyperframes@0.8.222 init <name> --example blank --non-interactive --skip-skills` then overwrite.)
4. **Sound.**
   ```
   python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out assets --duration <total> --bpm 100 --mood epic --seed 11
   ```
   Match `--duration` to the voice total.
5. **Shot list = ONE camera path.** It is a single `EX.camera(cam, [keys])` timeline, each key
   keyed to a voice cue (`cue("stage")`). Order: wide orbit-in on the hook -> push onto stage 1
   -> dolly down the axis through each stage (casing x-rays so you can see in) -> pull back wide
   for the payoff. No cuts, ever. Easings `power1/2.inOut`, `expo.out` for the final pull-back.
6. **Build the machine from primitives.** Cylinders (casing/shafts), cones (nose/nozzle/flame),
   `InstancedMesh` for blade discs (one disc = hub + N box blades around it). Lay stages along +X
   at fixed centers. Hero colour per subsystem so the eye tracks parts. NO downloaded models
   (GLTFLoader needs the module build; this is the classic 0.149 build).
7. **Labels = DOM overlays projected from 3D each frame.** `EX.Labels(camera,{W,H,leaders,labels})`,
   then `.add({text,color,anchor:Vector3|Object3D,dx,dy,cueOn,cueOff})` per part. Call `L.update(t)`
   every frame inside `renderAt`. 1-3 labels on screen, colour-coded, fade in a beat after the
   camera settles, time-out before the next stage.
8. **Captions** are prebuilt once (karaoke, keyword highlight) and only toggle classes per frame -
   already wired in the template, driven from `hf-seek`. Leave it; just confirm it tracks.
9. **Sound cues.** Whoosh on each big camera move; riser+impact into the ignition/payoff; music
   bed `data-volume` 0.12-0.18 UNDER the voice. Place each clip one frame AFTER its picture.
10. **Check -> look -> fix -> render -> measure.**
    - `node ...\probe.mjs . "<expr>" t1,t2` for JS errors + DOM sanity (fast).
    - `npx.cmd -y hyperframes@0.8.222 check --json` (parse, print findings only) - fix every error.
    - Fastest: `finish.ps1 -Project <proj> -At "<cue times>"`. ALWAYS pass `-At` with the `words.py` times of the stage
      pushes, the key motion and the payoff; even spacing misses them. `cue(id, word)` returns the segment START when the
      word is not found (silent!), so copy cue words from `words.py`.
    - `npx.cmd -y hyperframes@0.8.222 snapshot --at a,b,c,...` then read `contact-sheet.jpg`.
      Look for: unreadable labels, parts blocking the hero, camera inside geometry, blank frames,
      flat lighting, missing captions. **Fix real problems and re-snapshot at least twice.**
    - `npx.cmd -y hyperframes@0.8.222 render -o renders/<name>.mp4 -q delivery`.
    - Share copy: `C:\ffmpeg\bin\ffmpeg -y -i renders/<name>.mp4 -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/<name>-share.mp4`.
    - Measure: `npx.cmd -y hyperframes@0.8.222 audio renders/<name>.mp4 --json` -> want ~-16 LUFS,
      true peak <= -1 dB, `clipping.count` 0. Say it was measured, not heard.

## How the template works

```
hf-seek (time t)                         <- HyperFrames fires this every frame, in order given
  -> camTl.seek(t); EX.applyCam(camera,cam)  continuous camera path (plain `cam` obj, NOT registered)
  -> pose every mesh from t                  rotations = t*speed; x-ray/explode/flame keyed to cues
  -> L.update(t)                             project 3D anchors -> screen, move DOM chips + leaders
  -> renderCaptions(t)                       toggle prebuilt caption-word classes
  -> renderer.render(scene,camera)
window.__timelines["main"]  = GSAP timeline for the DOM title card ONLY (registered LAST).
```

- **Three.js `0.149.0` classic build** (last with `build/three.min.js`, no `examples/js` addons).
  Fake glow with `MeshBasicMaterial` + `AdditiveBlending` (flames/jet), emissive, rim light, fog.
- `WebGLRenderer({preserveDrawingBuffer:true})`, `setPixelRatio(1)`, fixed 1920x1080.
- The `#stage` canvas host AND every overflowing overlay host get `data-layout-allow-overflow`.
- `EX.camera` returns a paused GSAP timeline on a plain `{x,y,z,lx,ly,lz,fov}` object; we `.seek()`
  it by hand each frame and copy into the real camera. It is never registered, so HyperFrames
  never plays it - the camera is a pure function of t and renders out of order safely.

## Hard rules (render breaks / flickers / vanishes otherwise)

- Every frame is a pure function of `t`. No `requestAnimationFrame`/`Clock`/`Date.now`/timers,
  no unseeded `Math.random` (use `EX.seeded`). Build all meshes once at load, never inside `renderAt`.
- Timed element: `class="clip"` + `data-start` + `data-duration`. Root `data-duration` = film length
  (= the voice total from `tts.py`).
- Dynamic DOM (captions, counters, projected labels) lives in a **non-clip child of a clip host**.
  **And that clip host needs a non-zero box**: if all its children start `display:none`, give the
  host `data-layout-allow-overflow` + an explicit `height`, or HyperFrames measures it 0x0 and
  clips everything you later show (this is exactly why the first captions rendered blank - see lessons).
- One paused GSAP timeline registered LAST as `window.__timelines["main"]`, absolute times,
  finite repeats only. Note: `timeline.seek(t)` SUPPRESSES callbacks by default, so do NOT drive
  per-frame work from the registered timeline's `onUpdate` - drive it from the `hf-seek` event.
- No `fetch` at render time: `timing.js`/data go in local `<script src="assets/..">`. Asset paths `assets/..`.
- Every `<audio>` has an id.
- Text on screen >= ~0.5 s + 0.3 s/word; contrast >= 3:1 (dark plate / heavy stroke behind text).

## Craft rules

- One continuous move. If the camera would ever hold still > ~4 s, keep a slow drift going.
- Keep the camera OUTSIDE blade discs and OFF the axis center, else you render inside geometry
  (a dark/blank frame). Dolly parallel to the axis, offset in z, looking slightly ahead.
- X-ray the casing (`EX.xray(mats,t,cue,span,0.1)`) just before you push inside, so the shell
  does not block the shot but the silhouette still reads.
- Studio light: warm key + cool rim + dim fill + hemisphere. Blade/metal roughness 0.4-0.5
  (>= 0.4 or metal streaks white under ACES).
- Fire/jet = `MeshBasicMaterial` additive, driven by OPACITY + `EX.flicker(t,speed,seed)`, NOT
  emissiveIntensity on a Standard material (that washed out grey in the test).
- Colour-code subsystems and reuse the colour on the label's leader line + border.
- Payoff: pull back to a 3/4 hero with the output (jet/motion) at full roar; land the last caption
  >= 2 s before the end.

## Lessons from the test video (jet engine)

| Symptom seen in snapshots | Cause | Fix |
|---|---|---|
| Captions never appeared (title card did) | `#capHost` clip had zero height - all caption lines start `display:none`, so the clip box measured 0x0 and clipped the line shown later | Add `data-layout-allow-overflow` + explicit `height` to the caption host |
| Captions still blank when built per-frame via `innerHTML` | per-frame `innerHTML` on a clip subtree can be wiped by the renderer | Prebuild ALL caption lines once at load; per frame only toggle `.on`/`.now` classes + `display` |
| Captions empty when driven from the registered timeline `onUpdate` | GSAP `timeline.seek()` suppresses callbacks by default | Drive captions (and all per-frame DOM) from the `hf-seek` event, not timeline `onUpdate` |
| Combustion flames rendered pale grey, not fiery | emissive on `MeshStandardMaterial` got desaturated by lighting + ACES tone map | `MeshBasicMaterial` + `AdditiveBlending`, animate opacity/scale with `flicker` |
| "Intake fan" label missing while the fan filled frame | anchor projected near/off the top edge, chip pushed out of frame | Clamp the chip onto screen (margins) in `Labels.update`; aim `dx/dy` into open space |
| Payoff felt weak - engine tiny, jet faint | final camera pulled too far; exhaust too short/dim | Bring the final key closer; grow the jet (`roar` scale on x) + brighten through the payoff |
| Benign in headless probe only | software-WebGL + `ReadPixels` console warnings | Ignore - they do not appear in the real GPU render |

## 2nd test: "How a pin lock works" (32 s, `videos\how-a-lock-works`, -15.8 LUFS, check ok)

Made with `scaffold.ps1 -Format 3d -Name <x>` (copies template + `lib\explain3d.js`), voice, then a NEW
machine block (housing box, plug cylinder, 5 pin stacks, wireframe springs, key that slides in, shear-line glow)
and a 7-key camera. ~25 min end to end. Pattern for any "mechanism" topic:
`wide hero -> x-ray the shell -> side view of the parts -> the input arrives (key) -> parts move on the word
-> glow the key idea (shear line) -> the payoff motion (plug turns) -> pull back, exposure +0.35`.

| Found | Fix |
|---|---|
| Caption words glued ("lockwithatiny") | Append a text-node space after each word span + `margin: 0 0.14em` |
| Floor plane washed grey-blue by hemisphere light | Very dark floor (`0x05070d`, roughness 0.95, metalness 0) |
| Glow plane inside the parts was invisible | Add a thin bright bar in FRONT of the parts (z = part radius + 0.05) |
| Key head filled the right of frame | Keep props small relative to the hero; check the frame where they enter |
| Labels small in jet test | Chips 38 px / weight 800 |
| End shot dark | Ramp `renderer.toneMappingExposure` up with the payoff motion |

## Related skills

`3d-motion-video` (the 3D intro/title base this builds on), `map-video`, `hyperframes-motion-designer`,
`multimedia-story-director`, `video-style-inspector`.
