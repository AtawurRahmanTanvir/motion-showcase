# Track B — 3D + Animation Engines Research

**Mission:** Equip Muse as a top-tier code-based motion-graphics designer for the owner's new motion channel.
**Scope of this track:** Three.js / React Three Fiber / @remotion/three, GSAP, Lottie, Motion, WebGL effects.
**Date:** 2026-12-02 · **Location:** all repos shallow-cloned (`--depth 1`) into `~/workspace/motion_lab/repos/` — read-only study, **no code was run or installed**.
**Total Track B repos: 12** (no name clashes with Track A clones in the same folder).

> **Core integration rule (applies to everything below):** Remotion renders frame-by-frame, so all animation must be **driven by `useCurrentFrame()`** — never by `requestAnimationFrame` / R3F's `useFrame` loop. `@remotion/three`'s `<ThreeCanvas>` forces `frameloop="never"` during rendering and re-renders the 3D scene on demand per frame. GSAP/Motion timelines are used the same way: build the timeline once, then `seek(frame / fps)` deterministically per frame.

---

## 1. three.js — the base 3D engine

- **Repo:** `three.js/` · https://github.com/mrdoob/three.js · version **0.187.0**
- **Capability:** The de-facto WebGL (and increasingly WebGPU) 3D engine everything else in this track stands on: scene graph, PBR materials, lights/shadows, cameras, loaders (GLTF/FBX/OBJ), custom shaders (GLSL), instancing, post-processing passes, particle systems via `Points`/custom shaders.
- **Remotion fit:** Not used raw — used *through* React Three Fiber + `@remotion/three` (below). Every R3F/drei feature compiles down to this. Also the fallback when a shot needs a hand-written shader or an exotic example from `examples/jsm` (mirrored in three-stdlib).
- **Shots it unlocks:** anything 3D — but concretely: custom-shader particle galaxies, GPU instanced crowds/grids of objects, water/fire shader planes, wireframe-to-solid morphs, WebGPU compute effects (future).

## 2. React Three Fiber (@react-three/fiber) — Three.js as React components

- **Repo:** `react-three-fiber/` · https://github.com/pmndrs/react-three-fiber · version **9.8.1** (pairs with React 19 — matches our Remotion 4 + React 19 template stack)
- **Capability:** A React renderer for Three.js: the whole 3D scene is declarative JSX (`<mesh>`, `<boxGeometry>`, `<meshStandardMaterial>`), reusable and state-driven, zero overhead vs raw three.js.
- **Remotion fit:** This is *the* way 3D enters Remotion — wrapped by `<ThreeCanvas>` from `@remotion/three`. Scene state (rotation, position, scale, material color) is computed from `useCurrentFrame()` + `interpolate()`/`spring()`, so every frame is deterministic and renderable headlessly.
- **Shots it unlocks:** product turntable/orbit shots (rotate a GLTF model by frame), animated 3D infographics (bars/columns rising in 3D space), camera dolly through a 3D scene, exploding/assembling machine models, 3D data globes.

## 3. drei (@react-three/drei) — 123 ready-made R3F helpers

- **Repo:** `drei/` · https://github.com/pmndrs/drei · **123 core components** (verified in `src/core/`)
- **Capability:** The component library that makes R3F production-fast:
  - **Text:** `Text3D` (extruded 3D type), `Text` (crisp SDF text in 3D space)
  - **Materials:** `MeshTransmissionMaterial` (real glass), `MeshReflectorMaterial` (mirror floors), `MeshDistortMaterial`, `MeshWobbleMaterial`, `MeshPortalMaterial`
  - **Atmosphere:** `Sparkles`, `Stars`, `Cloud`, `Float`, `Environment` (HDRI lighting presets), `Stage`, `GradientTexture`
  - **Camera/light:** `CameraControls`, `CameraShake`, `ContactShadows`, `AccumulativeShadows`, `Lightformer`, `Backdrop`
  - **Geometry/media:** `Line`/`CatmullRomLine`, `Trail`, `Instances`, `Detailed` (LOD), `MarchingCubes`, `Caustics`, `Fisheye`, `VideoTexture`, `Billboard`, `Grid`
- **Remotion fit:** Pure R3F components — drop inside `<ThreeCanvas>`, animate their props from the frame. `VideoTexture` + Remotion's video-texture hooks put *playing video onto 3D surfaces*.
- **Shots it unlocks:** gold 3D title cards (`Text3D` + transmission/reflector materials), floating product hero shots (`Float` + `Stage` + `ContactShadows`), particle-dust logo reveals (`Sparkles`), starfield space intros (`Stars`), mirror-floor product pedestals, curved line-drawn flight paths over a 3D globe.

## 4. @remotion/three — the official Remotion ⇄ R3F bridge

- **Repo:** `remotion-three/` (sparse checkout of `packages/three` only, from the Remotion monorepo, to save space) · https://github.com/remotion-dev/remotion · version **4.0.548**
- **Capability:** `<ThreeCanvas>` (context-bridging R3F Canvas synced to Remotion), `useVideoTexture()` / `useOffthreadVideoTexture()` (use a rendered/playing video as a texture on any 3D mesh), plus WebGPU canvas support (`webgpu.tsx`).
- **Remotion fit:** This *is* the fit — the official, maintained bridge. Pattern: `<ThreeCanvas width height camera>` + frame-driven props; Spline-exported R3F scenes also plug in here (designer-built 3D → code-animated video).
- **Shots it unlocks:** TV-screen-in-3D-room shots (video texture on a tilted plane with reflections), phone mockups playing real footage, 3D photo walls flying past the camera, any R3F scene as a Remotion composition layer under captions/titles.

## 5. @react-three/postprocessing — cinematic WebGL effects stack

- **Repo:** `react-postprocessing/` · https://github.com/pmndrs/react-postprocessing · version **3.2.2** · ~38 effects verified in `src/effects/`
- **Capability:** Film-grade post-processing as JSX: `Bloom`, `SelectiveBloom`, `DepthOfField`, `GodRays`, `LensFlare`, `ChromaticAberration`, `Vignette`, `Noise` (film grain), `LUT` (color grading), `ToneMapping`, `Glitch`, `TiltShift`, `Pixelation`, `Halftone`, `Scanline`, `Sepia`, `HueSaturation`, `BrightnessContrast`, `SSAO`, `Outline`, `ShockWave`, `SMAA`/`FXAA`.
- **Remotion fit:** `<EffectComposer>` sits inside `<ThreeCanvas>`; effect props (bloom intensity, DOF focus distance, glitch strength) are animated from `useCurrentFrame()` — e.g. a rack-focus that follows the narration beat.
- **Shots it unlocks:** glowing neon title reveals (bloom), dreamy product close-ups (DOF + vignette), retro/VHS segments (scanline + chromatic aberration + noise), sun-through-trees god rays, LUT-graded "expensive documentary" look over any 3D scene.

## 6. three-stdlib — standalone three.js examples library

- **Repo:** `three-stdlib/` · https://github.com/pmndrs/three-stdlib
- **Capability:** All of three.js' `examples/jsm` (controls, loaders, shaders, post passes, geometry utilities) as a maintained, tree-shakeable standalone library — no need to reach into the three.js repo internals. drei itself is built on it.
- **Remotion fit:** Import individual helpers into R3F scenes (e.g. `RGBELoader` for custom HDRIs, `Reflector`, custom shader chunks) — same frame-driven pattern.
- **Shots it unlocks:** custom environment reflections, advanced loaders for unusual model formats, extra shader effects without hand-porting example code.

## 7. maath — math/easing toolkit for organic motion

- **Repo:** `maath/` · https://github.com/pmndrs/maath · modules verified: `easing`, `random`, `geometry`, `noise`, `color`, `buffer`, `three`
- **Capability:** The pmndrs math utility belt: smooth damping functions (`damp`, `damp3`, `dampE`…), seeded random distributions for points (`inSphere`, `inBox`, `onCircle`), geometry helpers, noise.
- **Remotion fit:** Frame-driven scenes need *deterministic* randomness — maath's seeded generators give identical particle fields on every render, and its damping math produces buttery camera/object easing from frame values.
- **Shots it unlocks:** particle fields that assemble into logos/shapes, smooth "heavy camera" moves, starfield/dust distributions, organic wobble and drift on 3D objects.

## 8. GSAP — the professional timeline/tween engine

- **Repo:** `GSAP/` · https://github.com/greensock/GSAP · version **3.15.1** — **100% free since 2025, including all formerly-paid plugins** (verified in `dist/`: `SplitText`, `ScrambleText`, `MorphSVG`, `DrawSVG`, `Physics2D`, `MotionPath`, `Flip`, `CustomEase`, `CustomBounce`, `CustomWiggle`, `TextPlugin`, `ScrollTrigger`, …)
- **Capability:** The industry-standard animation choreography engine: nested timelines, stagger, easing library, SVG morphing/drawing, per-character text splitting, text scramble/decode effects, motion paths, physics.
- **Remotion fit:** Build a paused GSAP timeline once, then per frame call `timeline.seek(frame / fps)` and render — frame-exact, deterministic. Best for **DOM/SVG/canvas layers** (titles, lower-thirds, diagrams) composited over or instead of 3D scenes; also the reference easing/choreography vocabulary for hand-rolled Remotion animation.
- **Shots it unlocks:** kinetic-typography title sequences (SplitText per-letter cascades), decode/scramble text reveals (ScrambleText), hand-drawn diagram builds (DrawSVG line-by-line), shape-morph transitions (MorphSVG), bouncing/physics logo stings (Physics2D + CustomBounce).

## 9. Motion (motiondivision/motion) — springs & modern UI motion

- **Repo:** `motion/` · https://github.com/motiondivision/motion · monorepo with `packages/motion` + `packages/framer-motion` (ex-Framer Motion)
- **Capability:** Spring physics, layout/shared-element animation, gesture-driven motion, `AnimatePresence` enter/exit choreography — the modern React motion-design standard for UI-style animation.
- **Remotion fit:** Secondary to GSAP for frame rendering, but its spring model and easing curves are the reference for natural-feeling UI motion (cards, dashboards, app screens) — usable by driving values from the frame with the same spring math, or in DOM layers seeked per frame.
- **Shots it unlocks:** slick app/product UI walkthroughs, card-stack reveals, dashboard number/element choreography, springy icon and badge animations — the "tech promo" motion language.

## 10. lottie-web — After Effects animations as JSON

- **Repo:** `lottie-web/` · https://github.com/airbnb/lottie-web · version **5.13.0**
- **Capability:** The original Bodymovin player: renders After Effects-exported vector animations (Lottie JSON) on canvas/SVG — icons, characters, loaders, illustrated scenes. Backed by the huge LottieFiles asset ecosystem.
- **Remotion fit:** Official bridge exists — `@remotion/lottie` renders a Lottie animation frame-synced inside a Remotion composition (goToAndStop per frame). Our cloned `lottie-web` is the underlying player/source of truth for the format.
- **Shots it unlocks:** animated icon systems, character/mascot moments, illustrated explainers and lower-thirds, logo stings — designer-made AE assets without AE, composited with 3D and typography layers.

## 11. Theatre.js — visual keyframing for 3D camera & object animation

- **Repo:** `theatre/` · https://github.com/theatre-js/theatre · version **0.7.0** · packages verified: `core`, `studio`, **`r3f`** (React Three Fiber extension), `react`
- **Capability:** A motion-design editor embedded in the browser: visually keyframe cameras and objects in an R3F scene (dope sheet + graph editor), export the animation as JSON state that plays back deterministically from code.
- **Remotion fit:** Animate once visually in Theatre Studio (e.g. a complex crane/orbit camera path), export the sheet, then in Remotion drive playback by frame (`sheet.sequence.position = frame / fps`) inside `<ThreeCanvas>` — complex choreography without hand-tuning dozens of keyframes in code.
- **Shots it unlocks:** cinematic multi-keyframe camera moves (fly-throughs, reveals, orbits with easing), precisely art-directed product choreography, reusable camera-move presets across videos.

## 12. explainer-3d — ready-made Remotion + R3F explainer framework ⭐ new find

- **Repo:** `explainer-3d/` · https://github.com/htekdev/explainer-3d · "3D animated explainer video framework — Remotion + React Three Fiber"
- **Capability:** A production-structured framework with **11 ready components** (verified in `src/components/`): `Scene3D` (ThreeCanvas + lighting + bloom wrapper), `AnimatedCamera` (keyframed camera paths), `SystemBox`, `DataFlow` (particle streams between two 3D points), `TokenStream` (flowing text tokens), `ConnectionBeam`, `ParticleField`, `GridFloor`, `FloatingLabel`, `GlowOrb`, `Arrow3D` — plus seeded deterministic RNG and a compositions/renderer project layout targeting 60fps 1080p.
- **Remotion fit:** It *is* Remotion — a working reference architecture for exactly our use case (3D explainer videos), including how to structure scenes, crossfades and renders.
- **Shots it unlocks (day one):** tech-explainer scenes — glowing boxes as "systems", particle data flowing between them, token streams, floating 3D labels, camera moves through a diagram — the visual language of AI/tech YouTube explainers.

---

## Summary

**Cloned: 12/12 repos** (~1.1 GB of the 2.6 GB total in `repos/`; rest is Track A) — three.js 0.187.0, R3F 9.8.1, drei (123 components), @remotion/three 4.0.548 (sparse), react-postprocessing 3.2.2, three-stdlib, maath, GSAP 3.15.1, lottie-web 5.13.0, Motion monorepo, Theatre.js 0.7.0, explainer-3d. Nothing was installed or executed — clone + read only.

**The 3 biggest capability gains for 3D motion work:**

1. **Real 3D inside Remotion, frame-accurate** (`@remotion/three` + R3F + drei + three.js): 3D text titles, product orbit/turntable shots, GLTF model showcases, glass/mirror/distort materials, particle fields, starfields, video-on-3D-surfaces — all deterministic and renderable on this VM's headless pipeline.
2. **The cinematic finish layer** (`@react-three/postprocessing` + drei shadows/environments + Theatre.js camera keyframing): bloom, depth of field, god rays, lens flare, film grain, LUT grading and visually-art-directed camera moves — this is what separates "3D demo" from "expensive-looking motion film".
3. **A professional timing/typography arsenal** (GSAP seek-driven timelines with now-free SplitText/ScrambleText/MorphSVG/DrawSVG + Motion springs + Lottie assets): kinetic type, decode reveals, drawn diagrams and AE-style vector animation — frame-exact inside Remotion, covering the non-3D half of motion-graphics work. Bonus: `explainer-3d` gives a ready production framework so the first 3D explainer doesn't start from zero.
