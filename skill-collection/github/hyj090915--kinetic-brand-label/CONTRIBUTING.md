# Contributing

Contributions should improve the skill's decisions, rendering reliability or useful range without turning every project into the same template.

## Report a problem

Include the smallest plan that reproduces it, the expected/observed behavior, Python/Pillow/FFmpeg versions, and a screenshot or timecode when useful. Remove private copy, customer assets and local credentials before posting. For a design issue, explain the actual brief instead of only saying the result looks wrong.

## Propose a change

Keep the main `SKILL.md` focused. Put substantial topic-specific detail in the appropriate reference and link it where needed. Preserve user intent, approved creative choices and the distinction between machine checks and visual judgment. Do not add fixed palettes, compulsory effects or invented quality claims.

For renderer changes, include a small plan or meaningful test demonstrating the problem and fix. For new fonts/assets, document their source and redistribution license. Prefer domain-specific examples over many slightly recolored presets.

## Run checks

```sh
python3 -m pip install -r requirements.txt
python3 -m unittest discover -s tests -v
python3 scripts/validate_plan.py examples/signal-tool.json
```

FFmpeg and ffprobe enable the actual media test. The optional Hangul test requires `KBL_TEST_CJK_FONT` pointing to a legitimate local font; do not commit that font or an absolute machine-specific plan. Tests without the optional font should report a skip rather than a false pass.

When changing motion, inspect review frames and actual playback where available. State any unverified parts. A green test run does not establish aesthetic quality.

## Community examples

Public examples from different domains are welcome. Share what the site does, which choices changed, and an output you have permission to show. Please keep discussion relevant to the skill.
