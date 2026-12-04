# Motion grammar and timing

Use for storyboarding, repairing pacing or extending the renderer. Numbers below are starting ranges, not rules that override a brief.

## Three kinds of time

Separate these before adjusting overall speed:

1. **Reading hold:** the phrase is stable and complete.
2. **Expressive movement:** a letter, word or camera changes composition.
3. **Transition/accent:** a short event hands attention to the next pose.

A 3-second scene need not contain 3 seconds of easing. It can contain a 180ms arrival, a 1.2-second hold, a 500ms scale change and a brief exit. Conversely, making everything a 150ms cut produces pressure without rhythm.

| Event | Useful initial range | What to watch |
| --- | --- | --- |
| Firm placement / short cut | 120–240ms | Does the final pose land cleanly? |
| Word reveal | 220–500ms | Is it readable before the next event? |
| Deliberate pullback | 500–1100ms | Does it expose useful space, rather than merely move? |
| Stable short brand hold | 650–1400ms | Is it recognisable at a glance? |
| Supporting phrase hold | 900–1800ms | Can a first-time visitor finish reading? |
| Local channel split | 100–260ms | Can it be seen without overtaking the word? |
| Loop landing | 350–700ms stable | Does the next start feel intentional? |

A practical first estimate for a supporting phrase is `0.55 + 0.18 × word_count` seconds of stable reading, then adjust for language, familiarity and size. This is a design aid, not a reading-speed standard. A brand name generally needs less than unfamiliar technical copy. Check at actual web size.

## Pace contrast without chaos

Use at least two movement scales: short decisive moves and slower camera/position changes. Keep enough stable states to make the contrast visible. The last 20% of a long smooth easing often looks like waiting; shorten or flatten it into a deliberate hold.

When the user says “faster”:

- Identify whether the problem is total duration, long holds or slow movement.
- Shorten the identified interval first; do not multiply browser playbackRate and forget UI duration/poster cues.
- If they release a duration requirement, shorten the export instead of adding filler to preserve the old length.
- Re-render at the original output frame rate. Timing should be in the artifact, so autoplay and manual playback remain consistent.

When they say “less smooth”, prefer a firm landing, a hard cut or a short acceleration. Do not interpret it automatically as “add more effects”.

## Easing has a job

- **Snap / quartic ease-out:** fast placement with no overshoot. Good for short textual arrivals.
- **Smooth / quintic ease-in-out:** an intentional pullback, a measured push or a quiet return.
- **Linear:** a purposeful scan or constant drift.
- **Hold:** an unchanged value across a meaningful interval.

Use piecewise keyframes to put these together. Example: scale 1 for 1.1s, grow to 1.7 in 0.25s, hold for 0.2s, cut. Do not put the same easing on every property of every scene. Spring/bounce is a brand choice, not the automatic alternative to smoothness.

## Preserve typography

### Supporting words

Render a complete word or text block with the font's own advances, kerning and shaping. Compute one bounding box, then one uniform fit scale:

`scale = min(available_width / native_width, available_height / native_height)`

Use that scale for both axes. Preserve ascenders and x-height. Cropping each letter to an individual box and forcing every box to the same height makes lowercase letters unnaturally tall. This is especially noticeable in words like “Context”.

For mixed scripts, use a real shaping engine and a suitable font. Do not fake tracking by splitting Arabic or Indic characters into unrelated glyphs. Check combining marks, diacritics, punctuation and Hangul syllables.

### Brand play

If the wordmark allows it, its width can be an expressive subject. Prefer a real font width axis or deliberate optical letter choreography. If separately manipulating letters:

- preserve a shared baseline and the intended cap/x-height relationships;
- use native glyph advances as the starting geometry;
- recompute total width and optical gaps after each movement;
- make distortion an intentional brand-only moment;
- return to a clean, recognisable pose.

Do not deform a supplied protected logo merely because the renderer can. Whole-mark translation, cropping, outlining or camera scale often provides enough personality.

### Long names and mobile

At 360 CSS pixels, a 1920-wide film is displayed at 18.75% scale. A 120px rendered text line becomes only 22.5px. Two lines do not magically double the reading size: divide a text block's total height by its line count when assessing it.

If the support copy becomes too small, shorten it, split it into meaningful scenes, use a two-line layout, or author a mobile-specific composition. Do not stretch the text, add an illegible subtitle or crop essential words with `object-fit: cover`.

## Camera and composition

Use camera scale as composition, not a constant breathing effect.

- **Push into a cut:** a readable word grows into a macro crop immediately before the next scene.
- **Pullback:** a large fragment reveals the complete mark, then stops.
- **Scale contrast:** the brand fills the band while a supporting phrase uses more open space.
- **Offset movement:** the same baseline or letter counter remains aligned across the edit.

Macro crops may intentionally remove parts of the brand at a transition. Essential supporting copy should get a readable uncropped hold. Distinguish those two cases in QA rather than flagging every crop as a defect.

Panoramic canvas ratios around 2.4:1–3:1 often work for a motion label. Use the site's composition, not an automatic ratio. Make the film in that ratio; CSS cropping a finished 16:9 video can remove important content.

## Connected scenes instead of a slideshow

A sequence of isolated words fading in and out is a slideshow. Retain an object or relationship:

- a letter stays in position while neighboring letters reorganize;
- a word's baseline becomes the entry edge of the next phrase;
- a counter or stroke expands into the next field;
- a decoded object remains visible and becomes a larger repeated composition;
- the camera pulls back into a layout already anticipated by the previous shot.

Not every cut needs literal physical continuity. One clear recurring motif plus intentional cuts can feel more authored than an elaborate morph at every boundary. The bundled primitives do not implement every possible match move; extend a project-local renderer when the concept needs one.

## Optional cyberpunk accents

Use only when requested or fitting the subject. Local separation is usually enough:

1. Preserve a clean source frame.
2. Build a foreground mask from the difference between the frame and its background.
3. Offset the mask in opposite directions, subtract the original mask, and color the exposed edges.
4. Displace 2–3 narrow horizontal bands by different amounts.
5. Use a short envelope so the image resolves back to clean type.

A pair such as lime/violet, cyan/red or amber/blue should belong to the palette. Avoid a random rainbow. A starting displacement of about 0.5–1.4% of frame width is visible without turning the entire word into noise. Apply color separation after a negative-image operation if the chosen hues must remain consistent.

Usually start with 0–3 short accents over a 15–20-second film. Zero is often correct. The user's “not too much” instruction should reduce frequency, spatial coverage or duration. It should not make the entire film sluggish.

Full-field flashes are optional and should be exceptional. Favor sustained light/dark acts or local colored tears. Never use a repeated strobe train as the default. The validator's spacing check is conservative project hygiene, not a photosensitivity assessment. When flashes are part of the brief, inspect actual playback and use an appropriate flash-analysis workflow if required by the delivery context. Respect reduced motion on the page.

## Loop construction

Author the closing state before polishing the middle.

For a pose-match loop:

- same complete brand text and font;
- same baseline, alignment, fit box and optical scale;
- same background and ink;
- same camera scale and position;
- no accent crossing the boundary;
- a short stable end interval.

Test the last actual exported frame (`duration - 1/fps`), not just a mathematically ideal value just before duration. Matching two still frames does not guarantee continuous velocity; check that the ending hold and opening action make sense in playback. A subtle compressed pixel difference is normal; a new word appearing at the seam is not.

Use a phase-continuous loop when the concept calls for perpetual drift, but implement and verify that explicitly in the project's renderer. Do not claim a pose-match helper validates a different looping method.
