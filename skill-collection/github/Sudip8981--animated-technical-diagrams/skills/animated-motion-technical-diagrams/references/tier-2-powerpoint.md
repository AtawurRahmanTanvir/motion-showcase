# Tier 2: PowerPoint presentation motion

Use for explainers that need to remain editable by trainers or presenters. Check that the installed desktop edition supports the chosen transitions and export. Web and desktop features differ.

## Progressive slides + Morph

1. Start with a 16:9 slide, a neutral background, labeled component shapes, and connectors. Keep the full architecture visible at low emphasis.
2. Add a small packet circle or arrow. Duplicate the slide so PowerPoint can match the same object between states.
3. Move that object to the next component on the duplicate. Highlight only the currently active connection. For elbow paths, use intermediate slides or a motion path; Morph is not a network-route solver.
4. Apply **Morph** to the destination slides. A **0.5-second transition** can be a starting design choice, not a mandatory setting. Add readable dwell time per step. Transition duration and automatic slide-advance timing are separate controls.
5. Repeat for request, processing, and response. Use a different label or line style for the return path.
6. Preview the slide show, then export to video or animated GIF if supported. In documented Windows desktop versions, GIF export is **File > Export > Create an Animated GIF**.
7. Check the resulting file's actual total duration. GIF export has a minimum time per slide and transition durations are additional; an automatic advance setting of 0.5 seconds does not guarantee a 0.5-second exported scene.

## Repeated packet/arrow motion

Use a motion-path animation for actual movement along a route. Set repeat behavior in the animation timing controls where supported. **Float In** is an entrance effect, not a general path-following or infinite-loop system.

If you export a short packet sequence to GIF and reinsert it, first test the exported background and loop behavior. Do **not** promise transparent-background GIF export or reliable GIF recoloring in every PowerPoint edition. Prefer recoloring source shapes before export; use a matching solid background or an external alpha-capable workflow if transparency is essential.

Microsoft documents slideshow GIF export as continuously looping. That does not make every individual slide animation loop while presenting.

## Static-diagram reveal

1. Insert the verified diagram image, retaining its original aspect ratio.
2. Add background-matching, outline-free rectangles over steps to be revealed. This works best on a solid background.
3. Apply an **Exit > Fade** to each cover in sequence. Use **On Click** for live training; use automatic timings for an unattended recording.
4. Keep a final uncropped static slide as the accessible summary.

Overlays conceal pixels; they do not create editable components or correct a flawed source diagram. Do not use opaque masks over gradients unless the seam is intentionally hidden.

## Export checkpoint

Watch one full cycle in the target viewer. Check text size, arrow direction, dwell time, slide transitions, and whether the loop restart implies an unintended new request. For exact-duration video, measure the exported file and adjust timings.

## Official sources

- [Microsoft: Morph transition](https://support.microsoft.com/en-us/powerpoint/training/use-the-morph-transition-in-powerpoint)
- [Microsoft: animated GIF from a slide show](https://support.microsoft.com/en-us/powerpoint/make-an-animated-gif-from-a-slide-show)

The GIF source explicitly distinguishes minimum slide time from transition duration. Recipes here are production guidance, not an application test result.
