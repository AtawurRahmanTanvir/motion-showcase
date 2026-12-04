# Kinetic Brand Label

**Describe your site. Give its typography a rhythm of its own.**

An open-source AI agent skill for creating brand-specific kinetic typography films and edge-to-edge website motion labels. It combines art direction, editable timelines, an offline MP4 renderer, and a web integration template.

[Get started](#quick-start) · [Usage guide](docs/USAGE.md) · [Download ZIP](https://github.com/hyj090915/kinetic-brand-label/releases/latest) · [How it works](#how-it-works)

![A technology brand motion label, rendered with the included tools](docs/media/signal-tool.gif)

If this helps you make something worth sharing, **[give the repository a star](https://github.com/hyj090915/kinetic-brand-label)**. It helps other designers and developers find the project.

## One style of thinking. Different brand identities.

The skill carries forward a motion vocabulary: large type, quick placements, readable holds, controlled zooms, connected scenes, and an intentional loop. The words, typeface, palette, composition, and rhythm come from the new site's purpose.

A software tool might use a brief color-channel split. An architectural studio might use outlines and measured spacing. A bookstore might use serif type and page-like reveals. Neon and glitch are optional.

| Architecture studio | Coastal stay |
| --- | --- |
| ![Architectural typography preview](docs/media/architecture-studio.gif) | ![Coastal hospitality typography preview](docs/media/coastal-stay.gif) |
| Precision, open space, quiet contrast | Horizontal rhythm, marine tones, warm pauses |

These are executable examples with fictional brands. GIFs are reduced-resolution previews; the renderer exports MP4. Start from a site's own identity instead of just changing an example's name.

## Quick start

### 1. Install the skill

For Codex on macOS or Linux:

```sh
git clone https://github.com/hyj090915/kinetic-brand-label.git \
  "${CODEX_HOME:-$HOME/.codex}/skills/kinetic-brand-label"
```

Or download the [release ZIP](https://github.com/hyj090915/kinetic-brand-label/releases/latest), extract it, and place the whole `kinetic-brand-label` folder in your agent's skills directory. Keep `SKILL.md` directly inside that folder. Start a new session if the skill is not immediately discovered.

For another agent, follow its `SKILL.md` installation conventions. The instructions and rendering scripts are portable; automatic discovery and invocation syntax depend on the host. See the [installation guide](docs/USAGE.md#installation).

### 2. Describe your site

```text
$kinetic-brand-label
MORA is a neighborhood bookshop and reading room.
We sell independent books and host occasional reading groups.
Create a thoughtful, inviting typography motion label for the website.
```

You can start with a short description. The agent derives copy, a visual motif, type, palette, timing, and composition. Supply an existing site or brand assets when you want it to follow them. Explicit preferences always override the defaults.

### 3. Review the result

The workflow produces an editable direction and timeline, a playable film, a poster, review frames, and technical checks. If website integration is requested, it adapts the supplied component to the existing site.

The agent should inspect the actual result, fix observed defects, and say which checks it performed. A successful render is not a substitute for watching the motion.

## What is included

- **Art direction from a brief:** subject, audience, useful copy, typography, palette, and a domain-specific motion motif.
- **Detailed motion guidance:** speed contrast, reading intervals, proportional type, macro crops, reveals, echoes, optional glitches, and loop construction.
- **Executable plans:** a documented JSON format with three deliberately different examples.
- **Offline rendering:** Python, Pillow, fontTools, and FFmpeg. No paid API or video-generation account required.
- **Web integration:** a React/CSS starter with muted inline looping, pause control, reduced-motion handling, offscreen pause, poster fallback, and an optional working scroll cue.
- **Verification tools:** plan validation, missing-glyph detection, source-loop checks, actual media decoding, metadata checks, and regression tests.

## How it works

```text
Site description + existing brand assets
                 ↓
Brand-specific direction and copy
                 ↓
Storyboard + editable motion plan
                 ↓
Review frames → render film → inspect and refine
                 ↓
MP4 + poster + source + optional website integration
```

The main [SKILL.md](SKILL.md) is the agent entry point. Detailed references are loaded only when needed, keeping routine edits focused. Existing project renderers can be retained; the bundled renderer is a useful starting point, not a mandatory framework.

| Read this | For |
| --- | --- |
| [Usage guide](docs/USAGE.md) | Installation, prompts, rendering, integration, troubleshooting |
| [Direction](references/direction.md) | Turning a site description into a distinct visual idea |
| [Motion grammar](references/motion-grammar.md) | Timing, type, scale, transitions, effects, loops |
| [Plan format](references/plan-format.md) | The executable JSON contract |
| [Production](references/production.md) | Tool choice, fonts, languages, export and portability |
| [Web integration](references/web-integration.md) | Layout and interaction behavior |
| [Quality review](references/quality-review.md) | Reference comparison, repair order and evidence |
| [Validation record](references/validation-record.md) | Tests actually performed and their limits |

## Try the renderer without an agent

Requires **Python 3.9+** and **FFmpeg/ffprobe** on PATH. From the repository root:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt

.venv/bin/python scripts/render.py examples/signal-tool.json \
  --out /tmp/kinetic-demo --width 960

.venv/bin/python scripts/verify.py /tmp/kinetic-demo/film.mp4 \
  --plan examples/signal-tool.json --width 960
```

Windows commands, quick contact-sheet rendering, font selection, and output details are in the [guide](docs/USAGE.md#render-without-an-agent). Copy a plan into your own project before editing it.

The included Archivo font is an optional Latin example font. For Korean and other scripts, choose a licensed font with the required glyphs. Missing characters fail clearly instead of silently becoming empty boxes.

## Measured output

The three example plans were exported three times each at 960×360 on one Apple M4 machine. **All nine exports passed the bundled media checks.** The [validation report](references/validation-record.md#reproducible-renderer-measurements) includes per-example timing, file sizes, the exact method and [raw results](references/benchmark-results.json).

Run the measurement yourself:

```sh
python3 scripts/benchmark.py --width 960 --repeats 3 --output /tmp/kinetic-benchmark.json
```

These are renderer measurements for already-authored plans. They do not measure AI generation time or demonstrate an improvement over prompting alone.

## Scope and limits

This is a motion-design skill for an agent that can read files and run code. Uploading the ZIP to a chat-only interface does not automatically provide rendering tools.

The supplied renderer supports complete words, multiline type, outlines, echoes, uniform camera moves, reveals, wipes, dissolves, and short color-split/inversion accents. True glyph morphing, 3D, audio synchronization, and complex multilingual fallback require a suitable project renderer or an extension.

Technical checks help catch broken output. They do not guarantee artistic quality, originality, browser compatibility, accessibility, or photosensitive-flash compliance. The workflow explicitly separates machine checks, still-image review, and real-time playback review.

## Contributing

Useful contributions include better domain adaptations, documented language/font support, small renderer improvements, and concrete bug reports. Please include a minimal plan and the observed result. See [CONTRIBUTING.md](CONTRIBUTING.md).

Made something with it? Share a public example in an issue. If the skill saves you time, a **star** is a simple way to support it and help others discover it.

## License

Code and documentation are available under the [MIT License](LICENSE). The bundled Archivo font is separately licensed under [SIL OFL 1.1](assets/fonts/OFL.txt); see [third-party notices](THIRD_PARTY_NOTICES.md). Keep the appropriate notices when redistributing the package.
