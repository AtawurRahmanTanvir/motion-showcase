---
name: 3d-motion-video
description: Make a 3D motion graphic video (MP4) in code with Three.js for the 3D scene, GSAP for camera and text motion, HyperFrames to render, and generated music + SFX. Use for 3D intros, title sequences, product spins, logo reveals, 3D explainers. Tested on this Windows machine.
---

# 3D motion video: Three.js + GSAP + HyperFrames + generated sound

Tested end to end 2026-10-31: `check` all green, 11 s 1080p MP4 rendered in ~21 s.

## Files in this skill

| File | Job |
|---|---|
| `template/index.html` | Working 11 s 3D intro: hero object, card ring, dust, camera flight, title slam, 6 sound clips |
| `scripts/make_audio.py` | Makes `music.wav` + `whoosh_a/b`, `riser`, `impact`, `pop` (pure Python, no installs, seeded) |

## Machine facts (Windows)

- Use `npx.cmd`, never `npx` (PowerShell blocks `npx.ps1`).
- Pin the CLI: `npx.cmd -y hyperframes@0.8.222 <cmd>`.
- First run needs the render browser: `npx.cmd -y hyperframes@0.8.222 browser ensure`. Already done once; cached in `~/.cache/hyperframes/chrome`.
- `check` can look hung on a first run while Chrome downloads. Run `browser ensure` first.
- No numpy/scipy here, so the sound script uses only the stdlib.
- When editing HTML from PowerShell, write UTF-8 **without BOM** (`[IO.File]::WriteAllText($f,$t,(New-Object Text.UTF8Encoding $false))`). `Set-Content` broke `·` into junk. Prefer the file edit tools.

## Steps

1. **Brief.** Get: the end line (title), the accent word, the world/hero object, length (default 10-12 s), size (1920x1080 or 1080x1920), mood (`dark`, `epic`, `bright`), brand colour.
2. **Scaffold.**
   ```
   cd <workspace>\videos
   npx.cmd -y hyperframes@0.8.222 init <name> --example blank --non-interactive --skip-skills
   copy C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\template\index.html <name>\index.html
   ```
3. **Sound.**
   ```
   python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out <name>\assets --duration <root seconds> --bpm 100 --mood dark --riser 2
   ```
   Match `--duration` to the root `data-duration`. Change `--seed` for a new take.
4. **Edit the template** (see "How the template works"). Change title vars, colours, hero geometry, camera keys, sound clip `data-start`s.
5. **Check.** `cd <name>` then `npx.cmd -y hyperframes@0.8.222 check --json`. Fix every error. Parse it with `ConvertFrom-Json` and print only `findings`; the raw log is long.
6. **Look.** `npx.cmd -y hyperframes@0.8.222 snapshot --at 1,4,7,9.5` then open `contact-sheet.jpg` with read_file. Look for: text bugs, objects blocking the hero, blown-out light, empty frames.
7. **Render.** `npx.cmd -y hyperframes@0.8.222 render -o renders/<name>.mp4` (`-q delivery` for final, `-f 60` for smooth).
8. **Measure sound.** `npx.cmd -y hyperframes@0.8.222 audio renders/<name>.mp4 --json`. Want: no clipping, true peak <= -1 dB, hits where the picture hits, loudness about -16 to -14 LUFS. Say it was measured, not heard.

## How the template works

```
hf-seek event (time t)
  -> camTl.seek(t)          GSAP timeline tweening a plain `cam` object (NOT registered)
  -> camera <- cam values
  -> objects posed from t   (rotation = t * speed, orbit angle = a + t * speed)
  -> renderer.render()
window.__timelines["main"]  GSAP timeline for DOM text only (registered, HyperFrames seeks it)
```

- **Three.js `0.149.0` classic build** from jsdelivr. It is the last one with `build/three.min.js`. No `examples/js` addons in it, so no `UnrealBloomPass`; fake glow with emissive materials, fog, vignette, rim light spikes. If bloom is a must, switch to an ES-module import map and register `window.__hf.buildReady`.
- `WebGLRenderer({ preserveDrawingBuffer: true })`, `setPixelRatio(1)`, fixed 1920x1080.
- Canvas host gets `data-layout-allow-overflow` (full-bleed art) or `check` warns.

## Hard rules (render breaks or flickers otherwise)

- Every frame is a pure function of `t`. No `requestAnimationFrame`, `Clock`, `Date.now`, timers, unseeded `Math.random`. Use the `mulberry32` seed in the template. Frames render out of order.
- Build meshes once at load. Never create objects inside `renderAt`.
- Timed elements: `class="clip"` + `data-start` + `data-duration`. Root `data-duration` = video length.
- GSAP: one paused timeline per composition, register it LAST, absolute times (`tl.to(el, {...}, 7.95)`), `fromTo` for start states, finite `repeat` only, never tween `display`/`visibility` on a `.clip`, no CSS `transform` on GSAP-moved elements.
- `data-var-text` replaces the WHOLE element's text. Never put child spans inside a bound element (gave "3D3D" bug). Bind each plain-text span on its own. Declare every var in `data-composition-variables` on the root.
- Asset paths `assets/...`, no leading `/`. Every `<audio>` needs an `id`.

## Craft rules

- One hero object. Fly into or past it; one dive beats ten spins.
- Light: warm key, cool rim, dim hemisphere. Metal roughness >= 0.45 or it streaks white.
- Final shot: put the camera OUTSIDE any ring/crowd of objects (first test ended inside the ring and big cards covered the hero). Aim the look-at to the opposite side of the title so the hero sits beside it, not behind it.
- Title: lower-left inside 80% title-safe, a dark corner gradient under it (contrast check needs >= 3:1). Last line on screen >= 2 s, so end the film >= 2.5 s after the title lands.
- Cards, objects in depth, real logos from files; no lone lines moving across empty space.

## Sound rules

| Sound | Only on |
|---|---|
| `whoosh_a` / `whoosh_b` | a camera swoop in a 3D intro ONLY. Documentary / news films use `swish_a/b/c` (0.2 s), `tick`, `thud` - see video-automation QUALITY.md |
| `swish_a/b/c`, `tick`, `thud` | short measured transition kit for documentary / news cuts, chips and stamps |
| `riser` | the 2 s into the payoff, once |
| `impact` | the payoff / title slam, once |
| `pop` | a subtitle, badge or number landing |

- Place each clip's peak one frame AFTER its picture (impact clip at 7.93 for a title at 7.95).
- Music `data-volume` ~0.55 under SFX; `data-fade-out` 1-1.5 s. Template measured -18.9 LUFS, peak -1.5 dB: raise music to ~0.75 or run `npx.cmd -y hyperframes@0.8.222 normalize-audio` for social loudness.
- Better music needs a model: `pip install transformers torch soundfile numpy` enables HyperFrames' MusicGen fallback (large download; ask the user first). Their own track always wins.

## Ideas to swap into the template

| Want | Change |
|---|---|
| Logo reveal | `TextureLoader` on a plane, or `ExtrudeGeometry` from SVG path; impact pulse on scale |
| Product spin | `GLTFLoader` needs module build; or build from primitives |
| Data 3D bars | `BoxGeometry` per value, height tweened on `cam`-style plain object |
| Vertical reel | 1080x1920: renderer size, root `data-width/height`, camera aspect, move title up |
| Neon city | dark fog, emissive sign planes with canvas-drawn text, wet floor (metalness 0.6, roughness 0.3) |

## Related skills

`hyperframes-motion-designer`, `multimedia-story-director`, `video-style-inspector` (local). Registry: `heygen-com/hyperframes`, `greensock/gsap-skills`, `cloudai-x/threejs-skills`, `charlie947/motion-graphics-skills:title-sequence-3d`.
