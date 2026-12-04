# Style: Matt Loui

Approved 2026-10-29. Learned from two Matt Loui tutorial videos (CapCut + Claude automation; "Claude animated every motion graphic"). We take his *motion language*, not his look: all colours/fonts come from the brand kit.

- Kit: `assets/styles/matt-loui/kit.tsx` (copy to `src/styles/mattloui/kit.tsx`; it imports `../../brand/brand`).
- Approved scenes: `assets/styles/matt-loui/scenes/` + composition `MattLouiDemo.tsx` (LexroAI 23.2-37.45 s).
- Reference frames: `assets/styles/matt-loui/reference/approved-demo-frames.jpg` (the approved demo) (screenshots of the original creator's videos are not included in the public version - send your own reference videos to study them). Look at it before building.

## Character

Calm, keynote-like product UI. Things glide and come into focus; there are no stamps, bursts, shakes or tilted banners. One element is "the subject" at any moment - sharp, lit, rimmed - and everything else steps back. If a scene feels loud, it's the wrong style.

## Motion vocabulary (kit helpers)

| Device | Helper | Notes |
|---|---|---|
| Focus pull entrance | `FocusIn` | blur 18→0, rise 24px, scale .97→1, ~18 frames, soft out-quint (`EASE`) |
| Word-by-word headline | `FocusWords` | each word rises out of blur, 3-4 frames apart |
| Depth of field | `defocus(d)` | push non-subjects back: blur + dim. Animate `d` when the voice moves on |
| Active highlight | `Card active` / row border | copper rim brightens + outer glow on the thing being talked about |
| Camera | `Camera keys=[[frame, scale, x, y]…]` | slow push-ins, gentle pans; settle on the key word, drift after |
| Scene exit | `useBlurOut` | soft blur-out over 10 frames; next scene focuses in |
| Progress / cost bars | `Bar` | thick track, gradient fill, glowing head; `tone="red"` for the costly option |
| Toggles | segmented control in `FreePlan` | indicator slides, labels swap colour |
| Rolling values | price/number swaps blur up/down | never show a number the voice didn't say - blur a placeholder ("$••") |
| Caption over presenter | `GlassCapsule` | one warm-glass capsule at the bottom, light streak, lines swap with blur |

## Layout patterns seen in his videos (build from the kit when the script fits)

- **Headline + card** (approved): big Inter 800 headline on top, one card under it, punchline line below the card.
- **Comparison rows** (approved): 2-3 rows in a card, each with name, mono note, pill tag, bar; focus shifts row to row.
- **Pricing / plan card** (approved): label, toggle, giant number, rule, sentence.
- **Bottom caption over A-roll** (approved).
- **Chapter list**: numbered rows (01-08) dropping in one by one, thumbnail + title + lock icon; the current chapter lifts out with a copper glow while others defocus.
- **Tool slots**: row of empty dashed tiles "1 2 3"; each fills with an app icon + name + small "ALREADY INSTALLED" caption and a check badge as it's named; the next slot glows as "MEDIA GENERATOR"-style placeholder.
- **Connection**: two app tiles with a dotted line between, a pill ("MCP") travels and turns into "● Connected".
- **Overview → zoom**: zoom out to a wall of small cards (everything in the video), then push into one.
- **Receipt / cost card**: "CREDITS USED 0", line items with dotted leaders, perforated divider, big "$0.00".
- **Floating screens** (second video): 2-3 screens in a row with coloured rim glows and floor reflections, or in a light studio with soft floor shadow; camera orbits slightly. Use for "three ways / three tools" moments.
- **Split screen**: graphic panel on the left on a light bg, presenter cropped on the right.

## Pacing

Scene length follows the sentence (3-6 s). Entrances 15-20 frames; hold the readable state for most of the scene; exits 10 frames. Cut back to the presenter between graphic scenes for personality beats.
