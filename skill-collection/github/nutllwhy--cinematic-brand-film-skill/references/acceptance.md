# Final-export acceptance

An attractive browser preview is an intermediate artifact. Accept the **exported MP4** in layers and preserve which checks passed, failed, or still need human judgment. A rendered file, an exit code of zero, or unique frame hashes are not proof of a good advertisement.

## 1. Collect portable evidence

Requirements: Node.js 18+, `ffmpeg` and `ffprobe` on `PATH`. The helper uses only Node built-in modules, passes argument arrays without a shell, and supports spaces and Chinese characters in paths. The tool does not install packages, access a network, modify the video, or require any font assets.

```sh
node scripts/verify-video.mjs "exports/brand film.mp4" \
  --duration 15 --fps 60 --width 1920 --height 1080 \
  --out "verification/brand-film-v1" \
  --at "2.4,5.2,8.8,11.6" --caption "Brand film v1"
```

The `--at` values above are examples: replace them with actual transition centers from the project timeline. Each center receives a frame approximately 0.12 seconds before, at, and after it. Add closer checkpoints if a fast cut or a short flash needs inspection. The tool also samples eleven stable checkpoints over the export, including the opening and final visible frame. All frames come from the final MP4.

Use `--allow-silent` only when a silent deliverable is intentional. Without it, a missing audio stream fails verification. The option does not hide diagnostic silence in an existing soundtrack. Omit `--out` to get a new timestamped directory beside the source; an explicit existing nonempty directory is refused. There is no destructive `--force` option. Re-run into a new directory to keep previous evidence and unrelated files safe.

Outputs:

| Artifact | Purpose |
| --- | --- |
| `verification.json` | Per-stage results, expected metadata, observed metadata, checks, and pending human acceptance |
| `probe.json` | Portable ffprobe metadata, excluding machine paths and media tags |
| `contact-sheet-stable.jpg` | Stable checkpoints in row-major order |
| `contact-sheet-transitions.jpg` | Before / at / after checkpoint rows; created only when `--at` is supplied |
| `contact-sheet-manifest.json` | Every cell's requested timestamp and relative frame path |
| `contact-sheets.md` | Sheet index with readable time tables and captions |
| `stable/`, `transitions/` | Individual decoded checkpoint JPEGs |
| `signal-diagnostics.json` | Freeze candidates, silence candidates, and input loudness measurements |

Exit `0` means the automated checks passed and evidence was generated. The overall report remains `awaiting_human_review`; no field claims final acceptance. Exit `1` means metadata mismatch or failure to generate required evidence/diagnostics. Exit `2` means invalid input or an unsafe output-directory choice. Never report “passed” by looking only for the existence of `verification.json`; read its stage statuses and `automatedPassed`.

## 2. Check the export contract

The helper checks video-track presence, duration, average frame rate, dimensions, decoded frame count, and required audio-track presence. Duration tolerance is the greater of one expected frame and 0.05 seconds; decoded count tolerance is one frame. Frame-rate tolerance is 0.01 fps, so a 59.94 export does not silently satisfy a 60 fps request.

Video-stream duration is preferred over container duration, because AAC packet padding can extend container metadata slightly. AAC audio padding up to two 1024-sample packets or 0.05 seconds, whichever is greater, is ordinary. Larger differences in audio and video duration are recorded for listening rather than silently treated as a matched ending. If an input format lacks video-stream duration, the report uses container duration and exposes both observed values.

The script cannot decide whether composition, camera movement, typography, or music satisfies the brief. Its contract check also does not establish perfect constant-frame pacing; watch the final export at its intended display rate.

## 3. Actually inspect the picture

The Agent must open and view the stable contact sheet and the transition sheet, then inspect the original-size MP4 or individual full-resolution frame crops wherever the sheet is too small to judge detail. Read the manifest to identify which instant each cell represents. When the subject moves against a mostly static background, inspect a crop of the **animated 3D subject** across adjacent frames; global frame changes can conceal a frozen subject.

Confirm the following in the rendered output:

- Every scene has its intended subject, scale, lighting, material response, and visual hierarchy.
- Chinese text is readable and uncorrupted. Typography enters and leaves intentionally, without clipping, collisions, or accidental visibility between scenes.
- Brand marks preserve their actual silhouette, orientation, spacing, and colors; replacement abstractions are not silently represented as exact logo geometry.
- Transition before / at / after frames contain no unintended empty frame, exposure jump, z-order pop, material reset, disappearing object, or overlap.
- Camera motion, object motion, and texture motion remain perceptible in the intended region. Depth, reflections, shadows, and aliasing look plausible at delivery resolution.
- The final brand card has enough stable reading time and finishes cleanly at the actual last frame.

A freeze detector is a **candidate finder**, not a visual judge. A static end card is often correct. A nonzero change or a different frame hash can come from grain or a tiny overlay while the main subject is broken. Conversely, a deliberate hold should not be rejected just because its pixels are identical. Open the flagged frames, judge intent, and document the disposition.

If no transition centers were supplied, the report explicitly says `not_supplied`; the Agent must add timeline-specific evidence before claiming transitions were checked. Generated evidence remains pending until a real visual inspection happens.

## 4. Listen and judge pacing

Play the entire final export with sound, including the first and last half-second. Check musical structure against the scene changes, onset/impact synchronization, transitions, distracting noise, clicks, distortion, dialogue intelligibility where relevant, and a resolved ending. Inspect waveforms or obtain an audio playback tool when listening is not available; do not turn a loudness measurement into a claim that the sound was heard.

The diagnostic pass reports intervals below -50 dB for at least 0.35 seconds, whole-frame freeze candidates of at least 0.5 seconds, integrated loudness, true peak, and loudness range. It measures the input using `loudnorm` but does **not** rewrite or normalize it. Values such as `-inf` may indicate digital silence. Long silence is reported for editorial judgment rather than automatically failed: a pause or silent logo hold can be intentional. Check the actual target platform and brief before choosing loudness limits.

## 5. Record a bounded decision

Keep the tool output unchanged as source evidence. Add a separate acceptance note with the export filename, report directory, timestamps actually viewed, transition and region checks, audio playback status, discovered issues, fixes and re-export evidence, and remaining limitations. Distinguish:

- **Technical checks passed**: the machine-readable export contract passed.
- **Visual evidence generated**: contact sheets exist but may still need inspection.
- **Visual review passed**: an Agent actually viewed the required frames and motion.
- **Audio reviewed**: an Agent actually listened or explicitly labeled a measurement-only limitation.
- **User accepted**: the user reviewed and accepted the delivered video.

Never substitute one layer for another. Report the highest level actually established, with concise limits when playback or a visual inspection is unavailable.
