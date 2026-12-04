# Style: Higgsfield

Added 2026-11-13. Learned from a 15:50 Higgsfield tutorial, "How to Build a Faceless Channel YouTube Won't Demonetize". The format is a real presenter at a desk, intercut with screen recordings and full-frame graphic beats. The reference uses neutral greys plus one electric-blue accent. In our version the accent is **brand copper**, and the glass is warm-neutral. Fonts come only from the brand kit. The reference's wide display face is approximated with Inter 900 caps, -0.03em tracking and `scaleX(1.08)`. Italic Inter 800/900 is loaded in `brand.ts` for the lockups.

- Kit: `assets/styles/higgsfield/kit.tsx` → `src/styles/higgsfield/kit.tsx`. It imports `../../brand/brand` and `../../brand/icons`.
- Demo: `assets/styles/higgsfield/HiggsfieldDemo.tsx`, built on V44 38.7–53.75 s from the 4K source, rendered `--scale=2`.
- Reference: `reference/demo-frames.jpg` (our demo) (screenshots of the original creator's videos are not included in the public version - send your own reference videos to study them).

## Character

Calm, premium, Apple-keynote-meets-product-launch. Very dark spotlight stages and frosted-glass UI pieces, with thin white wires and lots of air. Nothing pops or bounces: **everything arrives out of focus and resolves** (blur → sharp, small drift), then leaves with a motion smear. One accent colour, used sparingly, for the key word, number or pill. The presenter stays the hero. Overlays sit in the empty room space around them or across the desk, never on the face.

## Vocabulary (kit helpers)

| Device | Helper | Notes |
|---|---|---|
| Stage | `SpotStage x y copper` | near-black, slow drifting grey-warm spotlight + a copper pool, heavy vignette |
| Into / out of a stage | `StageIn duration` | blur-dissolve from the footage into the stage and back |
| Any element in | `BlurIn at dx dy blur scale outAt smearX` | the basic move of the style |
| Headline | `Headline text at size` | heavy wide caps, word by word from blur; `*word*` = copper |
| Section card | `StepCard step title` / `StepTag` | outlined "STEP 01" pill + two-line caps title, centred |
| Node card | `GlassNode x y w h icon label at activeAt` | frosted dark rounded square, icon top-left, caps label bottom-left; `activeAt` lights the rim copper |
| Wires | `Wire d={elbow(x1,y1,x2,y2)} at start end` | thin elbow connectors with rounded corners that draw themselves, end dots, a copper light pulse travelling along; `dashed` for "compared to" links |
| Satellite tags | `Satellite ax ay lx ly text at` | tiny grey caps tags on curved hairline leaders around a node (mind-map) |
| Camera | `Camera keys=[{f,x,y,s}]` | slow eased pan/zoom across the node canvas |
| Pills on the presenter | `PillChain items ops dir` + `GlassPill` | glass pills joined by `≈` `=` `&`; the result pill is the copper accent; `dir="column"` for a vertical stack in the room |
| Lockup | `Lockup small big shiftX` | small heavy caps over a giant italic copper caps line that slides in with a smear, across the desk/bottom; soft dark shade behind |
| Text in the room | `RoomText lines at x y turn` | caps turned in 3D (rotateY) into the empty space beside the presenter, lines rising out of depth; children (pills, thumbnails) ride the same plane |
| Kinetic caps | `KineticCaps lines at outAt` | big caps swinging in on X out of focus (full-frame list beats) |
| Numbered tiles | `NumberTile n label at` | small glass tiles with a copper number badge; after each kinetic phrase a tile lands in a bottom row and the row grows |
| Waveform card | `WaveCard label hotAt` | glass card with a mic label and a live waveform; `hotAt` turns it copper and louder ("regular voice" → "voice with skill") |
| Cover-flow | `CoverFlow items times` | 3D carousel of rounded media cards, the centre card big, the sides angled; motion blur while it slides; caps caption swaps underneath |
| Focus ring | `FocusRing x y w h at` | copper rounded ring drawing around a number in a screen recording |

## Layout patterns from the source

- **"In this video" map**: headline top, 5 glass nodes in a zig-zag row joined by elbow wires, with satellite tags appearing around them. The camera drifts left to right as nodes appear on their words.
- **Step cards** between chapters: an empty stage with a step pill and a title, about 2 s.
- **Screenshot + metric nodes**: a screenshot panel on the stage with wires branching to small glass metric nodes (`$4.50 THIS CHANNEL RPM` ⇢ dashed ⇢ `$1.50–$2 TYPICAL RPM`).
- **Kinetic list → tiles**: each list item is said as big kinetic caps, then collapses into a numbered tile at the bottom. Three items end in a row of three tiles.
- **Presenter overlays** stay in the empty room or on the desk:
  - pill chains ("BIGGEST VIDEO ≈ **$22,000**");
  - a vertical pill stack in 3D on the left ("SHORTS = FAST GROWTH & TEST");
  - a two-line lockup over the laptop ("CONSISTENTLY / *GETTING VIEWS*");
  - caps text turned into the room ("BUILT-IN A/B TEST" with thumbnails under it);
  - a floating 3D-tilted screenshot;
  - a glass notification card;
  - a "LINK IN DESCRIPTION" pill.
- **Screen recordings** sit on the dark stage in a rounded panel with a soft rim. They zoom into the part being discussed, and a focus ring draws around the key number. Reuse `FramedSource` from the V43/V44 builds, with a neutral glass rim.
- **Full-frame B-roll** (AI clips) also sits in a rounded rim panel on the dark stage, with thin HUD labels (mono) for data.

## Pacing

Calm. One idea per beat, and each element lands on its spoken word. Presenter beats carry one overlay at a time, usually 2–3 s, then blur out. Full-frame graph beats run 4–7 s with a slow camera drift. Cuts between presenter and stage are blur dissolves (about 9 frames), or a whip-pan with motion blur for energy. Leave lots of empty dark space and keep the text large and bold (brand rule): satellites are the only small text.
