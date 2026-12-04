# Executable plan format, version 1

The JSON plan is a small authored timeline, not a natural-language prompt. Use the examples for syntax. All times are seconds; `duration` is the sum of scene durations. Scenes are sequential and have no overlapping start fields.

## Root fields

| Field | Contract |
| --- | --- |
| `schema_version` | Integer `1` |
| `brand` | Nonempty exact brand text |
| `brief` | Object recording site description, audience and primary action; guidance, not rendered text |
| `direction` | Object recording concept, motif and variation choices; guidance, not rendered text |
| `canvas` | Even `width` and `height`, each 64–7680; `fps` is 24, 25, 30, 48, 50 or 60 |
| `font` | `path` required; optional `weight` (default 760), `width` (native axis), `index` (TTC index, default 0) |
| `palette` | `background`, `ink` as six-digit hex; optional `accent_a`, `accent_b` |
| `scenes` | Nonempty array described below |
| `accents` | Optional array of short global-time effect windows |
| `loop` | `"match"`; different loop methods need a project-local implementation |

`font.path` may be absolute, relative to the plan's directory, or exactly `@bundled/Archivo.ttf`. No network font download occurs. `--font` overrides the path but keeps the plan's font index/axis choices. Archivo does not cover Korean: select a suitable font rather than accepting missing glyphs.

Total duration must produce an integer frame count. Individual boundaries are sampled on the output frame grid. The renderer never interpolates a finished MP4 at runtime or silently appends a freeze to hit a duration.

## Scene fields

Required: `id` (unique), `text`, `duration` (0.1–60), `kind`.

| Field | Values / default |
| --- | --- |
| `kind` | `word`, `stack`, `echo`, `outline` |
| `text` | Complete typeset text. Newlines require `stack`. |
| `align` | `left`, `center`, `right`; default center |
| `size` | Maximum text-block height as fraction of canvas height; default .48, range .08–.9 |
| `max_width` | Maximum native text width as fraction of canvas width; default .88, range .1–1 |
| `x` | Anchor position as fraction of canvas width; default .06/.5/.94 for left/center/right |
| `y` | Text-block centre as fraction of canvas height; default .5 |
| `weight` | Optional per-scene variable font weight; static fonts retain their supplied weight |
| `background`, `ink` | Optional hex overrides, for a sustained palette act |
| `enter` | `none` (default), `rise`, `left`, `right`, `reveal-x`, `reveal-y` |
| `enter_duration` | Positive seconds within the scene; default .3 |
| `transition` | `cut` (default), `wipe-x`, `wipe-y`, `dissolve` |
| `transition_duration` | Positive seconds within the scene; default .2 |
| `tracks` | Optional keyframes for `scale`, `x`, `y`, `echo_drift` |
| `echo_count` | 3 (default), 5 or 7 |
| `echo_axis` | `y` (default) or `x` |
| `echo_gap` | Gap as a fraction of the corresponding canvas dimension; default .38 |

Every text block is proportionally fitted. `size` is a maximum, not a command to stretch the word to that height. A long word may be smaller because width is the limiting dimension.

`word` draws complete natural text. `stack` draws a natural multiline block with shared line spacing. `outline` draws its contour. `echo` adds lower-opacity outlined repetitions around one solid word; outer repetitions may intentionally continue outside the canvas. No explanatory microcopy is generated.

`left` and `right` entrances describe the direction of arrival, not final alignment. Use `align` and `x` for the final position. `reveal-*` clips the mask; it does not scale glyph width. `dissolve` is available but should not become the transition for every scene.

## Tracks

Each track is a nonempty array of strictly increasing local-time keyframes:

```json
"tracks": {
  "scale": [
    {"at": 0, "value": 1, "ease": "linear"},
    {"at": 1.2, "value": 1, "ease": "linear"},
    {"at": 1.5, "value": 1.7, "ease": "snap"},
    {"at": 2.4, "value": 1.7, "ease": "linear"}
  ]
}
```

A keyframe's `ease` controls the interval **ending at that keyframe**. Before the first key, its value is held. After the last key, its value is held. Supported easing: `linear`, `smooth` (quintic), `snap` (quartic ease-out). Scale stays between .2 and 4. Position/drift values may leave the canvas (-2 to 3) for intentional transitions; inspect readability before delivery.

`x`/`y` move the complete text arrangement. `scale` changes camera framing uniformly around the canvas centre. `echo_drift` moves outlined echo rows sideways, as a fraction of width; it has no effect on a horizontal echo arrangement. Choose different compositions rather than stacking every available track.

## Accents

```json
"accents": [
  {"type": "split", "at": 5.1, "duration": 0.2, "strength": 0.75}
]
```

`at` is global film time. Duration is .03–.6 seconds, and the window must fit the film. `split` uses the palette accent colors; `invert` temporarily inverts the field. Strength defaults to .8 and controls split intensity (not inversion opacity). Inversion occurs before color separation, preserving accent hues. Leave accents empty for a non-cyberpunk treatment.

Do not put important text only inside a glitch. Do not use automatic random values per frame. The helper uses deterministic envelopes, making a frame at a given time reproducible.

## Output and useful commands

- `render.py PLAN --out DIR --review-only`: contact sheet, poster, first/last PNG and render report.
- Add `--width 960` for a quick proportional preview.
- Omit `--review-only` to additionally encode `film.mp4`.
- `verify.py DIR/film.mp4 --plan PLAN`: validate native export.
- If exported with a width override, pass the same `--width` to `verify.py`.
- Add `--report FILE` to save verification JSON.

The render report warns when estimated line height is below 22px at a 360px-wide viewport. This is an approximation: inspect complex scripts, outlines and multiline text yourself. The script rejects missing glyphs, invalid plans and mismatched raw loop endpoints instead of silently producing an inferior fallback.

## Minimal matched loop

Use at least two content states for a real brief; this tiny plan demonstrates syntax only:

```json
{
  "schema_version": 1,
  "brand": "NORTH",
  "canvas": {"width": 1920, "height": 720, "fps": 30},
  "font": {"path": "@bundled/Archivo.ttf", "weight": 720},
  "palette": {"background": "#18242c", "ink": "#eef1f2"},
  "loop": "match",
  "scenes": [
    {"id": "opening", "kind": "word", "text": "NORTH", "duration": 2},
    {"id": "return", "kind": "word", "text": "NORTH", "duration": 2,
     "tracks": {"scale": [{"at": 0, "value": 1.5}, {"at": 1, "value": 1}]}}
  ],
  "accents": []
}
```

The schema deliberately does not encode an unlimited effects system. If the brand's motif needs a true glyph morph, material simulation, vector path choreography or bilingual fallback-font shaping, choose a suitable project implementation. Do not claim unsupported JSON fields work.
