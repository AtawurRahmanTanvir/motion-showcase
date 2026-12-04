# Production and portability

Read this when choosing a renderer or exporting media. The objective is a reproducible, editable artifact, not loyalty to a particular library.

## Choose the path that fits the actual brief

| Situation | Preferred path | Why |
| --- | --- | --- |
| Existing motion project with deterministic timelines | Keep that renderer | Retains approved behavior and avoids needless rewrites |
| Bold type, camera moves, cuts, wipes, echoes, occasional color split | Bundled Python renderer | Offline, repeatable frames, native fonts, small dependency set |
| Existing React motion stack, rich vector masks, complex web fonts | Project's browser or video renderer | Uses its established shaping, assets and export system |
| Custom letter morph, continuous glyph topology or 3D material | Purpose-built project animation | These are not supported by renaming a JSON field |
| User requests only a live web animation | Native DOM/SVG/canvas where appropriate | Do not force MP4 or add a video dependency |
| User requests a playable/exportable film | Render actual media | A CSS demonstration alone is not the deliverable |

The bundled primitives are deliberately limited. They do not implement true letter morphing, particle systems, arbitrary SVG paths, audio, tracking interpolation or per-letter choreography. Adapt the concept or extend a project-local renderer transparently. Do not claim an unsupported effect was produced.

## Reproducible local setup

Use Python 3.9 or newer and a project virtual environment. The renderer requires Pillow and fontTools; encoding and media validation additionally require `ffmpeg` and `ffprobe` on PATH. There is no remote API, account or model key requirement.

POSIX example, after replacing the paths:

```sh
python3 -m venv .venv-motion
.venv-motion/bin/python -m pip install -r "/resolved/skill/requirements.txt"
.venv-motion/bin/python "/resolved/skill/scripts/render.py" motion-plan.json --out motion-output
```

Windows uses `py -3 -m venv .venv-motion` and `.venv-motion\Scripts\python.exe`. Install FFmpeg using a trusted package source available in the environment; do not execute an arbitrary downloaded install script. Check `ffmpeg -version` and `ffprobe -version`. If dependencies cannot be installed in the current environment, deliver the plan/source and clearly identify the unrendered part; do not pretend a JSON plan is a video.

Commands use argument lists internally, not shell interpolation of copy or brand names. Resolve `<skill>` placeholders before running. Place generated media in the project, never inside the shared skill folder. Copy examples before editing.

## Font selection and multilingual handling

1. Prefer the site's licensed font when it suits large display type. Preserve the user's existing identity.
2. Check glyph coverage against every actual phrase, including punctuation, accents and currency symbols. A family name does not prove coverage.
3. The bundled Archivo font is a licensed Latin-oriented demonstration font, **not a Korean fallback**. Its presence does not establish that every film should look like Archivo.
4. For Korean, choose a covering Korean display or text font with appropriate licensing. Use NFC normalization and actual Hangul syllables; do not substitute romanized copy merely to make rendering pass. Set a local `font.path`, or pass `--font` for a local test. TTC collections may need `font.index`.
5. Arabic, Indic and other complex text require proper shaping, direction and a font that supports the script. Pillow builds differ in shaping support. The renderer checks some complex-script ranges and RAQM availability, but this is not comprehensive language validation. Inspect the output or use the project's browser renderer.
6. Render complete words/lines with shaping and kerning. Do not position one code point at a time: combining marks, ligatures and grapheme clusters are not independent glyphs.
7. Variable font axes are set at font level. Unsupported axes on static fonts are not simulated by stretching. The renderer uses weight and optional width axes when available, keeping unspecified axes at their native defaults.

A `.ttf` path in a private machine is not a portable dependency. For handoff either bundle the font **with permission and its license**, use a documented licensed download, or state the required local font. Do not redistribute commercial/system fonts from your machine. OFL font files retain their own license even when the surrounding code is MIT.

## Working resolution and performance

- First validate the plan; this is cheap and requires only Python's standard library.
- Render a 640–960 px wide contact sheet before encoding. Fix illegible copy and broken composition before paying for all frames.
- Encode a reduced-resolution film when timing is uncertain, then render native size once it works.
- Use the intended aspect ratio from the beginning. A 1920×720 panoramic master is an example, not a universal requirement.
- Typical web films can use 24 or 30 fps. Use 60 only when the movement materially benefits and the page budget supports it.
- Native source glyph masks, font objects and outlines are cached. Frames are streamed to FFmpeg rather than retained as a full uncompressed film.
- Large canvases, many outlines and high frame rates still cost time. Do not promise a hardware-independent render speed.
- Render deterministically from absolute time. Out-of-order frame inspection must give the same image as sequential export. Use seeded effects in extensions.

`render.py` writes `film.partial.mp4` while encoding and replaces `film.mp4` only after success. This preserves an earlier finished film during a failed re-render. A failure produces a nonzero exit and a diagnostic; inspect `ffmpeg.log` rather than retrying unchanged indefinitely.

## Deliverable contract

| Artifact | Purpose |
| --- | --- |
| `motion-direction.md` | Explains the idea and brand-specific decisions |
| `motion-plan.json` or project-native timeline | Editable timing, copy and effects |
| `film.mp4` | Silent H.264, yuv420p, faststart; actual requested dimensions |
| `poster.jpg` | Stable readable opening pose, same crop as film |
| `contact-sheet.jpg` | Review coverage, including transition and accent samples |
| `render-report.json` | Source-frame seam check, size, duration and mobile warnings |
| Media verification report | Actual file metadata, complete decode and encoded endpoints |
| Concise QA note | What was visually viewed, tested, corrected and still unverified |

Review images and logs are production artifacts, not visible page decorations. Do not show contact-sheet timecodes in the final hero. Do not ship raw frame sequences, caches or font binaries that are not needed.

## Export and inspect the file that will be served

Run `verify.py` against the actual final file and the matching plan. If a width override was used, pass the same `--width`. It checks dimensions, frame rate/count, duration, silent H.264 format, full decode, MP4 faststart and endpoint pixel difference. It does **not** certify pacing, all device playback, accessibility or flash safety.

Serve the poster and movie with matching aspect ratios and normal HTTP byte-range support where the host offers it. Measure actual bytes. For a modest hero, a few megabytes is a useful starting budget, not a guaranteed target. Prefer lowering unnecessary resolution or increasing CRF modestly over ruining fine type with extreme compression. Reinspect thin strokes, color edges and the seam after any transcode. Do not stack an untested WebM on the page merely to list more formats.

If the site supports multiple breakpoints and the panoramic copy becomes too small on phones, author a genuinely recomposed mobile version. Merely cropping the desktop film can remove the brand. Keep source selection SSR-safe and reserve the correct dimensions to prevent layout shift.
