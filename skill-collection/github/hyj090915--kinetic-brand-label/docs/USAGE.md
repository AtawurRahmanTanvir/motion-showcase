# Usage guide

[Back to the project](../README.md)

## Installation

### Codex

Clone the repository into the personal skills directory, or extract the release ZIP there. The resulting structure should look like:

```text
~/.codex/skills/kinetic-brand-label/
  SKILL.md
  agents/openai.yaml
  references/
  scripts/
  assets/
  examples/
```

If `CODEX_HOME` is configured, use its `skills` directory. Avoid an extra nested `kinetic-brand-label/kinetic-brand-label` folder. Start a new session or refresh skills using your host's supported mechanism if the skill is not yet listed.

macOS/Linux:

```sh
git clone https://github.com/hyj090915/kinetic-brand-label.git \
  "${CODEX_HOME:-$HOME/.codex}/skills/kinetic-brand-label"
```

Windows PowerShell, using the default location:

```powershell
git clone https://github.com/hyj090915/kinetic-brand-label.git "$env:USERPROFILE\.codex\skills\kinetic-brand-label"
```

If you have configured `CODEX_HOME` on Windows, use that configured directory instead. For an existing installation, inspect your local changes before updating; do not overwrite your own edits blindly.

### Other agents

Use the host's documented skill directory and invocation syntax. Keep the whole folder together. The primary entry point is `SKILL.md`; scripts run independently of the host. Some tools support the skill file format but lack filesystem, shell or browser capabilities, so not every tool can perform the whole workflow.

You can also give a file-capable agent the folder and ask it to read `SKILL.md`. Do not promise that a chat-only interface will render video merely because it can read the instructions.

## Your first request

Start with the site name and what it does:

```text
$kinetic-brand-label
MORA is a small neighborhood bookshop and reading room.
We sell independent books and host occasional reading groups.
Make a typography motion label for the website.
```

The agent should infer a direction without making you fill in a long questionnaire. Useful optional context:

- The existing site, repository, logo or brand font.
- The site's audience and main action.
- Language, required copy and words to avoid.
- A particular mood or motion reference.
- A hard duration, aspect ratio or file-size constraint.
- Whether you want only media, a live web animation or integration into the site.

If a brand name is unavailable, the agent should distinguish a provisional concept name from the real identity. It must not invent product capabilities, customer counts, addresses or certifications.

## Prompt examples

### Precise and energetic

```text
$kinetic-brand-label
NEXUS helps developers find the cause of production errors.
Use big type, decisive moves and readable pauses.
A little green/violet channel-split glitch is welcome, but keep it sparse.
Make the hero span the page width and preserve the existing download CTA.
```

### Quiet and tactile

```text
$kinetic-brand-label
A linen bedding brand with an existing serif wordmark.
Make a calm but responsive motion label inspired by folding and layering.
Use our font and palette. No neon or glitch.
```

### A hard duration

```text
$kinetic-brand-label
Create a six-second looping label for FIELD, an independent architecture studio.
Keep the full brand name readable. Use one short supporting phrase at most.
```

### A focused revision

```text
$kinetic-brand-label
Keep the approved words, colors and composition.
The middle feels slow: tighten those holds and make the return more decisive.
Do not add more effects.
```

### Multilingual output

```text
$kinetic-brand-label
Create a Korean-language label for a neighborhood bookshop named 모아.
Keep the Korean brand and supporting copy in Korean.
Use a licensed Hangul-capable font and check the actual rendered words.
```

A fixed 30-second runtime, neon palette, scene count and glitch quota are not requirements. The user's brief takes priority.

## What you should receive

- A concise site-specific direction and storyboard.
- An editable JSON plan or the project's native timeline/source.
- The actual film and a matching poster when video is requested.
- A contact sheet and technical verification results.
- A short record of what was visually inspected and what remains unverified.
- Website integration only when it is part of the request.

The source remains editable so changes to copy, timing and color do not require starting over. Review materials are not meant to appear as labels or timecodes in the final hero.

## Render without an agent

Install Python 3.9+ and FFmpeg/ffprobe using trusted sources. Create a project virtual environment and install `requirements.txt`. No API key is used.

macOS/Linux, from the repository root:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/validate_plan.py examples/signal-tool.json
.venv/bin/python scripts/render.py examples/signal-tool.json --out ../motion-demo --width 960
.venv/bin/python scripts/verify.py ../motion-demo/film.mp4 --plan examples/signal-tool.json --width 960
```

Windows PowerShell:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts\validate_plan.py examples\signal-tool.json
.\.venv\Scripts\python.exe scripts\render.py examples\signal-tool.json --out ..\motion-demo --width 960
.\.venv\Scripts\python.exe scripts\verify.py ..\motion-demo\film.mp4 --plan examples\signal-tool.json --width 960
```

Append `--review-only` to the render command for a contact sheet/poster/seam check without MP4 encoding. Omit `--width` to render at the plan's native size. Use `--help` for the supported flags. The [plan reference](../references/plan-format.md) explains every field.

The renderer writes `film.mp4`, `poster.jpg`, `contact-sheet.jpg`, `first.png`, `last.png` and `render-report.json`. Add `--report media-report.json` to the verification command to save the actual media check. Keep these outputs in your project, outside the shared skill source.

## Fonts and languages

The included Archivo font is a Latin demonstration font. It does not cover Korean. Supply a properly licensed local font covering all actual text:

```sh
python3 scripts/render.py motion-plan.json --out motion-output --font /path/to/covering-font.ttf
```

Alternatively set `font.path` in the plan. Relative paths resolve from the plan's directory. `font.index` selects a face in a TTC collection. Do not distribute a system or commercial font just because it is installed on your machine.

Natural font proportions are preserved: the renderer fits complete words uniformly instead of stretching width and height independently. Complex scripts also need correct shaping; read the [production reference](../references/production.md#font-selection-and-multilingual-handling).

## Add the label to a site

For React, copy `assets/MotionLabel.tsx` and `assets/motion-label.css` into the project, then adapt them to its conventions. Place the component outside the page's text max-width wrapper for a full-width band. Supply the actual film aspect ratio and localized control labels.

```tsx
<MotionLabel
  src="/media/brand-label.mp4"
  poster="/media/brand-label-poster.jpg"
  brand="MORA"
  description="MORA. A neighborhood bookshop and reading room."
  aspectRatio="8 / 3"
  scrollTarget="#books"
/>
```

The scroll target must exist. Omit the prop when no cue is needed. The template provides quiet playback controls and respects reduced-motion preferences. It still needs testing in your actual build and browser. See the [integration guide](../references/web-integration.md).

## Troubleshooting

| Problem | What to do |
| --- | --- |
| Skill is not found | Check folder nesting and host discovery; start a new session if necessary |
| `ffmpeg` or `ffprobe` not found | Install both and ensure they are on PATH |
| Missing glyph error | Choose a covering licensed font; do not replace the requested language |
| Loop seam differs | Match opening/ending text, position, camera, colors and stable poses |
| Media dimensions do not match | Pass the same width override to rendering and verification |
| Text becomes tiny on phones | Shorten or recompose it; do not stretch or blindly crop the master |
| Rendering succeeds but timing feels wrong | Watch at normal speed and revise the actual timeline |
| Too much visual noise | Remove ornamental copy and reduce accent count/area before adding effects |

## Sharing and support

Share the repository or release ZIP, keeping the license and third-party notices. The code and docs are MIT; the bundled font remains OFL. Do not add customer assets, credentials, private project sources or generated caches to your fork.

Found a reproducible problem? Open an issue with a minimal plan and your environment. Built a public example? Share it with the community. **If this skill is useful, please star the repository**—it helps more people find it.
