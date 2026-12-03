# Motion Lab — Master Index

Built 2026-12-02 on owner's order: research + download until fully equipped for world-class code-based (Remotion) motion-graphics production. Expanded 2026-12-03 with the owner's 3D/logo/music/photo/website-template sources, then deduped, GLB-converted and slimmed. **Current verified state (2026-12-03, after dedupe + conversion + slimming): ~27 GB total.**

## Mapping (mapping/) — start here to find anything
- **MAPPING-GUIDE.md** — plain-language guide (Bangla): which CSV holds what, how to search, worked examples
- **library-map.csv** — master index: 52 rows, one per category/collection
- **models.csv** — 15,262 model files, one row each
- **logos-icons.csv** — 21,570 rows (logos per file; Iconify per set)
- **audio.csv** — 1,823 tracks/SFX with durations
- **repos.csv** — all 55 repos: purpose, usable parts, licence, source
- **assets-misc.csv** — 136 rows: fonts, textures, lottie, overlays, map data, gradients, UI pack, photos, templates, tools, research

## Research reports (research/)
- track-a-github-remotion.md — Remotion-ecosystem repos, verified stars/license
- track-b-3d-engines.md — 3D/animation engine stack, Remotion fit rules, shot recipes
- track-c-assets.md — downloaded assets + licences, 60+ source catalogue
- track-d-knowledge.md — design principles, 20-style catalogue, 10 channels analysed, roadmap, 64 sources
- track-e-final-round.md — final gap-fill: icons, d3/visx, world-atlas, flubber, more Lottie
- component-inventory.md — ~2,457 usable units, categorised with exact paths
- 3d-collection-github.md / 3d-collection-direct.md — the 3D haul: sources, counts, licences
- 3d-sources-catalogue.md — account-gated 3D sources (Sketchfab, BlenderKit, CGTrader, TurboSquid) + reference-only warnings
- collection-logos.md / collection-music.md / collection-photos.md / collection-web-templates.md — batch-2 collection reports
- dedupe-log-assets.csv / dedupe-log-logos.csv / dedupe-notes-assets.csv — what was removed as duplicate, and why
- conversion-report.md / conversion-log.csv — GLB conversion: 8,808 converted; the 128 failures were later dealt with — 111 DAE rescued to GLB via trimesh, 17 mesh-less FBX removed (owner's order) — see dae-rescue-results.csv / garbage-removal-log.csv
- trim-report.md / trim-log.csv — repo slimming record (11.1 GB → 6.6 GB)

## Repos (repos/ — 55, slimmed: usable parts kept, framework bulk trimmed)
Remotion ecosystem: remotion (docs/examples/templates kept), remotion-skills, remotion-three, remocn (790 scene components + 919 presets), remotion-bits (46), remotion-animated, html-video, anything2explainer, github-unwrapped, ali-abassi-remotion-templates (100 families × 10 = 1,000), rve-remotion-templates (81), rendercomp-free (50), swiftclip (32)
3D/animation engines: three.js (examples/docs kept), react-three-fiber, drei (123), three-stdlib, maath, react-postprocessing, theatre, explainer-3d (11), GSAP (all plugins free), motion, lottie-web
Data: d3, visx, flubber, bezier-easing, uiGradients, world-atlas
3D sources: base-meshes, retro3d-assets, cc0-models-Polygonal-Mind, glTF-Sample-Assets, digital-car-3d
Logo/icon sources: thesvg, simple-icons, gilbarbara-logos, icon-sets, flag-icons
Web templates: website-templates (171), web-templates, awesome-landing-pages (29), free-website-templates, 3d-portfolio-hasnain, 3d-interactive-portfolio, homecraft
Lists/catalogues (no content files): 3d-resources, awesome-cc0, open-source-3D-assets, free-3d-models, open-source-avatars
Music/photo sources: open-lofi, images-of-celebs, Celebrity-Face-Recognition-Dataset

## Assets (assets/)
- models/ — **15,262 model files in 12 collections (13 GB): 14,436 GLB + 760 glTF + 66 NASA ZIPs. No DAE/FBX remain — the 111 Blender-failed DAEs were rescued to GLB with trimesh and the 17 mesh-less FBX files were removed (owner's order; research/garbage-removal-log.csv).** Poly Haven 521, NASA 329, Kenney kits + 34 extra packs, base-meshes 900, Polygonal Mind 991, retro3d, glTF samples, BMW car. Mostly CC0/public domain; glTF samples mixed per model, retro3d unverified, BMW CC BY
- logos/ — 18,110 files (860 MB): thesvg 11,698 (8,081 brands), simple-icons 3,477, gilbarbara-logos 2,098, flag-icons 542, iconify 295 JSON = **289 sets / 590,165 icons**
- icons/ — lucide 2,177 SVG, heroicons 1,288 SVG
- music/ — **1,070 tracks, ~32.5 hours, all CC0** (cc0-music 904, open-lofi 166), 2.8 GB
- sfx/ — 753 OGG in 10 Kenney packs (CC0); ui-pack/ — Kenney UI kit (1,314 files)
- fonts/ — 41 families, 52 TTF (OFL/Apache)
- textures/ — 15 ambientCG PBR sets + 2 Poly Haven HDRI (CC0)
- lottie/ — 28 samples · overlays/ — 9 · gradients/ — uiGradients data · map-data/ — 3 TopoJSON files
- photos/ — REFERENCE ONLY markers (no photos downloaded; never for production)

## Templates (templates/)
- motion-starter/ — Remotion 4.0.484 + @remotion/three + R3F 9 + drei + postprocessing + GSAP + lottie, all installed (249 packages, verified), StarterTest composition ready

## Tools (tools/)
- blender/ — Blender 4.2.3 LTS (model conversion/inspection)
- FBX2glTF — Meta's converter (handled the 834 ASCII FBX Blender can't read)
- convert_to_glb.py / sweep_ascii_fbx.py — the conversion scripts used

## Skills saved with Muse
- motion-graphics-production (custom skill) — production playbook for this library
- video-shotcraft — 124 shot cards + Ink Press template (8 palettes); render pipeline proven (~/workspace/shotcraft_demo/)
- muse-video-prompt-skill — AI-video prompt workflow (separate method)
- documentary_clip_production — documentary clip workflow

## Render rules on this VM
- Chromium: curl-download headless-shell zip from remotion.media, pass --browser-executable (/opt/meta-chromium/chrome is policy-locked)
- --concurrency=1, ≤225-frame chunks, ffmpeg concat (RAM ~8 GB)
- ffprobe + frame check before delivery
