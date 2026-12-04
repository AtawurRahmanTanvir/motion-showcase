# Brand kit (the user's channel)

Lives in `assets/brand/brand.ts` → copy to `src/brand/brand.ts` in the Remotion project. Every motion style takes its colours and fonts from here; a style defines *how things move and are laid out*, the brand defines *how they look*. When the user names a style, use that style's motion language with these tokens.

Chosen 2026-10-29 to match the avatar studio (warm wood/copper light, dark wall).

## Colours

| Token | Value | Role |
|---|---|---|
| `black` | `#100b08` | base background (warm black, never pure #000) |
| `charcoal` / `card` / `cardHi` | `#1a130e` / `#261d17` / `#3a2b21` | panels, cards |
| `line` | `rgba(255,214,186,0.28)` | dividers, inner borders - visible, not hairline |
| `rim` | `rgba(246,170,120,0.65)` | card rims |
| `grey` / `greyDim` | `#a39a93` / white 72% | secondary text, labels |
| `white` | `#ffffff` | main text |
| `copper` / `copperHi` / `copperDeep` | `#e07a45` / `#f3a06f` / `#a9461d` | **main accent**: highlights, active states, key numbers, light |
| `ember` | `#561e0a` | deep glow tint |
| `red` | `#e3263f` | negatives / warnings / "expensive" only |

## Fonts

- **Inter** (sans) for everything people must read. Headlines ExtraBold 800 at ~100-110px, card titles Bold 700 at ~50-55px, punchlines 48-60px Bold/ExtraBold.
- **JetBrains Mono** only for small labels and metadata (`● COST PER VIDEO`, notes, units) - weight 500, at least 24-26px, 72% white.
- **Inter 900 / italic 800-900** (same family, loaded in `brand.ts`) for heavy caps headlines and italic lockups. Added with the Higgsfield style; a wide display look = Inter 900 caps, -0.03em tracking, `scaleX(1.08)` (no new font).
- **Instrument Serif italic** (`serif`) only for one emphasised word inside an Inter line ("The *setup*"), in copper, ~1.12× the line size. Added with the Zinny Studio style.

Shared icons: `assets/brand/icons.tsx` → `src/brand/icons.tsx` (stroke icons: face, mic, motion, sparkles, check, dollar, clock, gift, tag, link, arrowDown, comment, play, video, image, wand, user).

## Readability rules (the user's corrections - apply in every style)

1. **Big and bold.** If a line is meant to be read, it's Inter 700-800 and large. The first demo used 19-22px mono and 500-weight text; the user said strokes were too thin to read before the frame changed.
2. **Dark backgrounds always carry copper light** - a warm wash on one side, a floor glow, a slow diagonal light beam (like the user's Claude Code reference image). Pure black reads too dark.
3. **Card edges must be clearly lit** - a 2px copper gradient rim, inner top highlight, a light streak sweeping across. Hairline 8% borders disappear.
4. **Hold text long enough to read**: a punchline appears with/just before its words and stays until the scene ends (≥1.5 s); don't reveal and replace within a second.
5. Overlays on the presenter go along the bottom or bottom-left (never stacked on the right beside the face), clear of the bottom-right channel watermark, and **at least 95px above the bottom edge** so there is breathing room above the player controls.
6. **No presenter picture-in-picture circles** - the user adds their own circle cam in the edit.
7. **Never cover the footage** (V43 review, the user's biggest complaint): cards/checklists laid over screen recordings or B-roll made "everything cramped, viewers can't see anything". When text must appear over screen recordings / images / B-roll, shrink the footage into a rounded frame with a copper neon rim on a warm stage and put the text in the freed space: title **above** the frame (top-centre), caption row **below**, or a text column **left** of it. Use `FramedSource` + `FRAME_SEGS` from `assets/patterns/v43-example/frame.tsx` / `timing.ts`. Full-frame cutaway cards are fine over black/audio-only gaps (the user liked those).
8. **The rim must hug the content** - no black band between the copper rim and the screen (user: "that empty black space is annoying, it does nothing"). Run `ffmpeg -i <video> -an -vf "fps=2,cropdetect=limit=0.08:round=2:reset=1,metadata=print:file=out/crops.txt" -f null -` then `python -I scripts/autocrop.py out/crops.txt src/<slug>/autocrop.json`; framed segments without an explicit crop are split by these runs (see `autoSplit` in the v43 `timing.ts`, needs `resolveJsonModule`). Images of characters/logos float in 3D (`float: 1`) with rounded corners.
8b. **Frame only shrinks while a title is shown.** Without a title the framed footage sits big and centred (`BOX.center`); it steps down to `BOX.top` only while a title is above it (`titleSplit` in the v43 `timing.ts`, titles <1.5 s apart merged so the frame doesn't bounce). Empty space above the footage with nothing in it looks wrong to the user.
9. Hide source watermarks (e.g. the Google Flow sparkle on AI-presenter clips) from frame 0 - start the first graphic opaque at frame 0 or crop the logo out.
10. Words appear as they are spoken; never show a number the voice didn't say, and read spoken numbers carefully ("35 5 hundred dollars" = $35.5K).
