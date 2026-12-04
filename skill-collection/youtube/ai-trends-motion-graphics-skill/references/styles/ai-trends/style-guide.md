# Style guide - "AI trends" look

Learned from the user's reference video (an aiTrends tutorial) and refined through the user's corrections on the LexroAI video. Since 2026-10-29 every token comes from the shared brand kit (`src/brand/brand.ts`) via `assets/styles/ai-trends/lib/theme.ts` - the user requires one brand kit for all styles.

## Palette (mapped onto the brand kit)

| Token | Value | Use |
|---|---|---|
| `bg` | brand warm black + 26px dot grid + copper light pools (bottom-right, top-left) | full-frame MG scenes |
| `bgLight` | warm off-white `#f3ede8` + faint 44px grid | screen-recording / UI scenes |
| card | warm gradient `rgba(58,43,33)` → `rgba(30,22,17)`, 2px brand `line` border, faint copper glow | every panel |
| `text` / `textDim` | brand white / greyDim | text |
| `red` / `redDeep` / `redDim` | brand red `#e3263f` / `#b3122a` / `#5a1019` | this style's punch accent: pills, stamps, bars, flashes, strike-throughs |
| `green` | **brand copper** (old green retired) | positive / "Free plan" pills and bursts |

**Text is white.** The user rejected gold/yellow lettering on dark plates because it clashed with the rest of the video. Yellow appeared only where the user asked for it (the gold feature pills at the end of LexroAI). Ask before introducing a new colour.

## Type

- Inter 700-800 for headlines (tight letter-spacing −2 to −3 at 90-110px), 500-600 for subtitles, small caps-style labels at 22-26px with letter-spacing 4 ("PROMO CODE", "LONG VIDEO").
- Caption plates use `displayFont` = brand Inter at weight 800, uppercase, white, dark text-shadow (Anton was dropped when the style moved onto the brand kit).

## Surfaces & components

- **Pill** variants: `red` (glossy gradient + inner highlight + red glow), `glass` (dark, 2px light border), `green`, `light` (dark pill on light bg).
- **AppTile**: rounded square (radius 26% of size) for a tool's icon. Use the real logo when the product has one (the user supplies it); when it doesn't (e.g. a video *model* like Seedance), use a generic icon (`video`) - never invent a fake logo.
- **Stamp**: tilted (−4° to −7°) red glossy banner, heavy white uppercase, pops in from scale 1.6-1.8 with a red `Burst` behind it. For punchlines ("IT'S ALL AI", "ADDS UP FAST").
- **Caption plate** (thumbnail style): dark glossy plate, lighter top half, white-35% border, radius 20, Inter 800 white text; a light sweep crosses it as it lands.
- Logos supplied as images on a white background: crop tightly to the icon with ffmpeg and clip with CSS `borderRadius ≈ 24%` (see `DreamFaceIcon`).

## Motion

- Entrances: `PopIn` (spring scale from 0.5-0.8, blur 14-18 → 0, fade 6 frames), offset slightly along the direction of travel. Headlines with `BlurText` (per-character rise out of blur).
- Exits: `useExit` blur + fade + 6% scale-up over the last 8 frames of a Sequence.
- Every full-frame scene sits inside `Drift` (slow 5-6% push-in) so nothing is ever static.
- Cuts into full-frame scenes: `RedFlash` (6-frame red frame). Leaving a scene through an action (cursor click → zoom into the button → white-out into the light UI scene) reads better than a hard cut.
- Counters ease out and land exactly on the spoken number.
- Stagger lists by ~6 frames, or by the actual word times when the items are spoken.

## Layout rules (from the user's corrections)

- **Overlays on the presenter go along the bottom, in one horizontal row** (centred, ~70-100px from the bottom, dark gradient behind for legibility). The user rejected stacks of chips/cards on the right side next to the face; left is acceptable only if bottom is impossible.
- Reserve each row's final layout from the first frame (render every item, invisible until its time) so the row never re-centres or jumps as items arrive.
- Keep clear of the channel watermark (bottom-right avatar badge in LexroAI videos) - leave ~60px margin.
- Never cover the face. Full-frame cutaways are fine because the audio continues.
- Text must fit its card at the largest value it will show (e.g. "+10%" not just "+3%"); split onto two lines rather than shrinking below ~40px.
