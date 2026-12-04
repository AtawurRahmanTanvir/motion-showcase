# The stickman-in-3D style — what the reference videos actually do

Derived from four frames of viral "2D stickman in a 3D world" shorts: an office/red-button gag, a Wild-West cowboy gag, and a
game-show painting-contest studio (wide shot + over-the-shoulder close-up). Every rule below is something visible in those frames;
the engine bakes each one in.

## 1. The hybrid trick (the whole look)
- **Characters are 2D drawings** with a thick, slightly uneven ink outline (thicker toward the shadow side), flat fills and ONE cel-shaded lilac shadow band — never gradients or 3D shading.
- **Everything else is real 3D**: wood walls, desk, chair, desert, sky, cloud, props — soft lit, shadows, perspective.
- The 2D character stands in the 3D scene like a cardboard cut-out. The camera can move, so parallax and
  perspective sell the 3D world while the character stays cartoon-simple.
- Engine: `Stickman` draws on a canvas every frame → texture on a plane inside three.js.

## 2. Character formula
| Part | Rule |
|---|---|
| Head | Big white circle/egg, ~1/3 of total height, thick dark-navy outline. This is the "face" and the acting surface. |
| Face | No nose. Eyes + brows + mouth only, drawn with 4–8px ink lines. Optional mustache/glasses. |
| Eyes | Few states: dot, wide, heavy-lidded slit, closed arc, dash. Half-lidded "slit" = smug/deadpan/angry. |
| Body | Small pill/trapezoid in ONE flat colour (suit + tie, poncho with zig-zag hem). |
| Limbs | Thin ink lines (12–14px), no muscles. Legs/arms in a dark navy or purple. Hands are tiny white dots. |
| Feet | Small dark ovals. |
| Costume cue | One accessory defines the archetype: cowboy hat, slicked grey hair, top hat, cap. |
| Palette | 1 body colour + 1 accent (orange tie, gold hat band) + white head. |
Why it works: the face stays readable at phone size, and swapping one accessory makes a new character.

## 3. Expression is the acting
There is almost no body animation — the story is told by switching between a handful of faces:
smug → intrigued → shocked → smug again. Hold each for a beat. Squash/stretch and a head tilt add life.
Engine: `char.expr('smug' | 'deadpan' | 'smirk' | 'angry' | 'shock' | 'panic' | 'sad' | 'squint' | 'happy' | 'dead')`.

## 4. The 3D set
- Chunky, rounded, low-detail objects with soft bevels (rounded boxes, capsules, cylinders).
- Saturated but warm palette per location: wood browns + red chair + teal desk mat; or sky blue + sand + cactus green.
- **Culture signifier** instantly says where we are: a kanji hanging scroll (Japan), a saloon porch + cactus (Wild West).
- **One hero prop** carries the plot and is *bigger/closer than realistic*: the glossy red button, the oversized revolver.
- Soft directional light + hemisphere fill, real shadows on the floor/wall, no harsh specular.

## 5. Camera language
- Opening: symmetrical, centred, slightly high, subject in the upper-middle, hero prop bottom-centre (leads the eye down).
- Slow push-in during exposition. Hard CUT to a close-up of the prop when the plot object matters.
- Camera shake + white flash on impact (button press, gunshot).
- Low/medium angles for the cowboy; perspective exaggeration (prop close to lens, so it looms).
- Cut back to the character for the reaction shot (the face is the punchline).

## 6. Captions
- ONE word (or a very short chunk) at a time, centred horizontally, ~70% down the screen — below the face, above the platform UI.
- White, heavy rounded sans, thick black outline, usually lowercase; key words in yellow; quick pop-in.
- Timed to the narration, not decorative: it is the retention mechanism.

## 7. Sound
- Narrator voice-over drives pacing; captions follow it.
- Sparse SFX on every beat: tick, whoosh on cuts, click on the press, boom/gunshot, ding on the reveal.
- **Silence before the punch** (0.3–0.6 s gap between click and boom).

## 8. Story shape (10–45 s)
Hook line in the first 2 s → one setup beat → escalation (the prop, the stare, the reach) → payoff gag →
button line/loop. One location idea, one joke, one reveal. Absurd literalism beats complexity.

## 9. Format
Vertical 9:16 (1080×1920), 30 fps, ≤60 s for Shorts/Reels/TikTok. Keep the subject inside the centre 80% (UI overlays
cover the edges), captions in the lower-middle, nothing important in the bottom 12%.

## 10. How these videos are produced
Code-driven rendering of a 3D scene (three.js / Blender / Unity) with a 2D character layer, then ffmpeg for
encode + audio. That is exactly what `engine/render.mjs` does: seek to frame *t* → draw → grab → ffmpeg.

## 11. Ensemble sets (the game-show / studio frames)
- **A whole TV studio as the set**: lighting truss with spotlights across the top, a big LCD countdown ("30:00"), a glowing red "LIVE" sign,
  a painted forest backdrop (flat sky + purple mountains + stylised pines), wooden stage with a glowing ring, easels with blank canvases,
  side tables with cups of brushes. Set dressing says *what kind of show this is* before anyone speaks.
  Engine: `scoreboard liveSign truss spotlight forestBackdrop pineTree easel table mug brushCup stageFloor handheldStick`.
- **Triangle blocking in the wide shot**: rival left, rival right, authority (judge) bottom-centre, nearest the lens. The eye reads the
  conflict at a glance. Characters sit at different depths (z) so perspective scales them.
- **High, symmetrical wide establishing shot**, then cuts to individual close-ups (judge → painter A → painter B).
- **Foreground blur (depth of field)**: the close-up looks over the shoulder of another character who is large, out of focus and cropped
  at the frame edge. It makes a flat cut-out feel like a real lens. Engine: `ctx.fg(obj)` + `ctx.fgBlur = 14` during that shot.
- **Character archetypes are accessory swaps**: blazer + side-parted hair + angry brows; button-up shirt + afro + beard + visor glasses;
  elderly judge with white tufts, round glasses and bow tie. Same head, different silhouette. Props in hand (pencil, brush) add story.
- **Painterly 3D**: slightly textured, flat-shaded, saturated planes with a soft vignette and light rays instead of photoreal materials.
  Engine: `fx.vignette(0.3)`; keep materials rough and colours saturated.
- **Caption can be UPPERCASE** (white fill, thick black outline) as well as lowercase — pick one per video.
  Engine: `cap.style({ uppercase: true })`, or let tone codes decide per line.
- **Live UI props animate with the story**: the countdown ticks down while people talk — a pure function of time.

## 12. Fidelity pass — drawing, light, background, hero (what makes it look *drawn by a person*)
Full measurements are in `character-sheet.md`; the rules that matter most:
- **Head = wide, flat-chinned superellipse/egg (~1.1× wider than tall)**, outline weight varies around the shape (a hand-inked ring, not a perfect stroke). Skin is white with a cool **lavender** shade on the side away from the light; warm cream in warm scenes.
- **Face features are small, clustered and low** (eyes ±26% of the head's half-width). Brows are tapered brush slabs; the "heavy-lid" eye is a thick bar + half-disc pupil. Mouths are simple (frown arc, dash, grit teeth under a moustache, white laugh oval).
- **Body = tall bean, ~0.6× head width, no neck.** Costume detail sits on the body (lapels, segmented tie, chest logo, denim collar + flap pockets, poncho fringe + hem band, rim-light streaks on glossy suits).
- **Limbs = thin ink lines**, arms bowed outward, very long straight legs, tiny filled dark fists, a soft contact shadow + a faint cast shadow of the cut-out on the floor.
- **Light**: warm key from upper side, **lilac shadows (never black)**, soft bloom on highlights, painterly grain, gentle vignette — `ctx.mood()` does all of it. Hero props get crisp specular glints; the character stays flat.
- **Background rule**: simple, low-contrast, painterly. Faceted pines, brush-streak wood, soft bokeh dots, light shafts, glossy stage floor. The eye must land on the character and the hero prop first. Spend polish budget on the hero prop (bevels, clear-coat, engraving, moving parts), not on the wallpaper.
