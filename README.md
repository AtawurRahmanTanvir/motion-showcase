# Motion Lab — Code-Based Motion Graphics Library

A complete working library for producing professional motion-graphics videos entirely with code (Remotion + React + Three.js). Built for a motion-graphics YouTube channel: templates, ready components, 3D engines, 3D models, logos & icons, music, sound effects, fonts, textures, website templates and research — collected, verified, de-duplicated, converted and organised in one place.

**Total size:** ~27 GB · **Repos:** 55 (slimmed — only the usable parts kept) · **3D models:** 15,262 files — 14,436 GLB + 760 glTF + 66 archives, zero unconverted leftovers · **Logos & icons:** 21,570 mapped files + 590,165 Iconify icons · **Music:** 1,070 tracks (~32.5 hours, CC0) · **Ready components/templates:** ~2,450 + 1,000 video templates + ~440 website templates/pages · **Status:** production-ready

**Looking for something? Start with `mapping/`** — a master index (`library-map.csv`) plus per-category CSVs (models, logos-icons, audio, repos, assets-misc) covering every item in the library, and a plain-language `MAPPING-GUIDE.md`.

---

## What's inside

| Folder | Contents |
|---|---|
| `repos/` | 55 open-source codebases, slimmed to their usable parts (components, templates, examples, docs) — see `mapping/repos.csv` |
| `assets/models/` | 15,262 3D model files — 14,436 GLB + 760 glTF + 66 NASA zip archives. Every model was converted to GLB (Blender; FBX2glTF for ASCII FBX; trimesh for DAE) for direct use in three.js — no unconverted DAE/FBX/OBJ/STL/Blend files remain. Sources: Poly Haven (521, CC0), NASA (329, public domain), Kenney (38 packs, CC0), base-meshes (900, CC0), Polygonal Mind (991, CC0), retro3d, Khronos glTF samples, BMW car (CC BY) |
| `assets/logos/` | Brand logos: thesvg (11,698), simple-icons (3,477, CC0), gilbarbara (2,098, CC0), country flags (542), Iconify data (289 sets, 590,165 icons as JSON) |
| `assets/icons/` | UI icons — Lucide (2,177) and Heroicons (1,289) as ready SVG files |
| `assets/music/` | 1,070 CC0 tracks, ~32.5 hours — SoundSafari CC0 collection (905) + open-lofi (166) |
| `assets/sfx/` | 750+ sound effects and music jingles (CC0 packs) |
| `assets/fonts/` | 41 font families (display, serif, condensed, mono, handwriting) |
| `assets/textures/` | 15 PBR texture sets + 2 HDRI environments |
| `assets/lottie/` | 28 Lottie animation samples |
| `assets/overlays/`, `assets/gradients/`, `assets/map-data/`, `assets/ui-pack/` | Overlays, gradient data, world map data, UI kit |
| `assets/photos/` | Reference only — links/catalogue for photo datasets (no production use) |
| `templates/motion-starter/` | Ready-to-run Remotion project — every production dependency installed and verified (Remotion 4, React Three Fiber, drei, postprocessing, GSAP, Lottie) |
| `templates/` + `repos/` template sets | 1,000+ video templates + ~440 website templates/pages (incl. 171 learning-zone templates) |
| `tools/` | Production tooling: conversion scripts (FBX/OBJ/STL/DAE/Blend → GLB). Blender 4.2.3 itself is installed on the production machine and not stored in git (download from blender.org) |
| `mapping/` | Full library mapping — 6 CSVs, ~38,900 rows, plus a human guide |
| `research/` | Deep research reports, the searchable component inventory, and the full audit trail: collection reports, dedupe logs, conversion log, trim log |
| `INDEX.md` | Full inventory of everything in the library |

## Library hygiene (all logged in `research/`)

- **De-duplicated:** 7,092 duplicate files removed across two passes (hash-verified); referenced model parts (textures, .mtl/.bin) deliberately kept — see `dedupe-log-*.csv` and `dedupe-notes-assets.csv`.
- **Converted:** 8,978 models converted to GLB (Blender, plus FBX2glTF for 834 ASCII FBX and a trimesh rescue for 111 DAE that Blender could not parse); the 128 original files of the initially-failed set were then deleted along with 17 empty FBX shells — no unconverted model remains — see `conversion-log.csv`, `dae-rescue-results.csv`, `garbage-removal-log.csv`.
- **Slimmed:** repos cut from 11.1 GB to 6.6 GB — nested `.git` folders, test/CI machinery, framework engine source (npm-recoverable) and demo preview media removed — see `trim-log.csv` / `trim-report.md`.

## Key research files

- `research/component-inventory.md` — every ready component, categorised (kinetic text / transitions / backgrounds / 3D / data-viz / scenes / outros / icons), with the repo and path where it lives
- `research/track-a-github-remotion.md` — Remotion ecosystem repos, verified
- `research/track-b-3d-engines.md` — the 3D stack and how it fits Remotion, with shot recipes
- `research/track-c-assets.md` — asset list with licences + 60-source catalogue
- `research/track-d-knowledge.md` — motion design principles, a 20-style catalogue, analysis of 10 successful channels, learning roadmap
- `research/track-e-final-round.md` — final gap-fill round (icons, data-viz, maps, morphing)
- `research/3d-sources-catalogue.md` — account-gated 3D sources (Sketchfab, BlenderKit, CGTrader, TurboSquid) and how to use them

## How a video is made with this library

1. **Start** from `templates/motion-starter/` (dependencies already installed).
2. **Pick a style and palette** — 8 ready palettes (vintage-kraft, deep-ocean, obsidian-violet, modern-light, midnight, solar-pop, coral-burst, color-play) and 20 documented styles in the knowledge report.
3. **Build scenes from ready components first** — search `research/component-inventory.md` (remocn alone has 790 config-driven scene components; the template collections hold 1,000+ more). Write custom code only for what is missing.
4. **Animate by frame** — in Remotion everything is driven by `useCurrentFrame()`; GSAP timelines are used seek-driven (`timeline.seek(frame / fps)`).
5. **3D scenes** use three.js + React Three Fiber + drei inside `@remotion/three`; models load directly from `assets/models/` (GLB via `useGLTF`); cinematic finish (bloom, depth of field, grain) comes from `@react-three/postprocessing`.
6. **Assets** come from `assets/`; anything else a video needs (logos, brand marks, images) is fetched from the web at production time.
7. **Render** in chunks and verify (see render rules below), then deliver.

## Render rules (learned on the production machine)

- Remotion needs a Chromium it cannot always download by itself: fetch the headless-shell zip with curl from remotion.media, extract it into the project's `node_modules/.remotion/chrome-headless-shell/`, and pass `--browser-executable` pointing at the binary.
- Render with `--concurrency=1` in chunks of at most ~225 frames, then join chunks with `ffmpeg -f concat -c copy` (the machine has ~8 GB RAM; longer single renders crash).
- Verify every render with ffprobe and by inspecting extracted frames before delivery.

## Working principles

- Motion is meaning: every movement should orient, focus, connect or express — never decorate.
- One hero idea on screen at a time; typography, timing tokens and a fixed visual grammar create the channel's signature.
- Title/thumbnail promise must be paid off in the first 30 seconds.

## Sources & credits

All third-party code and assets are open source; original repositories (re-cloneable at any time):

- Remotion ecosystem: remotion-dev/remotion, remotion-dev/skills, @remotion/three, Remocn/remocn (MIT), nexu-io/html-video, Vincentwei1021/anything2explainer, remotion-bits, remotion-animated, ali-abassi/remotion-templates, rve-remotion-templates, RenderComp free templates, SwiftClip, github-unwrapped
- 3D & animation: three.js (MIT), pmndrs/react-three-fiber, pmndrs/drei, three-stdlib, maath, @react-three/postprocessing, theatre, explainer-3d, GSAP (free incl. all plugins), motion, lottie-web, d3 (ISC), visx (MIT), flubber (MIT), bezier-easing (MIT), uiGradients, world-atlas (ISC)
- 3D models: Poly Haven (CC0), NASA 3D Resources (public domain), Kenney.nl kits (CC0), base-meshes (CC0), Polygonal Mind CC0 models, retro3d-assets, Khronos glTF Sample Assets (per-model licences), BMW digital car (CC BY 4.0)
- Logos & icons: Simple Icons (CC0), gilbarbara/logos (CC0), glincker/thesvg (MIT; logos are their owners' trademarks), lipis/flag-icons (MIT), Iconify icon sets (per-set licences), Lucide (ISC), Heroicons (MIT)
- Audio: SoundSafari/CC0-1.0-Music (CC0), btahir/open-lofi (CC0), Kenney audio packs (CC0)
- Other assets: ambientCG (CC0), Google Fonts (SIL OFL 1.1 / Apache 2.0), LottieFiles samples (LottieFiles Free License)
- Website templates: learning-zone/website-templates, mcarbonell/web-templates (MIT), PaulleDemon/awesome-landing-pages (MIT), hijoebon/free.website.templates (MIT) and others — per-repo licences in `mapping/repos.csv`

Per-item licence details are recorded in the mapping CSVs and research reports. The library's own organisation, documentation, starter project and production skill were created by Muse for akon.

## Related

- Production skill: `motion-graphics-production` (saved with Muse) — the working playbook that uses this library.
- Companion skill: `video-shotcraft` — 124 shot cards + the Ink Press template.
