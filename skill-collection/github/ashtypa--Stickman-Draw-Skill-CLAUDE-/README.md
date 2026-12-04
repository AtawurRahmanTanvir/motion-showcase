# Draw-Stickman

A Claude skill that **researches a topic and turns it into a viral-style vertical short**: flat **2D stickman characters** acting inside a
stylised **3D world** (desks, deserts, TV studios), with one-word captions, camera cuts, sound effects, and a **tone-code system** for jokes.

```
/draw-stickman Make me a video about the history of the traffic cone
/draw-stickman Make me a video about why cats knock things off tables ::02::
```

| Office / red button | Wild-West quick draw | Game-show contest (tone codes + depth of field) |
|---|---|---|
| `draw-stickman/examples/output/office-red-button_540p.mp4` | `…/desert-quickdraw_540p.mp4` | `…/studio-contest_540p.mp4` |

## What it does
1. **Researches** your idea in depth (parallel web searches, reads the best sources, cross-checks numbers) → `research.md` with sources.
2. **Writes a tone-coded script** — each line can carry a code; neutral lines carry none.
3. **Builds the scene** from a library of 3D props + a 2D stickman character engine.
4. **Look-dev stills first**, then renders a 1080×1920 MP4 with captions and synthesized SFX.

## Tone codes
| Code | Tone | Look & sound |
|---|---|---|
| *(none)* | neutral | white caption |
| `::01::` | offensive jokes (edgy / dark / roast) | red caption · smirk · rimshot · shake |
| `::02::` | humor | yellow caption · happy face · pop |
| `::03::` | serious | WHITE CAPS · deadpan · thud |
| `::04::` | mild | light-blue caption · smile · tick |
| `::05::` | dramatic | ORANGE CAPS · squint · sting · big shake |
| `::06::` | wholesome | pink caption · happy · ding |

```
::03:: [judge] The judge has seen *every* style of art.
::02:: [afro] Watch this.
::01:: [angry] That's not art, that's a crime scene for crayons.
```
Codes are stripped from the captions. Add your own in `engine/lib/tones.js` and `tools/parse_script.py`.
`::01::` is edgy comedy aimed at ideas, situations and public conduct — not slurs, protected groups, private individuals, or invented claims about real people.

## Install
**Claude Code**
```bash
git clone https://github.com/YOUR-USERNAME/Draw-Stickman.git
cp -r Draw-Stickman/draw-stickman ~/.claude/skills/            # skill folder (SKILL.md + engine + tools + references + examples)
cp -r Draw-Stickman/commands/* ~/.claude/commands/             # optional: /Draw-Stickman alias
cd ~/.claude/skills/draw-stickman/engine && npm install
```
**Claude.ai / Cowork**: zip the `draw-stickman` folder and upload it under *Settings → Skills*. If you save only `SKILL.md`, set the
`REPO_URL` line in step 0 to your repo and the skill will clone the engine on first use.

Requirements: Node ≥ 18, `ffmpeg`, Python 3 + `numpy`, Chromium via Playwright (`npm i -g playwright && npx playwright install chromium`).
Skill names are lowercase, so the command is `/draw-stickman`.

## Use the engine without Claude
```bash
cd draw-stickman/engine && npm install
node render.mjs ../examples/office-red-button.js --stills 1.5,4,6.4 --out-dir shots     # look-dev frames
node render.mjs ../examples/office-red-button.js --scale 0.5 --out draft.mp4            # 540×960 draft
node render.mjs ../examples/office-red-button.js --out final.mp4                        # 1080×1920
```
Software rendering (no GPU) ≈ 0.5–1 s/frame at 1080×1920 (2 CPUs); pass `--gpu` when a GPU is available.

## Layout
```
draw-stickman/
  SKILL.md            workflow the model follows
  engine/             render.mjs + lib/ (stickman, props, camera, captions, tones, stage, ease)
  tools/              sfx.py (synth SFX) · parse_script.py (tone codes → beats) · timing.py (voice-over → word timings)
  references/         style-guide · api · tone-codes · research-playbook · story-formulas
  examples/           three working scenes + rendered drafts
commands/Draw-Stickman.md   optional slash-command alias
```

## Style fundamentals (from the reference videos)
2D cut-out characters in a real 3D set · big white head + dot/slit/arc eyes as the "acting" · one hero prop bigger than real life ·
culture signifiers (kanji scroll, saloon, TV studio) · symmetrical wide → push-in → hard-cut close-ups · shake + flash on impact ·
foreground blur · one-word captions at ~70% height · SFX with silence before the punchline · vertical 9:16, ≤ 60 s.
Full breakdown: `draw-stickman/references/style-guide.md`.

## License
MIT
