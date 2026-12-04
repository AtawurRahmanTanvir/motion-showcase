# Validation and renderer measurements

Checked 2026-11-09. This records observed evidence, not a guarantee about every model, device or future dependency release.

## Passed

- Skill frontmatter/name/scaffold validation.
- Ten automated behavior tests, including actual MP4 encode/decode, a deliberately mismatched media plan, source seam rejection, deterministic out-of-order frames, native long-word proportions, missing font/glyph errors and a local Hangul-capable font.
- All three bundled plans validate and have identical raw first/last sampled frames. Their contact sheets were visually inspected.
- The signal-tool example rendered at 1920×720, 30 fps, 16 seconds, 480 frames. The actual 411,818-byte file passed silent H.264/yuv420p, complete decode, faststart and encoded-endpoint checks. Source endpoints were pixel-identical.
- React template passed a strict TypeScript check with React 19 and TypeScript 5.9.
- In an isolated local browser fixture, muted looping playback, pause/play state, offscreen pause, preservation of manual pause after scrolling back, functional scroll cue, media-error poster and recovery after a valid source replacement were exercised. The full available width and a 360px container were visually inspected.
- An independent agent used only a neighborhood bookshop brief and the skill to author a new direction, editable plan and 640×240, 17-second film. It chose serif type, paper/plum colors, a fixed reading margin and page-like reveals rather than copying the neon technology example. Actual encoding and verification succeeded without changing the skill or installing system packages. Its output was separately inspected through a contact sheet, poster and encoded still frame.

The Hangul and serif tests used licensed fonts already available locally; these system font binaries and machine-specific plans are **not** included in the shared package. The bundled examples rely only on the included OFL font.

## Reproducible renderer measurements

Measured 2026-11-09 on one Apple M4 machine with 16 GiB RAM, macOS 26.5.2, Python 3.9.6, Pillow 11.3.0, fontTools 4.59.1 and FFmpeg 8.1.2.

Three bundled plans, three runs each, all at **960×360 and 30 fps**. Each timed run starts a fresh Python process and includes plan/font checks, review images and MP4 encoding. The subsequent media verification is outside the timed interval. Cases ran sequentially, with their order rotated between repetitions. No OS cache flush or dedicated-machine isolation was used.

| Plan | Film duration / frames | Median render command | Observed range | MP4 bytes | Verified runs |
| --- | --- | --- | --- | --- | --- |
| signal-tool | 16s / 480 | 3.008s | 2.962–3.041s | 221,256 | 3/3 |
| architecture-studio | 18s / 540 | 2.738s | 2.697–2.872s | 206,000 | 3/3 |
| coastal-stay | 17s / 510 | 1.164s | 1.053–1.172s | 157,958 | 3/3 |

All nine exports passed full decoding, expected dimensions/frame count, silent H.264/yuv420p, faststart and encoded endpoint checks. Raw first/last source frames matched in all nine runs. File sizes were identical across the three repetitions of each case. [Raw measurements](benchmark-results.json) include each run, environment details and SHA-256 hashes of the measured source files, plans and font.

Reproduce from the repository root with the rendering dependencies installed:

```sh
python3 scripts/benchmark.py --width 960 --repeats 3 --output /tmp/kinetic-benchmark.json
```

The script uses temporary storage for media and retains only the JSON report. Change the output path for your system. Timing varies with hardware, dependencies and background work; these measurements are not a promised render speed.

**This measures export of already-authored plans.** It does not measure AI planning time, prove that the skill improves a model, compare competing skills, or establish artistic quality. No baseline or human preference study was conducted. The measured renderer source is identified by hashes so these results need not be trusted against an unspecified future revision.

## Limits

- Continuous visual playback review of every example was not performed. Still-frame review and media checks do not prove perceptual pacing quality.
- The web fixture confirmed the interactions listed above. OS-level reduced-motion changes, a physical phone, keyboard-only navigation and hidden-tab behavior were not independently exercised.
- No photosensitive-flash certification or comprehensive accessibility audit was performed.
- The native render and tests ran on macOS with Python 3.9, Pillow 11.3 and fontTools 4.59. The code is written for Python 3.9+ and uses portable paths/CLI arguments, but Windows and Linux execution were not tested here.
- Independence from a source site was evaluated with one additional domain. This is useful forward-test evidence, not a statistical performance benchmark.

Use `tests/test_invariants.py` to rerun portable checks. The optional Hangul test is skipped unless `KBL_TEST_CJK_FONT` points to a legitimate local font. Rendering speed depends on hardware, resolution, frame count and the authored effects.
