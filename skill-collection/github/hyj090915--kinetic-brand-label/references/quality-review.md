# Quality review and repair

Read before delivery. Review the artifact, not the sophistication of its code or the length of its storyboard.

## Evidence ladder

| Evidence | Establishes | Does not establish |
| --- | --- | --- |
| Valid plan | Supported values, timing ranges and basic contrast | Good art direction |
| Contact sheet | Composition, sampled accents, type shape and key poses | Real-time pacing |
| Raw endpoint equality | First/last source images agree | Matching velocity or smooth loop perception |
| Encoded file verification | Actual dimensions, codec, decode, faststart and endpoint similarity | Browser UX or perceptual quality |
| Normal-speed playback | Reading intervals, edits, energy and perceived loop | Every device or flash compliance |
| Embedded browser check | Actual layout/controls in tested environment | Universal device support |

Keep those claims separate in the final QA note. Never claim to have watched a film when only extracting frames. If playback review is unavailable, still produce the most useful artifact, identify that limit, and avoid marking perceptual checks as passed.

## Review in the visitor's order

**First glance.** Is the brand identifiable within the first second? Does the strip belong to this site? Is its hierarchy clear without reading a note from the designer?

**First cycle.** Can a new viewer read every essential phrase without replaying? Does fast motion lead into stillness, or does everything drift continuously? Are there sections where nothing meaningful happens? Is the motion expressing the subject or merely showcasing effects?

**Second cycle.** Does the loop start feel like a reset? Do residual effects jump? Does the same accent become tiring on repetition? Would a user trying to click the actual site CTA feel distracted?

**On a phone.** Do phrases still read? Are macro crops deliberate? Are the touch controls reachable? Does the label dominate the entire screen for no reason?

## Scoring that drives decisions

Score each criterion 0–2. This is an editing aid, not a mathematical quality certification.

| Criterion | 0: repair | 1: adequate | 2: resolved |
| --- | --- | --- | --- |
| Site specificity | Name swap/generic slogan | Relevant words | Motion and copy grow from the site's purpose |
| Typography | Distorted, tofu or illegible | Readable | Native proportions, convincing hierarchy and optical spacing |
| Rhythm | Uniform drift or unreadable cuts | Readable pacing | Distinct speeds with intentional holds |
| Continuity | Unrelated slides | Some recurring elements | Clear visual handoffs and evolving motif |
| Restraint | Effects compete with message | Mostly controlled | Every accent earns its place |
| Loop | Jump or unrelated end | Matching pose | Matching pose and believable velocity/rest |
| Integration | Framed player/overflow | Fits layout | Belongs to the page and retains usable controls |

A zero in typography, loop or integration is a concrete blocker for the corresponding deliverable. Fix it before polishing. Do not pursue an arbitrary perfect score by extending scope or adding effects. If the user asks for a concept only, integration is not applicable.

## Reference comparison without cloning

If reference media are available, review the requested reference and your own result at comparable display size. Record a few timecoded observations: typography hierarchy, pacing pattern, type-to-frame scale, amount of stillness, effect density and transition continuity. Do not claim reference review based only on a title or thumbnail. If access is unavailable, state that the comparison is based on the supplied description and observed assets.

Compare **relationships**, not pixel identity. A strong adaptation may preserve a sharp move/long hold relationship while changing the palette, alignment and motif completely. Verify at least four substantive differences from the reference or selected starting example. Do not equate a different random seed or new text with original art direction.

## Repair order

1. Correct claims, spelling, glyph coverage and copy meaning.
2. Correct natural type proportions and mobile legibility.
3. Remove unnecessary shots or decorative microcopy.
4. Repair the sequence's visual handoffs and reading intervals.
5. Tune motion contrast; fast placements can coexist with calm overall pacing.
6. Reduce or reposition effects. Preserve whole-word reading outside accent windows.
7. Match the loop pose and residual movement.
8. Verify the final encode and page interaction.

Typical diagnoses:

| Symptom | Likely cause | Narrow repair |
| --- | --- | --- |
| “CONTEXT” looks long and rubbery | Independent width/height fitting | Re-render the complete word; use one uniform scale or legitimate font axis |
| Smooth but boring | Every property eases slowly across every scene | Add a fast placement and a stable hold; cut filler |
| Fast but exhausting | No recovery intervals | Extend selected holds and simplify background motion |
| Technological skin on every brand | Default neon, codes and scanlines | Derive a domain motif and remove unrelated effects |
| Four random digits appear | Unexplained decoding trope | Remove or replace with a meaningful, verified datum |
| Fancy but generic | Repeated abstract promises, ornamental rails, redundant sublabels | Keep useful language and one principal visual idea |
| Color glitch vanishes under inversion | Effects applied in wrong order | Apply full inversion before colored glyph fringes, or separate the beats |
| Poster flashes at loop | Wrong opening frame/loading behavior | Use matching poster and stable endpoints; inspect actual playback |
| Movie looks boxed | Wrong DOM wrapper or ratio | Move the section outside max-width; match source geometry |
| Tiny text on mobile | Desktop-only composition | Shorten/recompose copy or author mobile version |

## Repeatable checks

Use `scripts/validate_plan.py`, `scripts/render.py` and `scripts/verify.py` as documented. The bundled unit tests exercise renderer invariants:

```sh
python3 -m unittest discover -s "/resolved/skill/tests" -v
```

Dependency and font failures should explain what is missing. Keep outputs in a temporary/project folder. Inspect the generated film, not just a successful process return code. After a narrow change, rerun checks affected by it; do not endlessly rerun unrelated work.

## QA note template

```text
Direction: [site-specific idea and key differences from reference]
Output: [actual dimensions, duration, frame rate, file size]
Source checks: [plan validity, glyph coverage, sampled frames, seam]
Media checks: [decode, faststart, encoded endpoints]
Visual review: [contact sheet / real-time playback; say exactly which]
Integration: [viewports and interactions actually exercised, or not requested]
Corrections: [observed defect → change]
Remaining limits: [only material unverified items]
```

Do not fill missing evidence with optimistic boilerplate. Flash/inversion checks in the scripts are conservative creative limits, not a WCAG/medical certification. If the brief does not need flashes, omit them. Essential content and controls should not depend on catching an effect frame.
