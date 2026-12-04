# Look & style reference (measured values)

These numbers come from finished shorts produced with this workflow. They are
the starting values for a new episode; the animation stack implements all of
them. Only change them deliberately, one variable at a time, and re-check
stills.

## Light presets (`lights.ts`, sun camera-relative, frozen per shot)

- **day**: az 75° / el 48°; lit `[1.58, 1.5, 1.33]`, shade `[.30, .29, .36]`,
  lift `[.05, .06, .11]` (cool tint only in shade); sky top `#3e7fd2` → horizon
  `#b8d0ec`; fog = horizon colour, 25→300 m; saturation 1.08; ~15% blue haze
  past 60 m.
- **golden**: az 6° / el 7° (backlit low sun); key toward `#FFB36B` ×1.5;
  violet-blue shade (facade ≈ `#444380`); sky `#ffc47c` → `#8a6f8a`; peach fog
  only past 50 m; sun disc `#ffcf9e` + bloom; contact blobs + real card
  shadows.

## Materials (`paint.ts` / `build.ts`)

- Muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot; heights 7 / 8.4 / 9.8 m.
- Warm grey/beige stone (saturation −35%); ochre wood with near-black seams;
  iron dark and desaturated. Never lemon, never lavender lit faces.

## Ink (`ink.ts`)

- World lines `#030303`, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080×1920;
  creases ×0.8 from 35°; depth jumps from 1%; fog tint 0.3 only far.
- Character ink: dark plum `#241726`, thicker on the shadow side.
- Character cards on layer `NOINK` — they carry their own ink and are never
  outlined by the world pass. Ink must be its own pass **before** lens blur
  (sharing a pass with DOF overwrites it).

## Lens & post

- DOF on ~1/3 of screen time: hook/close-ups cInf 12–16 px (1080), medium 10–12,
  wides/aerials 0. Focus on the eyes of the front row.
- Composer order: ink → lens pre → lens main → bloom (thr 1.0, int 0.5,
  6 levels, radius 0.6) → NEUTRAL tone map → grade; MSAA 4.
- Film grain OFF (reference-measured: none; it quadruples file size).
- Every pixel parameter scales with output height / 1920.

## Characters (`toon.ts` / `cast.ts` / `cardshade.ts`)

- Bean heads h/w 0.94, plum ink `#241726`, eyes 0.26 head-widths apart, no
  blush, no eye highlights, 14 expressions, faces at brightness ~0.93.
- Adults 3.5 head-heights; stick limbs ~0.055 of head width, ink-dot hands.
- Walk: bob 5%, lean 1–7°, planted 0.8 m stride; blinks 0.5–2.3 s (4 frames).
- Contact shadow ~0.5 under the feet + sun-direction tail by day; golden rim
  **inner only** (an offset outer copy turns every hat into a picture frame).

## Camera (`story.ts`)

- Hard cuts on big jumps; everything else smootherstep glides 18–40 f, peak
  ≤ 25 px/f at 720p; every hold creeps 0.15–0.35%/f (0.6%/f on punch words);
  rolls 4–5°; no hand-held float; impact shake flips sign every frame, decays
  over 7 f.
- Foreground props in ~1/3 of shots; every visual reaction lands 0–3 frames
  before its word.

## Readability traps (check every new prop/shot)

- Props closer than ~2 m to the lens become huge cut-off blobs; re-check every
  prop when a camera moves.
- A foreground prop cut by the frame edge must be recognizable or removed.
- Flags: use a period-correct design; red + yellow star/diamond reads as
  Vietnam's flag.
- Painted signs lit by a side sun go grey-blue: give sign faces an unlit
  material.
- Rails at chest height cross torsos: put the lens ~2.5 m up so rails cross
  legs.
- Flat holds read as freezes in QA: every hold needs a creeping push-in.

## Rendering facts

- 2K renders run ~4 fps (≈10 min for a 67 s short); 0.5-scale stills take 3–8 s
  each after a ~40 s bundle.
- Remotion writes a silent audio track — always mux the mix with
  `-map 0:v:0 -map 1:a:0`.
- Every Remotion bundle copies `public/` into the temp folder and never deletes
  it. Point `TEMP`/`TMP` (both macOS and Windows use these names) at a big
  drive, and delete old `remotion-webpack-bundle-*` folders only when nothing
  is rendering.
- Scratch `.ts` files inside `out/` break `tsc` — name them `.txt`.
