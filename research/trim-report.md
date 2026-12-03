# Repo Slimming Report — motion_lab/repos/

**তারিখ:** 2026-12-03 · **Scope:** শুধু `repos/` (assets/ ও templates/ অপরিবর্তিত)
**ফলাফল:** 11.14 GB → **6.61 GB** · মোট **4.52 GB** সাশ্রয় · 512টা deletion, প্রতিটা `trim-log.csv`-তে logged (repo, path, size_bytes, reason)
**Repo সংখ্যা:** 56 → 55 (ভাঙা CC0-1.0-Music shell বাদ)

## যা মোছা হয়েছে (নিয়ম অনুযায়ী)

| ক্যাটাগরি | উদাহরণ | মোট প্রভাব |
|---|---|---|
| Nested `.git` folder (সব repo) | cc0-models 1.58 GB, glTF-Sample-Assets 1.01 GB, 3d-interactive-portfolio 161 MB, icon-sets 156 MB | ~3.4 GB |
| Framework engine source (npm-available) | remotion-এর compositor/core/renderer ইত্যাদি packages, motion-এর packages + `.yarn` cache (268 MB), three.js-এর src/build/tsl, lottie-web-এর player source | ~0.7 GB |
| Demo preview media | ali-abassi site/thumbnails (321 MB) + site/previews (25 MB), 3d-interactive-portfolio preview gif+mp4 (176 MB) | ~0.52 GB |
| Test/CI/editor machinery | test/tests/__tests__/spec folder, .github, lockfile, changelog, lint/editor config, docker ফাইল | বাকিটা |
| ভাঙা partial clone | `repos/CC0-1.0-Music` — working tree খালি, শুধু .git shell; আসল music `assets/music/cc0-music/`-এ (905 file) অক্ষত | 0.4 MB |

## যা রাখা হয়েছে (usable অংশ)

- **সব আসল content:** model pack (cc0-models, glTF-Sample-Assets, base-meshes, retro3d), icon data (icon-sets/json 761 MB, thesvg, simple-icons, gilbarbara, flag-icons), logo collection, template collection (website-templates-এর 171টা template, ali-abassi-র `src/`-তে 1,000 template, remocn registry 790 component)
- **Framework repo-তে examples + docs:** remotion-এর `packages/docs`, `packages/example*`, সব `template-*` package; three.js-এর `examples/` (437 MB), `docs/`, `manual/`, `editor/`; motion-এর `dev/`; theatre-এর `examples/`
- **Built library যেখানে সেটাই usable:** lottie-web-এর `build/` (33 MB), GSAP-এর `dist/`+`esm/`+`src/` পুরোটা (মাত্র 6 MB)
- **Component source যেখানে source-ই product:** drei `src/`, react-three-fiber, three-stdlib, maath, visx `packages/`, theatre `packages/`

## Judgment calls (সন্দেহে রাখা হয়েছে)

- `github-unwrapped/public/output.mp4` + `sample.mp4` (31 MB) — project-এর public asset, code reference থাকতে পারে বলে রাখা হয়েছে
- glTF-Sample-Assets-এর model screenshot gif (~17 MB) — model documentation হিসেবে রাখা
- three.js examples-এর texture video (sintel/kinect ইত্যাদি) — example গুলোর functional asset, রাখা
- remocn-এর Next.js app অংশ — registry যেই app দিয়ে serve হয়, ভাঙার ঝুঁকিতে অক্ষত রাখা (শুধু `evals/`, test, Dockerfile, lockfile বাদ)
- icon-sets-এর `src/`+`lib/`+`css/` (~3 MB) — ছোট, utility হিসেবে রাখা
- `repos/remotion-three` আসলে remotion monorepo-র আংশিক copy যার ভেতরে শুধু `packages/three` (@remotion/three) — source অক্ষত আছে, শুধু lockfile বাদ গেছে

## Skipped (নিরাপত্তার জন্য রাখা)

- `website-templates/startbootstrap-sb-admin-2-1.0.5/bower_components/holderjs/test` ও `morrisjs/spec` — পুরনো template-এর vendored library-র ভেতরের folder, asset file থাকায় মোছা হয়নি (আকার নগণ্য)

## Repo অনুযায়ী before/after

| Repo | Before | After | Saved |
|---|---:|---:|---:|
| cc0-models-Polygonal-Mind | 3798.5 MB | 2216.2 MB | 1582.3 MB |
| glTF-Sample-Assets | 2409.9 MB | 1402.6 MB | 1007.4 MB |
| ali-abassi-remotion-templates | 360.3 MB | 14.1 MB | 346.2 MB |
| 3d-interactive-portfolio | 353.2 MB | 17.1 MB | 336.1 MB |
| remotion | 550.2 MB | 234.5 MB | 315.7 MB |
| motion | 278.4 MB | 4.5 MB | 273.9 MB |
| retro3d-assets | 711.5 MB | 478.5 MB | 232.9 MB |
| icon-sets | 916.3 MB | 760.4 MB | 155.9 MB |
| website-templates | 542.1 MB | 397.1 MB | 144.9 MB |
| base-meshes | 197.3 MB | 109.7 MB | 87.6 MB |
| thesvg | 109.8 MB | 71.2 MB | 38.6 MB |
| awesome-landing-pages | 73.9 MB | 42.4 MB | 31.5 MB |
| lottie-web | 52.9 MB | 37.9 MB | 14.9 MB |
| three.js | 562.6 MB | 550.3 MB | 12.3 MB |
| free-website-templates | 28.5 MB | 17.6 MB | 10.8 MB |
| gilbarbara-logos | 23.9 MB | 17.1 MB | 6.8 MB |
| web-templates | 23.3 MB | 17.1 MB | 6.2 MB |
| homecraft | 13.1 MB | 7.2 MB | 5.8 MB |
| remotion-three | 4.1 MB | 0.1 MB | 4.0 MB |
| simple-icons | 9.0 MB | 5.5 MB | 3.6 MB |
| 3d-resources | 12.4 MB | 9.7 MB | 2.7 MB |
| 3d-portfolio-hasnain | 3.9 MB | 1.9 MB | 2.0 MB |
| open-lofi | 3.1 MB | 1.6 MB | 1.6 MB |
| theatre | 9.6 MB | 8.1 MB | 1.5 MB |
| visx | 6.4 MB | 5.1 MB | 1.3 MB |
| open-source-avatars | 10.3 MB | 9.3 MB | 1.1 MB |
| react-three-fiber | 3.9 MB | 3.2 MB | 0.7 MB |
| github-unwrapped | 148.1 MB | 147.4 MB | 0.7 MB |
| drei | 27.3 MB | 26.8 MB | 0.5 MB |
| remotion-animated | 1.4 MB | 0.9 MB | 0.5 MB |
| explainer-3d | 0.5 MB | 0.1 MB | 0.4 MB |
| remocn | 86.6 MB | 86.2 MB | 0.4 MB |
| uiGradients | 0.6 MB | 0.2 MB | 0.4 MB |
| swiftclip | 2.9 MB | 2.6 MB | 0.4 MB |
| CC0-1.0-Music | 0.4 MB | 0.0 MB | 0.4 MB |
| d3 | 1.7 MB | 1.4 MB | 0.3 MB |
| remotion-bits | 1.9 MB | 1.7 MB | 0.2 MB |
| free-3d-models | 0.7 MB | 0.5 MB | 0.2 MB |
| react-postprocessing | 1.0 MB | 0.9 MB | 0.1 MB |
| bezier-easing | 0.1 MB | 0.0 MB | 0.1 MB |
| open-source-3D-assets | 1.3 MB | 1.2 MB | 0.1 MB |
| digital-car-3d | 0.2 MB | 0.1 MB | 0.1 MB |
| rendercomp-free | 5.4 MB | 5.3 MB | 0.1 MB |
| maath | 5.6 MB | 5.6 MB | 0.1 MB |
| Celebrity-Face-Recognition-Dataset | 0.1 MB | 0.0 MB | 0.0 MB |
| flag-icons | 3.9 MB | 3.9 MB | 0.0 MB |
| awesome-cc0 | 0.0 MB | 0.0 MB | 0.0 MB |
| three-stdlib | 5.1 MB | 5.1 MB | 0.0 MB |
| images-of-celebs | 0.0 MB | 0.0 MB | 0.0 MB |
| html-video | 11.2 MB | 11.2 MB | 0.0 MB |
| flubber | 0.4 MB | 0.4 MB | 0.0 MB |
| world-atlas | 0.3 MB | 0.2 MB | 0.0 MB |
| anything2explainer | 23.0 MB | 23.0 MB | 0.0 MB |
| GSAP | 6.0 MB | 6.0 MB | 0.0 MB |
| remotion-skills | 0.9 MB | 0.9 MB | 0.0 MB |
| rve-remotion-templates | 0.2 MB | 0.2 MB | 0.0 MB |
| **TOTAL** | **11.14 GB** | **6.61 GB** | **4.52 GB** |

পূর্ণ deletion তালিকা: [trim-log.csv](sandbox://workspace/motion_lab/research/trim-log.csv) (512 row)
