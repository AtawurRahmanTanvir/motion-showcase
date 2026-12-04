# Case study: 豆包工作 — 让灵感自由成形

Read this when a concrete production example or a demonstrated repair would help. Treat its style as one successful response to a brief, not a mandatory look for future brands.

## Brief and actual approach

The user supplied a white brand screen with a blue loop mark and the line “今天有什么工作要处理？”. They requested a 15-second artistic, premium brand animation with automatic storyboarding, effects, transitions, and freedom to source materials. After seeing the finished film, they approved the result and requested this reusable Skill.

The creative decision was to develop the blue loop into a continuously animated satin-like 3D ribbon. The sculptural ribbon was a visual metaphor; the actual supplied mark appeared unchanged on the final card. Abstract pages and chart sculptures represented the journey from ideas to work without claiming specific product functionality.

The film used real procedural Three.js geometry, materials, environment lighting, camera motion, a paused GSAP typography timeline, and HyperFrames frame rendering. No AI image-generation or video-generation service was used. The soundtrack was synthesized locally with deterministic Node code and processed with FFmpeg.

## Temporal composition

| Time | Message | Visual and motion purpose |
| --- | --- | --- |
| 0–3.1 s | 每一个 / 想法 | Reveal a tactile blue sculptural form and the first masked headline |
| 3.1–6.5 s | 都值得 / 自由成形 | Develop the same form with continuous camera and shape motion |
| 6.5–9.5 s | 从灵感 / 到作品 | Introduce abstract work artifacts; maintain orbit and parallax during reading time |
| 9.5–12 s | 把时间留给 / 创造 | Change to deep cobalt, oversized white type and a reflective sculpture |
| 12–15 s | 豆包工作 / 今天有什么工作要处理？ | Return to white, show the exact supplied mark and hold the brand clearly |

Each transition had a visual reason: continued movement, changed scale/material, a color-field shift, then a quiet brand resolution. A major contrast change supplied the climax; the final card supplied reading time.

## Corrections supported by actual frames

- A large Chinese headline had a 151 px line box around 173 px type. Increasing the box to 176 px corrected clipping. Future projects must measure their own font metrics; those pixel values are case-specific.
- Hidden text initially peeked into its mask. Initial translations were moved beyond the complete mask height before entry. Check the frame immediately before a transition as well as its settled state.
- A small English label competed with the large 3D object and was removed. Decorative labels should not win against the primary message.
- At the blue climax, the silver ribbon crossed the white character “造”. Moving the object right restored readability. This was a screen-space collision problem; a darker text shadow would not have fixed the composition.
- The work-artifact beat looked too static after its entrance. Camera orbit and object rotation were strengthened so geometry and parallax remained perceptible during the reading hold.
- A freeze detector flagged 7.366–9.166 s because most pixels were the steady white background. A crop of the actual moving region had 108 different frames across 7.3–9.1 s, and its frame sequence was visually reviewed. Hash differences were supporting diagnostics, not independent proof of good motion.

## Sound design

The original 15-second score layered a quiet pad, melodic plucks, a pulse, transition sweeps, and a three-note closing signature. Visual beat boundaries and audio accents shared the same timing. The score ended with a release tail rather than an abrupt cut. Its reusable source is in `assets/starter/scripts/synth-score.mjs`; new creative directions should adapt the notes, timbre, rhythm, and transitions.

Measured final audio was approximately −16 LUFS integrated with a true peak near −4 dBTP. These are case measurements, not mandatory platform standards. Signal measurements do not establish that someone listened to or approved a soundtrack.

## Delivery evidence

- Encoded master: 1920×1080, 60 fps, 900 frames, 15.000 s, H.264 video and 48 kHz stereo AAC.
- HyperFrames runtime/layout/contrast check: zero reported issues.
- Lint: no errors; eight organization warnings were retained for a deliberate single continuous world and documented. This does not waive warnings in other projects.
- Actual MP4 stable frames and transition frames were inspected, including the repaired typography/object overlap.
- Editable source and final MP4 were delivered; the user then approved the result.

See [the film](../examples/doubao-work/film.mp4), [contact sheet](../examples/doubao-work/contact-sheet.png), and [original acceptance record](../examples/doubao-work/acceptance.json). The record describes that production only; it is not the verification report for a newly generated project.

## What became reusable

Keep the method: brand evidence → one visual metaphor → continuous motion → readable type → synchronized sound → encoded-video inspection. The portable starter strips the original mark, screenshot, system-font extracts, local paths, and bundled dependency files. It keeps configurable text/palette/assets and the demonstrated motion/typography fixes. Dependencies and original audio are created during explicit local setup.
