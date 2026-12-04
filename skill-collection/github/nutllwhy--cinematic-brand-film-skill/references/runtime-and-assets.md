# Runtime and portable assets

## What the starter is

A 1920×1080, 15-second reference composition with a continuous sculptural ribbon/office metaphor, four moving text beats, a contrast climax, and an exact supplied-logo or text-only end card. The source is adaptable; its output is not a universal brand template.

The initializer writes a fresh project and configuration, not a rendered movie. `npm install` downloads pinned direct dependencies; `npm run setup` stages local renderer libraries and synthesizes audio. Check and render are separate steps. Do not claim the template works in a new environment before actually running it.

Prefer `--help` and the generated project's scripts/config as the authority for options. Never copy the original project's absolute paths into a new machine. The package deliberately omits the original user's screenshot, proprietary system font subsets, third-party JS bundles, and credential/cache/log directories.

## Deterministic motion

For HyperFrames, give the root explicit width, height, and duration. Put each timed visual on an intentional `data-start`/`data-duration`, and give it `class="clip"`. Each composition registers a paused GSAP timeline under its composition ID. Register a fully built timeline; don't expose an empty timeline before async font/build work finishes.

For Three.js, derive camera, geometry, material, visibility, and light state from the requested time:

```js
const world = createBrandWorld({ THREE, canvas, width, height });
window.addEventListener('hf-seek', event => world.renderAt(event.detail.time));
world.renderAt(window.__hfThreeTime || 0);
```

No wall clock, free-running render loop, unseeded randomness, cumulative `+=` state, or network fetching at seek time. Seeking directly to 8 seconds and seeking there from 12 seconds must describe the same frame. Local ES modules and shaders must load before capture.

A deterministic procedural lighting environment can supply softbox reflections without an external HDRI. Real material response, selective shadow, perspective, and occlusion carry depth more reliably than oversized glows. Bound mesh detail and test capture speed before raising sampling/geometry resolution.

Audio needs a unique `id`, local `src`, timing, and baseline volume. Do not call media `.play()` or set media `.currentTime` inside the authored composition; let the runtime own it. Frame count comes from duration × fps; audio duration is verified independently.

## Text and identity

Keep the original mark untouched on the final card. A screenshot can be displayed through a precisely measured crop; a clean separate logo asset is preferable when available. Do not regenerate the mark because a low-resolution source is inconvenient, and do not describe an artistic 3D motif as an exact reconstruction.

Embed local font files or use the renderer's documented font mechanism. The original film used locally available Chinese fonts, but those font binaries are not in the public skill. Fallbacks can change glyphs and metrics; inspect the actual requested language. Fix missing glyphs or font downloads before final render. Do not silently pass a Latin font as a working Chinese solution.

In the portable starter, setup embeds real `@font-face` declarations into `index.html` and uses only `BrandSans`, `BrandSerif`, and generic CSS families. Supplied fonts use local asset URLs; missing optional fonts use `local()` sources. Independent testing showed that HyperFrames 0.8.147 rejected undeclared names in a conventional system-font fallback list before running its browser checks. Do not suppress that check: declare the actual sources and inspect the resulting glyphs. The renderer may still bootstrap its own fonts/runtime on first use.

Freeze selected assets into the project and document where they came from. Reusing a cache asset requires identity and semantic fit, not just similar filenames. Avoid bundling `node_modules` or changing licenses on dependency code.

## Changing the starter

- **Message:** replace every text beat, not only the final brand name. Keep the copy within authored line boxes or redesign them.
- **Palette:** change the configured accent/climax and inspect materials against text. Colors can shift under tone mapping and reflections.
- **Logo:** provide a real logo; adapt its contain size/crop based on its proportions. Wide wordmarks and square symbols need different lockups.
- **Metaphor:** edit or replace `scene.js`; change office props when the subject isn't work/productivity.
- **Aspect:** recompose text and camera, and resize renderer/root together. Cropping landscape into portrait is not an automatic equivalent.
- **Duration:** rebuild the beat map, sound accents, holds, and root duration together. The included score and scene are 15s; do not merely change the output flag or stretch speech.
- **Runtime version:** retain the tested pins for a reproducible start. Upgrade deliberately and rerun the scene checks/render; a version update does not prove identical frames.

## Debug the stage that failed

Dependency setup failure, missing font, compiler error, WebGL failure, and visual defect are different problems. Preserve the source, report the actual failing stage, and use the smallest relevant retry. Do not retry publishing or credential changes as a workaround for a render problem.

The original run could not update online HyperFrames skills because GitHub timed out, but the installed CLI successfully rendered. An optional skill update failure did not prove the renderer was unavailable.

The original continuous-world project emitted organization warnings recommending sub-compositions. Its runtime/layout/contrast checks passed after visual fixes. Review such warnings instead of treating them as either errors by default or universally safe to ignore.
