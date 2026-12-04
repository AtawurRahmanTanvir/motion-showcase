---
name: kinetic-brand-label
description: Create distinctive, brand-adapted kinetic typography films and edge-to-edge website motion labels from a short site description. Use for animated typographic heroes, wordmark films, dynamic type, restrained glitch, or requests for this motion style. Produces authored timing, playable media, accessible integration and visual QA; not a general website redesign or a talking-head video skill.
metadata:
  version: "1.0.1"
---

# Kinetic Brand Label

Turn a site's purpose into a short, typographic brand performance. Carry the **motion grammar**, not another project's identity: large readable type, controlled changes of scale, quick placements followed by readable holds, a recurring visual idea and a deliberate return to the opening pose. The page should feel as if its brand is moving, rather than displaying a video player.

Start from the user's site description. Do not require a questionnaire. Infer reversible choices from the brief and existing brand assets, state important assumptions briefly, then make the artifact. Ask only when a missing fact prevents implementation—for example, the required brand name is absent and cannot be inferred. A mock concept may use a clearly disclosed provisional name.

## Scope and routing

- **New film or substantial redesign:** read `references/direction.md` and `references/motion-grammar.md`, then choose a rendering path using `references/production.md`.
- **Small iteration:** inspect the current timeline and the user's complaint. Change that concern only. Preserve approved timing, words, color, dimensions and integration unless they cause the reported problem.
- **Website placement:** additionally read `references/web-integration.md`. Keep existing download destinations, navigation, content and audience. This skill does not authorize publication, new accounts, public sharing or unrelated page redesign.
- **Existing renderer:** retain it if it supports deterministic timing, correct type and the required output. The supplied Python renderer is a portable starting point, not a required framework or a finished house style.
- **Before delivery:** use `references/quality-review.md`. Rendering a file is not evidence that the design works.

Resolve all relative paths below against this skill's folder. Scripts accept paths as arguments and never depend on a particular user's home directory, account or source repository.

## What must transfer—and what must change

Keep these relationships:

1. The brand word or wordmark is the visual anchor, not a tiny corner label.
2. Motion changes pace. A fast move earns a stable reading interval; a slow move creates anticipation rather than filler.
3. A meaningful idea connects adjacent scenes: the same letter, a shared baseline, an aligned word, a cropped shape or a product-specific operation.
4. Supporting words keep natural font proportions, shaping and kerning. Scale whole words uniformly. Variable font axes are valid; accidental `scaleX`/`scaleY` distortion is not.
5. Effects punctuate the edit. They do not run continuously or hide weak typography.
6. A loop has an authored seam. The ending pose, camera, background and procedural effects agree with the beginning.

Reinvent the concrete decisions:

- Derive words from what this site does and what its visitors need. Do not reuse generic technology slogans, unexplained code sequences or another project's domain vocabulary by default.
- Derive the palette and type from the new brand. Green/violet cyberpunk is an option for a fitting brief, not this skill's permanent palette.
- Change composition, motif and temporal structure as well as copy. A name swap in the same seven shots is not adaptation.
- Compare with the reference and any project-provided prior treatment. Make substantive differences on at least four axes: motif, typography, palette, layout, scene order, transitions or rhythm. This is a design heuristic, not a uniqueness guarantee.
- Do not copy protected logos, videos or font files from a reference without appropriate rights. Rendered text and font redistribution are separate licensing questions.

## Working sequence

### 1. Inspect and derive

Read existing site files or supplied materials before making a style assumption. Identify subject, audience, primary action, brand text, palette, type and desired intensity. Keep claims grounded in the brief or source material.

Create a short project-local `motion-direction.md` containing:

- a one-sentence concept tied to the subject;
- 2–4 concise supporting expressions, with their purpose;
- palette roles and type choice, including script/language coverage;
- one domain-specific motion motif;
- duration, aspect ratio and intended speed contrast;
- similarities to the requested style and substantive differences from the reference.

If the brief is just “a site for …”, use `references/direction.md` to infer this document. Do not default to asking the user to choose from five styles. The bundled examples are calibration examples, not answers to copy.

### 2. Author the timeline

Write a compact storyboard before encoding. Distinguish stable reading poses, entrances, transitions and accent windows. Start around 12–22 seconds for a web label only when no duration is specified; longer copy or an explicitly leisurely mood may justify more. The user's requirements override this starting point.

Use `references/motion-grammar.md` for scale, timing, continuity and optional glitches. Give every shot a reason to exist. An exact 30-second duration, seven scenes, hexadecimal reveal and three glitches are **not requirements**.

For the bundled renderer, read `references/plan-format.md`, then author a project-local JSON plan. Do not edit the shared examples in place. Extend a project copy of the renderer when its primitives would otherwise force the wrong creative idea.

### 3. Produce and inspect

Use the existing project toolchain when suitable. Otherwise the offline renderer uses Python, Pillow, fontTools and local FFmpeg:

```sh
python3 "<skill>/scripts/validate_plan.py" "<project>/motion-plan.json"
python3 "<skill>/scripts/render.py" "<project>/motion-plan.json" --out "<project>/motion-review" --width 960 --review-only
python3 "<skill>/scripts/render.py" "<project>/motion-plan.json" --out "<project>/motion-output"
python3 "<skill>/scripts/verify.py" "<project>/motion-output/film.mp4" --plan "<project>/motion-plan.json"
```

Use resolved paths, not literal angle-bracket placeholders. `--width` changes resolution without stretching the composition; omit it for native size. `--font` supplies a properly licensed local font instead of an example font. Read script `--help` rather than inventing flags.

Inspect the contact sheet, especially the middle of transitions, macro crops and accent peaks. Then review the playable film at normal speed. Fix observed defects. A contact sheet cannot prove that pacing or flashes feel right; do not claim playback review when only still frames were available.

### 4. Integrate only when requested

Read `references/web-integration.md`. Adapt `assets/MotionLabel.tsx` and `assets/motion-label.css` for React, or its native HTML/JS equivalent. Do not replace the whole site to add the label.

Default web behavior: muted, inline and looping; respect reduced motion; pause while hidden or offscreen; provide a small accessible pause control. Do not add a visible timeline, timecode, caption rail or artificial player frame unless a player is requested. A scroll cue is optional and must target a real following section.

Publish through the user's established workflow only within their authorization. Never silently change a private site to public.

### 5. Review and hand off

Keep editable source, plan, film, poster and a concise QA record. Report actual dimensions/duration and material verification limits. A build passing does not establish visual quality or photosensitive-flash compliance.

Use `references/quality-review.md` for comparison and repairs. Finish when the result is complete and checked; do not keep redesigning an approved film.

## Focused feedback translations

| Feedback | First adjustment |
| --- | --- |
| Too slow | Shorten holds and slow transitions; shorten total duration if allowed. Re-export and update metadata. |
| Too smooth | Add quick moves, sharper cuts and holds. More glitches are not the only answer. |
| Too fast | Give meaningful words longer stable poses; keep short transition accents. |
| Text stretched | Fit the whole word proportionally; preserve ascenders, x-height and baseline. |
| Video in a box | Panoramic composition, true edge-to-edge section, no player chrome. |
| More cyberpunk | Brief displaced color channels and scan tears at chosen beats, not persistent neon. |
| Not too much | Reduce accent count/area before slowing everything uniformly. |
| Less AI-looking | Remove repeated slogans and ornamental microcopy; keep facts and useful controls. |

## Resource map

- `references/direction.md`: brief inference, domain adaptation, variation and copy.
- `references/motion-grammar.md`: timing, type, zooms, transitions, glitches and loops.
- `references/plan-format.md`: exact executable JSON contract.
- `references/production.md`: toolchains, fonts, dependencies, export and portability.
- `references/web-integration.md`: panoramic embedding and interaction behavior.
- `references/quality-review.md`: proof, scoring, repair order and completion.
- `references/evaluation-cases.md`: realistic tests including non-technical brands and non-Latin text.
- `references/validation-record.md`: actual release checks and explicit unverified areas.
- `examples/`: varied executable plans, not fixed style presets.
- `scripts/`: deterministic validation, rendering and media checks.
- `docs/USAGE.md`: English installation, invocation, sharing and licensing guide for recipients.
