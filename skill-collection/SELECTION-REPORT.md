# SELECTION REPORT — Best 5,000 Skills

Prepared 2026-12-04. Owner's order: from the full collected skill library, pick the
**best 5,000** SKILL.md files for GitHub upload — stubs, junk and duplicates excluded.
Copy only: nothing was deleted, no git commands were run.

## Pipeline numbers (all verified by direct count)

| Stage | Count |
|---|---|
| Candidate SKILL.md catalogued (all 5 source tracks) | 8,394 |
| Duplicates removed (identical SHA-256 content) | −1,975 |
| Unique skills after dedupe | 6,419 |
| Quality filter rejected | −92 |
| — stub size (< 400 bytes) | 35 |
| — no frontmatter `name` | 40 |
| — index / link-list only (link ratio > 45%) | 17 |
| Pool after filter | 6,327 |
| Cut by score (lowest ranked) | −1,327 |
| **Final selected** | **5,000** |
| SKILL.md verified on disk in `skill-collection/` | **5,000** |
| INDEX.csv rows | 5,000 |
| Total size on disk | 5.5 GB (5,590,223,670 bytes copied) |
| Sibling files skipped during copy (log: SKIPPED-FILES.log) | 1,493 entries |

No filter relaxation was needed — the pool (6,327) exceeded 5,000 on the strict rules.

Cross-check: `find` over the source tracks counts 8,395 SKILL.md; the catalogue read
8,394 (one file unreadable). Dedupe keeper priority: official/high-star source first,
then github > registry > youtube > first-hunt tracks — identical content, so only
provenance differs.

## Scoring used

- Source repo stars (log-scaled, up to 30 pts) from INVENTORY-github.csv
- Official-author bonus (+25): remotion-dev, greensock/GSAP, LottieFiles, anthropics, heygen-com
- Curated-pack bonus (+15): OpenMontage, OpenMotion, HyperFrames, kajisho5
- Creator-style bonus (+15): vox, kurzgesagt, johnny-harris / prompt-to-motion, manim, documentary
- Topic relevance (up to +21): motion graphics, video editing, remotion, 3D/animation,
  documentary, voiceover/audio, subtitle, thumbnail, story/script, colour, sound
- Substance bonus for larger, complete skills; penalty for clearly unrelated topics
  (generic web-dev / data-science skills buried inside big packs)

## Final 5,000 — breakdown by source track

| Track | Skills |
|---|---|
| github (mega) | 4,862 |
| registry | 114 |
| youtube | 12 |
| hunt-github (first hunt) | 8 |
| hunt-web (first hunt) | 4 |

The github track dominates because dedupe kept the github copy of identical skills
(it is the canonical clone, usually the higher-star/official source); registry and
youtube tracks contribute their unique skills.

## Final 5,000 — breakdown by topic

| Topic | Skills |
|---|---|
| motion-graphics | 858 |
| story-script | 592 |
| subtitle-caption | 495 |
| video-general | 417 |
| sound-music | 404 |
| 3d-animation | 342 |
| remotion | 306 |
| video-editing | 263 |
| voiceover-audio | 172 |
| documentary | 135 |
| colour-grade | 118 |
| thumbnail | 53 |
| other (general skills from big packs, lowest-scored tail) | 845 |

## Notable inclusions (verified in INDEX.csv)

- OpenMontage pack: 89 skills · HyperFrames: 102 · OpenDesign/OpenMotion family: 577
- kajisho5 production set: 30 · GSAP official family: 33
- haidrrrry `remotion-motion-graphics` (the #1 craft skill) — included via hunt-github

## Copy rules applied

- Each skill copied as `<track>/<repo-or-folder>/<skill-folder>/` with its sibling
  files (references / assets / scripts).
- Skipped and logged in `SKIPPED-FILES.log`: video binaries (.mp4/.mov/.webm),
  single files > 25 MB, `.git` and `node_modules` directories.
- Nested skills (a folder containing its own SKILL.md) were not swallowed into a
  parent skill's copy; each selected skill stands on its own.

## Files

- `INDEX.csv` — one row per selected skill: name, source, source_url, stars, topic, size, path
- `SKIPPED-FILES.log` — every skipped sibling file/dir with reason
- This report — `SELECTION-REPORT.md`
