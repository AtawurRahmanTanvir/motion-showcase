# animation-stack — the proven picture engine

This folder is the complete source of a finished 67 s short ("2D characters in
a colourful 3D world" style), ready to be adapted per episode.

## How to use it for a new episode

1. Copy the whole folder into your Remotion project at `src/videos/<name>/`.
2. **`story.ts` is the worked example you replace**: its shot plan (`SHOTS`),
   camera keys (`CAMS`), kicks, DOF table and `FOREGROUND` were timed to one
   specific narration. Re-plan them from your own `animation/timings.json`
   (the narration master). The camera grammar helpers (`glide`, key
   interpolation) stay as they are.
3. Everything else is reusable infrastructure as-is:
   - `world.ts` / `lights.ts` / `shade.ts` — sky, fog, sun, palettes
   - `build.ts` / `paint.ts` — environment geometry + painted textures (rebuild
     the layout for your story's place; keep the painting approach)
   - `toon.ts` / `cast.ts` / `cardshade.ts` — the character drawing API,
     billboards, crowds, blink/walk cycles, card lighting (re-cast with your
     characters; real animals drawn anatomically plausible)
   - `ink.ts` / `lensblur.ts` / `grade.ts` / `Bridge.tsx` — outline pass,
     composer, grade (rename `BridgeShort`/`BRIDGE_FRAMES` to your composition)
4. Register the composition in `src/Root.tsx` next to the others.
5. Burn subtitles in with a `Subtitles.tsx` keyed off `timings.json` (see the
   skill, phase 8).

## Adaptation checklist

- [ ] `story.ts` SHOTS/CAMS re-planned from the new narration timings
- [ ] Composition renamed and registered
- [ ] Environment rebuilt for the story's place (period-correct details!)
- [ ] Characters re-cast; real subjects match their documented features
- [ ] Stills render at half scale before any full render
- [ ] No narration-description duplication (picture shows, narration adds)
