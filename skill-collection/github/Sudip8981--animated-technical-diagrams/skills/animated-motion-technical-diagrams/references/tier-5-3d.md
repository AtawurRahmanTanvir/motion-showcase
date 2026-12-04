# Tier 5: CAD and 3D assembly motion

Use when spatial relationships matter. Name the parts, choose an assembly origin, define legal separation axes, and retain an assembled reference. An exploded view is explanatory, not proof of manufacturability or physical simulation.

## Autodesk Fusion (Fusion 360)

1. Organize the model into components representing the parts to move. Save an assembled reference.
2. Enter the **Animation** workspace and create a storyboard.
3. Place the playhead at the end of the first desired action, select a component, and use **Transform Components** to move it along a clear axis. Inspect the resulting action's start/end time instead of assuming moving the playhead alone defines the duration.
4. Add successive actions for parts or subassemblies. Use trails to show original attachment direction where helpful. Trail visibility and split-transform controls depend on the current interface; verify their names before prescribing shortcuts.
5. Capture deliberate camera changes and leave a readable hold on the exploded view. Keep the camera stable while explaining a small part.
6. Preserve the original storyboard before reversing. Autodesk documents right-clicking a storyboard in the Animation Timeline and choosing **Reverse** to reverse its action sequence.
7. Use **Publish** and choose the storyboard and resolution. Select a video format actually offered by the installed version/platform; do not guarantee both AVI and MP4 everywhere.

Preview for component collisions, misleading assembly order, trails that intersect labels, and camera clipping. Reversal gives a visual assembly sequence, not a validated real-world assembly procedure.

## Blender: interactive Empty controller

A single Copy Location target adds the same displacement to every unconstrained part at full influence; that translates a group rather than separating it. Use distinct influence/axis settings or per-part controllers for an actual explosion.

For a simple stack along Z:

1. Use independent objects with no animated/constraining parent for this minimal setup. Save their assembled positions.
2. Add a **Plain Axes Empty at world origin**, named `Explode_Control`. Its zero location is the neutral state; the model itself may be elsewhere.
3. On each part add a **Copy Location** constraint targeting that Empty. Enable **Offset**, choose only **Z**, and set both target and owner space to **World Space** for this recipe.
4. Give different parts different Influence values, for example base `0`, middle `0.5`, top `1`. With Offset, each part retains its original location plus a weighted target displacement.
5. Move the Empty from Z=0 to Z=2 scene units. The example offsets are 0, 1, and 2 units respectively, increasing the separation. Use **Invert Z** for a part that should move oppositely. Confirm units, clearances, and constraint evaluation on your model.
6. For radial or multi-axis explosions, use per-part direction controllers or explicit location keyframes; a single scalar influence cannot encode arbitrary independent directions.

If the Empty starts at a nonzero model center, Offset can shift parts immediately. Use a zero-neutral controller and explicitly defined spaces, not a vague "put the Empty at the center" instruction. Parent transforms and existing constraints require a tailored rig.

This setup is **interactive without per-part keyframes**, not a time-based animation by itself. To render, keyframe the Empty at assembled and exploded times, set interpolation, camera, lights, frame range, and output settings, and render the animation. Preview a few frames first.

## Official sources

- [Autodesk: reverse storyboard](https://help.autodesk.com/cloudhelp/ENU/Fusion-Animate/files/GUID-CE177759-2305-464D-A69E-A8FF23F1E563.htm)
- [Autodesk: exploded view and publishing workflow](https://help.autodesk.com/view/fusion360/ENU/?caas=caas/sfdcarticles/sfdcarticles/How-to-create-an-exploded-view-drawing-in-Fusion-360.html)
- [Blender: Copy Location constraint, Offset, spaces, and Influence](https://docs.blender.org/manual/en/latest/animation/constraints/transform/copy_location.html)

The example constraint arithmetic assumes the minimal setup above; it is not a tested production rig for arbitrary imported assemblies.
