# Cinematic brand-film starter

Editable 15-second, 1920×1080 landscape composition, exported at 60 fps. This is a **reference treatment** built around continuous material choreography. Rewrite its metaphor and scene geometry for the actual brand; the ribbon and abstract documents are not a universal advertising formula or a reconstruction of product features.

## Set up once

Use Node.js 22 or newer and npm. The initial install needs a network connection; rendering also needs HyperFrames' browser/encoder runtime to be installed or cached on this machine.

```sh
npm install
npm run setup
npm run check
npm run snapshot -- --at 1.5,4.8,8,10.7,14
npm run render
```

`npm run setup` copies the pinned GSAP and Three.js files from `node_modules` into `assets/`, compiles the JSON configuration, and generates the original 15-second score. No third-party JS bundles, system fonts, screenshots, logo, or encoded soundtrack are distributed in this starter. Runtime dependencies are `hyperframes@0.8.147`, `three@0.181.2`, and `gsap@3.14.2`. Save the generated `package-lock.json` with a production project. The authored composition references local assets. HyperFrames may still bootstrap its runtime or default fonts during compilation; the tested renderer logged a Google Fonts fetch for Inter even with custom local fonts. Verify a complete offline render in the target environment before promising offline operation. There is no publish or feedback command in this package.

## Configure

Edit `brand.config.json`, then run `npm run prepare-assets`. Text is assigned with DOM `textContent`; quotes, Chinese, and HTML-looking strings are rendered literally. The four `shots` entries have `eyebrow`, `line1`, and `line2`. The fourth shot supports both lines but is strongest with an empty `line1` and a short `line2`. Keep headlines concise: fitting long paragraphs into 15 seconds is a writing problem, not a scaling problem.

`accent` recolors the material and accent typography. `climax` controls the fourth-shot background; select a dark value so its white text stays legible, then inspect rendered frames. `logo`, `sansFont`, and `serifFont` may be null or local paths inside `assets/`. When present, the logo is displayed unchanged using `object-fit: contain`. Null means a text-only brand card; the sculptural ribbon is a scene motif, not an invented brand mark. Prefer a transparent PNG/WebP or a self-contained SVG without remote references.

Optional local fonts must be WOFF, WOFF2, TTF, or OTF files that you have permission to use. This package does not distribute fonts. The generated `@font-face` declarations are embedded in `index.html`, so the static checker and browser use the same actual font sources. With a supplied font they load the copied file through a local URL. Without a supplied sans font, `BrandSans` uses CSS `local()` to look for `Noto Sans JP`, `Noto Sans CJK SC`, `Noto Sans SC`, `PingFang SC`, or `Microsoft YaHei`, then the browser's generic sans-serif if none exists. `BrandSerif` similarly looks for installed `Noto Serif CJK SC`, `Noto Serif SC`, or `Songti SC`. **Missing glyphs or a different system fallback will change the result.** For reproducible Chinese output, obtain a properly licensed CJK font, copy it into `assets/`, set the corresponding path, and rerun `npm run prepare-assets`. Record its license and visually confirm the intended glyphs. The generated README and JSON preserve this requirement instead of silently copying a system font.

## Modify the film

- `BRIEF.md`: real brand promise, evidence, audience, and authorization.
- `STORYBOARD.md`: 4 story beats plus a final brand card; rewrite before adapting the scene.
- `frame.md`: creative direction, composition and collision boundaries.
- `index.html`: DOM text, clip windows, one paused GSAP timeline and Three.js time bridge.
- `assets/scene.js`: deterministic geometry, material lighting, time-driven camera and objects.
- `scripts/synth-score.mjs`: deterministic score, generated separately from the visual timeline.

Do not use elapsed real time, `requestAnimationFrame`, a state-accumulating simulation, or render-time network requests. Every `renderAt(t)` call must reconstruct the same frame even when seeks arrive out of order. The third beat intentionally uses camera orbit and visible parallax after objects finish entering. The fourth beat reserves the left text area, with the reflective sculpture on the right; inspect this collision boundary again after changing words, fonts, or geometry.

The starter is fixed to 15 seconds and landscape. Other durations and aspect ratios require deliberate redesign of typography, camera, beat timing, audio, and verification. Passing the checker is not visual acceptance: inspect the five beat centers, transition frames, typography and logo, listen to the actual audio, and inspect the encoded MP4 before delivering it.
