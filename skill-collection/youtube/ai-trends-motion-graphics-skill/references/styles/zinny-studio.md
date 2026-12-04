# Style: Zinny Studio

Approved 2026-10-29. Learned from Zinny Studio's tutorial "Claude makes 3D explainer videos" (6:40). It is the source of the user's copper brand reference image, so it sits naturally on the brand kit. We take the method, not their branding.

- Kit: `assets/styles/zinny-studio/kit.tsx` → `src/styles/zinny/kit.tsx` (imports `../../brand/brand`). Scenes import `../../../brand/icons`.
- Approved scenes: `assets/styles/zinny-studio/scenes/` + `ZinnyDemo.tsx` (LexroAI 32.8-44.97 s).
- Reference frames: `reference/approved-demo-frames.jpg` (the approved demo) (screenshots of the original creator's videos are not included in the public version - send your own reference videos to study them).

## Character

Warm, glossy, editorial. Everything lives on copper light behind smoked glass; glass catches moving reflections. Typography does the personality: bold Inter with **one serif-italic word** in copper. Calmer than ai-trends, richer and warmer than matt-loui.

## Vocabulary (kit helpers)

| Device | Helper | Notes |
|---|---|---|
| Copper stage | `CopperStage` | black → rust gradient, wide soft beams + thin bright diagonal streaks drifting |
| Glass frame | `GlassFrame` | 2.5px peach/copper gradient rim, smoked interior, copper glow, moving reflection band (`sheen` offsets the band per element so they don't sweep in sync) |
| Mixed type | `Mix text="Head over to *DreamFace*"` | `*word*` renders in Instrument Serif italic, copper, 1.12× size. One accent per line |
| Caption chip | `Chip icon=…` | glass capsule under a frame: "Under 2 weeks *old*" |
| Kicker chip | `KickerChip kicker="WITH YOU" text="From *scratch*"` | lower-left over the presenter |
| Chapter card | see `ChapterStep` | mono kicker "STEP ONE" / "PART ONE", glass number tile, `GhostWord` behind, mixed title, tool pills appearing on their words |
| Ghost word | `GhostWord` | giant 13%-opacity uppercase word that drifts slowly; may overflow the frame |
| Screen in window | see `ScreenFrame` | glass window, real logo + name in the header, recording inside, step chip "01 …" bottom-left |
| Split list | see `FeatureSplit` | mixed title + numbered icon rows on the left, presenter framed in glass on the right (same source time, muted → lip-sync) |
| Cut | `Flare` | warm copper bloom over 12 frames |
| Entrance / exit | `Rise`, `useFadeOut` | rise + unblur + scale, soft fade-blur out |

`PipCircle` exists in the kit but **don't use it**: the user adds their own circle cam when editing.

## Other patterns in the source (build when the script fits)

- **Search box typing**: glass search field types a query in mono; suggestion rows appear with the completion in bold; one row highlights. Tool tab ("Blender") above.
- **Video card + stat chip**: thumbnail card with title and mono stat ("3.2M views"), chip below ("Under 2 weeks *old*"), then a second chip replaces it ("3.6M channel *views*").
- **"PERFECT FOR" wall**: giant ghost phrase across the frame, small framed cards in front with serif-italic labels under each ("Explainers", "Numbers").
- **Fake app window** (e.g. a Claude Code chat): glass window, prompt bubble, checklist lines with copper ticks, result card with play button.
- **Watch-next card** bottom-right at the end with "WATCH NEXT / Part *one*".

## Layout and pacing

- Bottom-anchored chips sit **≥95px from the bottom** (user wants breathing room above the player controls) and on the left; keep the bottom-right watermark clear.
- Full-frame copper scenes 2-4 s; presenter shots between them carry kicker chips.
- One accent word per line, one chip at a time; swap chips with a blur cross-fade rather than stacking.
