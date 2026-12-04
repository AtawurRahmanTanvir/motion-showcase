# Tier 4: After Effects motion graphics

Use for precise timing, moving data paths, infographics, layered architectural sections, and tracked map routes. Suggested starting point: 1920 x 1080, 30 fps, separate text/shape layers, and one named group per technical step.

## Traveling lines, dots, and arrowheads

1. Use the Pen tool to draw a shape path. Give it a visible stroke, no fill, and a round cap when appropriate. Choose width for the composition, not a fixed 30 px for every diagram.
2. Add the shape operator **Trim Paths**. Animate **End** from 0% to 100% to reveal a route.
3. For a traveling segment, animate **Start** after **End**, using the same progress curve with a time offset. Preview that the segment has nonzero length and clears the path at the end.
4. For dotted flow, add dashes to the Stroke and animate its **Offset**. Preview the sign of Offset against the arrow's intended direction. Optional stroke taper is stylistic, not necessary for correct flow.
5. For an arrowhead, copy a path to the arrowhead layer's **Position** and enable **Auto-Orient > Orient Along Path** where appropriate. This creates motion keyframes; it is not a live constraint to the original path.
6. Correct coordinate-space differences, anchor points, layer transforms, and artwork orientation before accepting the result. A copied shape-local path can be offset when pasted into composition-space Position.

## Counters and data graphics

For bars with rounded corners, animate a reveal matte or move the bar behind a matte instead of scaling the whole shape non-uniformly. Label the axis and units and use a truthful baseline.

Add **Slider Control** to a text layer, keep its default name, animate its Slider, and use this Source Text expression:

```javascript
Math.round(effect("Slider Control")("Slider")) + "%"
```

Use the pick whip for renamed/localized effects. A time-driven example with no property keyframes is:

```javascript
Math.round(linear(time, 2, 5, 0, 100)) + "%"
```

This interpolates 0 to 100 over composition seconds 2 through 5 and clamps outside that interval. It does not smooth arbitrary keyframes or fetch live data.

For CSV/TSV, import the file as footage and use the Data properties/pick whip to confirm the intended cell. The documented method takes an **array**, not two positional arguments:

```javascript
footage("data.csv").dataValue([0, 0])
```

Adobe's data-driven guide describes this array as zero-based **row, column** indices (its `[15,1]` example is row 16, column 2). Confirm with a known cell in the actual file, including header handling, before driving a chart. Do not present the original `dataValue(col, row)` recipe as valid syntax. Validate numeric values and units before interpolation; do not silently substitute zero for missing or nonnumeric data.

Add the data footage to the composition when required for collection/render workflows. Changing a file is not the same as a live web-data connection.

## Connected node networks

Use **Create Nulls from Paths / Points Follow Nulls**, or the equivalent tool in the installed version, to connect path vertices to controller nulls. Parent labels and node artwork consistently.

Apply a restrained Position expression such as `wiggle(0.5, 8)` only if floating motion helps the story. It must not move nodes across trust boundaries or obscure path direction. Beam can connect two points, but transform their coordinates into the effect's layer space. Treat third-party scripts such as Connect Layers as optional dependencies with their own compatibility and licensing.

## Architectural accordion / push-out

Prepare building parts on separate transparent PSD layers. Do not invent hidden geometry when reconstructing a raster section. Import as a composition, preserve a common reference origin, and animate layer positions with guide lines. Reveal section/grid lines with Trim Paths. Check that parts do not overlap impossibly.

To reverse selected keyframes, use **Keyframe Assistant > Time-Reverse Keyframes** where available; copying them in a different selection order does not reverse time. For a whole rendered/precomposed sequence, use the appropriate layer time-reversal/remapping workflow and check audio/text semantics separately.

## Aerial-map route

For a static map, animate a route directly on a map layer; no tracking solve is needed.

For moving footage of a static scene, solve with **3D Camera Tracker** if the footage is suitable, choose a ground plane/reference, and create the camera/reference layer. Align the route's plane and coordinates to that reference before animating Trim Paths. Add restrained Glow and easing, keeping endpoints geographically correct.

A camera solve reconstructs camera motion relative to a scene; it does **not** solve arbitrary moving/deforming surfaces. Use appropriate point/planar/object tracking or manual work when needed. State scale/projection and tracking assumptions.

## Preview and export

Scrub each numbered event, check layer order and failure gates, then preview at the target frame rate. Render using an available codec/container appropriate for delivery; use an alpha-capable format only when required and supported. Export a short sample to verify fonts, transparency, and color before rendering the complete sequence.

## Official sources

- [Adobe: expression language reference, including linear and wiggle](https://helpx.adobe.com/after-effects/using/expression-language-reference.html)
- [Adobe: data-driven animation, CSV/TSV, and dataValue syntax](https://helpx.adobe.com/after-effects/using/data-driven-animations.html)
- [Adobe: shape attributes and path operations](https://helpx.adobe.com/after-effects/using/shape-attributes-paint-operations-path.html)
- [Adobe: editing, moving, and copying keyframes](https://helpx.adobe.com/after-effects/using/editing-moving-copying-keyframes.html)
- [Adobe: 3D camera tracking](https://helpx.adobe.com/after-effects/using/tracking-3d-camera-movement.html)

Expressions are templates for the named setup, not evidence that an After Effects project was executed here.
