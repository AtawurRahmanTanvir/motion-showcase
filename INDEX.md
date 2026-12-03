# Motion Lab — Master Index

Built 2026-12-02 on owner's order: research + download until fully equipped for world-class code-based (Remotion) motion-graphics production. Final state verified 2026-12-02 ~20:55 PST: **~2.9 GB** (after clean-up: upstream README/LICENSE files and nested .git folders removed per owner's order; Muse's own README.md documents everything).

## Research reports (research/)
- track-a-github-remotion.md — Remotion-ecosystem repos, verified stars/license
- track-b-3d-engines.md — 3D/animation engine stack, Remotion fit rules, shot recipes
- track-c-assets.md — downloaded assets + licences, 60+ source catalogue
- track-d-knowledge.md — design principles, 20-style catalogue, 10 channels analysed, roadmap, 64 sources
- track-e-final-round.md — final gap-fill: icons, d3/visx, world-atlas, flubber, more Lottie
- component-inventory.md — ~2,457 usable units, categorised with exact paths

## Repos (repos/ — 30, shallow clones, cleaned)
remotion, remotion-skills, remotion-three, remocn (790 scene components + 101 icons + 46 UI + 5 templates), remotion-bits (46), remotion-animated, html-video, anything2explainer, github-unwrapped, ali-abassi-remotion-templates (100 families × 10 = 1,000), rve-remotion-templates (81), rendercomp-free (50), swiftclip (32), three.js, react-three-fiber, drei (123), three-stdlib, maath, react-postprocessing, theatre, explainer-3d (11), GSAP (all plugins free), motion, lottie-web, d3, visx, flubber, bezier-easing, uiGradients, world-atlas

## Assets (assets/)
- fonts/ — 41 families, 52 TTF (OFL/Apache)
- textures/ — 15 ambientCG PBR sets + 2 Poly Haven HDRI (CC0)
- models/ — 672 GLB/glTF, Kenney kits (CC0)
- sfx/ — 637 files, 8 Kenney packs incl. music jingles (CC0); ui-pack/ also present
- icons/ — lucide 2,177 SVG, heroicons 1,289, simple-icons 3,478 brand SVGs
- lottie/ — 28 samples · overlays/ — 9 · gradients/ — uiGradients data · map-data/ — 3 files

## Templates (templates/)
- motion-starter/ — Remotion 4.0.484 + @remotion/three + R3F 9 + drei + postprocessing + GSAP + lottie, all installed (249 packages, verified), StarterTest composition ready

## Skills saved with Muse
- motion-graphics-production (custom skill) — production playbook for this library
- video-shotcraft — 124 shot cards + Ink Press template (8 palettes); render pipeline proven (~/workspace/shotcraft_demo/)
- muse-video-prompt-skill — AI-video prompt workflow (separate method)

## Render rules on this VM
- Chromium: curl-download headless-shell zip from remotion.media, pass --browser-executable (/opt/meta-chromium/chrome is policy-locked)
- --concurrency=1, ≤225-frame chunks, ffmpeg concat (RAM ~8 GB)
- ffprobe + frame check before delivery
