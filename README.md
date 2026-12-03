# Motion Lab — Code-Based Motion Graphics Library

A complete working library for producing professional motion-graphics videos entirely with code (Remotion + React + Three.js). Built for a motion-graphics YouTube channel: templates, ready components, 3D engines, fonts, textures, models, sound effects, icons and research — collected, verified and organised in one place.

**Total size:** ~2.9 GB · **Repos:** 30 · **Ready components/templates:** ~2,450 · **Status:** production-ready

---

## What's inside

| Folder | Contents |
|---|---|
| `repos/` | 30 open-source codebases, cleaned and organised (see Sources below) |
| `assets/fonts/` | 41 font families (display, serif, condensed, mono, handwriting) |
| `assets/textures/` | 15 PBR texture sets + 2 HDRI environments |
| `assets/models/` | 672 CC0 3D models (GLB/glTF) — furniture, nature, cars, space kits |
| `assets/sfx/` | 600+ sound effects and music jingles (CC0 packs) |
| `assets/icons/` | ~6,900 icons — Lucide, Heroicons, and Simple Icons brand logos as SVG |
| `assets/lottie/` | 28 Lottie animation samples |
| `assets/overlays/`, `assets/gradients/`, `assets/map-data/`, `assets/ui-pack/` | Overlays, gradient data, world map data, UI kit |
| `templates/motion-starter/` | Ready-to-run Remotion project — every production dependency installed and verified (Remotion 4, React Three Fiber, drei, postprocessing, GSAP, Lottie) |
| `templates/` + `repos/` template sets | 1,000+ video templates (see inventory) |
| `research/` | Deep research reports + the searchable component inventory |
| `INDEX.md` | Full inventory of everything in the library |

## Key research files

- `research/component-inventory.md` — every ready component, categorised (kinetic text / transitions / backgrounds / 3D / data-viz / scenes / outros / icons), with the repo and path where it lives
- `research/track-a-github-remotion.md` — Remotion ecosystem repos, verified
- `research/track-b-3d-engines.md` — the 3D stack and how it fits Remotion, with shot recipes
- `research/track-c-assets.md` — asset list with licences + 60-source catalogue
- `research/track-d-knowledge.md` — motion design principles, a 20-style catalogue, analysis of 10 successful channels, learning roadmap
- `research/track-e-final-round.md` — final gap-fill round (icons, data-viz, maps, morphing)

## How a video is made with this library

1. **Start** from `templates/motion-starter/` (dependencies already installed).
2. **Pick a style and palette** — 8 ready palettes (vintage-kraft, deep-ocean, obsidian-violet, modern-light, midnight, solar-pop, coral-burst, color-play) and 20 documented styles in the knowledge report.
3. **Build scenes from ready components first** — search `research/component-inventory.md` (remocn alone has 790 config-driven scene components; the template collections hold 1,000+ more). Write custom code only for what is missing.
4. **Animate by frame** — in Remotion everything is driven by `useCurrentFrame()`; GSAP timelines are used seek-driven (`timeline.seek(frame / fps)`).
5. **3D scenes** use three.js + React Three Fiber + drei inside `@remotion/three`; cinematic finish (bloom, depth of field, grain) comes from `@react-three/postprocessing`.
6. **Assets** come from `assets/`; anything else a video needs (logos, brand marks, images) is fetched from the web at production time — brand SVGs are already in `assets/icons/simple-icons/`.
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
- Assets: Kenney.nl kits (CC0), ambientCG (CC0), Poly Haven (CC0), Google Fonts (SIL OFL 1.1 / Apache 2.0), Lucide (ISC), Heroicons (MIT), Simple Icons (CC0), LottieFiles samples (LottieFiles Free License)

Per-item licence details are recorded in the research reports. The library's own organisation, documentation, starter project and production skill were created by Muse for akon.

## Related

- Production skill: `motion-graphics-production` (saved with Muse) — the working playbook that uses this library.
- Companion skill: `video-shotcraft` — 124 shot cards + the Ink Press template.
