# Style: Pinterest

Approved 2026-10-29. Learned from two Pinterest UI-animation reels: a SaaS dashboard promo (glowing prompt bar, 3D-tilted floating dashboards, stat cards counting, maps with tooltips) and a vertical trading reel (deck of neon-rimmed strategy cards with self-drawing candlestick charts, focus boxes on data rows). Their palettes were neon blue/purple/green; in our version **all colours are brand colours**: rims cycle copper / red / white.

- Kit: `assets/styles/pinterest/kit.tsx` → `src/styles/pinterest/kit.tsx` (imports `../../brand/brand`; scenes import `../../../brand/icons`).
- Approved scenes: `assets/styles/pinterest/scenes/` + `PinterestDemo.tsx` (LexroAI 9.4-23.2 s).
- Reference: `reference/approved-demo-frames.jpg` (screenshots of the original creator's videos are not included in the public version - send your own reference videos to study them).

## Character

Product-UI showcase energy: crisp dark interface pieces glowing at the edges, things that *do something* on screen (type, draw, count, shuffle, snap). Techy and data-driven, more dynamic than matt-loui, less shouty than ai-trends.

## Vocabulary (kit helpers)

| Device | Helper | Notes |
|---|---|---|
| Stage | `GlowStage x y` | warm black, pulsing copper glow pool where the subject sits, masked dot grid |
| Neon card | `NeonCard tone` | 3px bright rim (copper/red/white), outer bloom, inner edge glow. `tone` can switch mid-scene (copper → red when things go wrong) |
| Card header | `IconTile tone` + Inter 800 title + mono subline | |
| Card footer | `CardNote tone` | dot + one sentence in an inset box |
| Self-drawing chart | `DrawChart values at len level levelLabel` | line draws with glowing head dot, gradient fill follows, dashed level line labelled in mono (e.g. "REAL HUMAN", "BUDGET") |
| Card deck | `Deck switchAt cards` | stacked cards; at each `switchAt` the front card drops forward/fades and the next rises. Give each card its own tone |
| Prompt bar | `GlowPrompt text at` | rotating copper/red/white gradient rim + bloom, types the prompt, caret, send button |
| Focus box | `FocusBox at rect tone` | glowing box snaps (shrinks onto) a row/area and pulses |
| 3D panels | wrap in `perspective` + `rotateY/rotateX` drifting over the scene | |
| Exit | `useOut` | blur + fade + slight scale |

## Other patterns in the source (build when the script fits)

- **Stat cards row**: 3-4 dark cards ("Creators 17 / Total number") whose numbers count up while the camera pans across them; one card slightly in front.
- **Platform split card**: two-four ring gauges with platform icons and percentages counting up.
- **Map with tooltip**: tinted region map (copper shades), cursor moves, tooltip card with a ranked list.
- **Floating dashboard assembly**: the full UI tilts in 3D, panels slide in one by one, then the camera dives into one panel.
- **Pill nodes joined by curves** (on a light background): "Strategy 1 → Strategy 2" pills with a bezier line drawing between them.
- **Emoji + neon caption box**: short punchline in a glowing rounded box with an emoji above it (keep text bold Inter).
- **Logo outro**: brand mark with glowing line underneath and chevrons.

## Pacing

Each card/panel does one action per sentence (type, draw, count or shuffle) timed to the key word. Scenes 3-5 s. Cut back to the presenter for short personality beats; overlays over the presenter follow the brand rules (bottom/bottom-left, ≥95px from the bottom).
