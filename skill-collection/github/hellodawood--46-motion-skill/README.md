# 46 Motion Skill

A [Claude Code](https://claude.com/claude-code) skill that makes motion video the way a careful studio would: launch films, product promos, frame-for-frame remakes of a reference, 3D fly-overs of a landing page, screenshots brought to life, and the sound for all of them. Everything is rendered in code, so every frame can be checked, re-rendered alone and changed by one number.

It is not a template pack and it has no house style. It is a method, the numbers behind it, the code to render with, and the checks that catch what a still frame hides. Every curve, duration and loudness target was measured from real films or learned from a real rejection, and each one says which.

Sister of 46-design-skill (same author, on the same GitHub account), which does the same for UI.

## Who it is for

- **Founders and marketers** with a product and no video budget. You bring the real product, a logo and two films you like; Claude does the code; you decide.
- **Designers** who know what good motion looks like and want it measured and repeatable instead of guessed.
- **Anyone whose AI-made video looks cheap** (floaty, choppy, everything fading in, a purple gradient behind a centred card) and wants to know exactly why and what to change.

No motion training needed. The playbooks say what to do in what order, the commands to run, and what you should see after each one.

## What you can make with it

| You have | You get | Playbook |
|---|---|---|
| A product and an idea | A 12 to 30 s launch film on one idea, real screens, cuts on the beat | `playbooks/launch-film.md` |
| A video you love | A frame-locked remake with all-new content, plus a side-by-side and a stacked sync check | `playbooks/remake.md` |
| A landing page | A 14.5 s 3D fly-over: the camera glides down the real page, rises, dives and lands the hero under a title | `playbooks/landing-flyover.md` |
| One product screenshot | A 3 to 8 s clip: a count-up, a 3D glide, an exploded view or a build-in, the real screen at rest | `playbooks/screenshot-to-motion.md` |
| A finished picture | Music-led sound: the drop on the biggest moment, a few designed effects, -14 LUFS, checked by numbers | `playbooks/sound-design.md` |
| One hour | The fastest path that still keeps real material, stills first, the scans and an honest report | `playbooks/fast-delivery.md` |

The repo ships no example videos, no brand assets, no fonts and no audio files. The demos inside the engines use an invented product ("Northwind") and invented people.

## Install (one command)

```bash
git clone <this repo's URL> ~/.claude/skills/46-motion-skill
```

Copy the URL from the green Code button at the top of this repo's page.

Then, once per machine, the render tools (about 10 minutes; details and Windows/Linux notes in [`setup.md`](setup.md)):

```bash
export SKILL=~/.claude/skills/46-motion-skill
cd $SKILL && npm i && npx playwright install chromium        # Node 20+: the browser that renders frames
python3 -m pip install -r $SKILL/requirements.txt            # numpy and Pillow, nothing else
brew install ffmpeg                                          # or any ffmpeg; stripped builds work too
mkdir -p ~/.claude/agents && cp $SKILL/agents/*.md ~/.claude/agents/   # the critic agents (recommended)
```

Start a new Claude Code session. The skill loads when you ask for any motion work, or ask for it by name.

## Your first 10 minutes

1. **Render the demo** (proves the setup works). Commands that start Chromium must run outside Claude Code's sandbox; approve that when asked.
   ```bash
   mkdir -p ~/films/first && cd ~/films/first
   cp $SKILL/engines/html/index.html . && mkdir shots && cp $SKILL/engines/html/shots/demo.js shots/
   node $SKILL/engines/html/render.mjs frames 0,30,60,110        # 4 stills in out/stills/
   MB=1 node $SKILL/engines/html/render.mjs full                 # 120 frames with real motion blur
   python3 $SKILL/engines/html/encode.py demo                    # demo.mp4, frame count checked
   python3 $SKILL/tools/motion_scan.py demo.mp4 --fps 30 --cuts 60
   ```
   You should see four stills, then `demo.mp4` (4 s), then `motion_scan` printing PASS.
2. **Open `demo.mp4`** and look at what the grammar does: the card arrives 39 % of the way in on its first frame and lands soft, the headline builds word by word, one word rolls in place, the camera never stops, the shot leaves accelerating and the next one arrives already moving.
3. **Ask Claude for your film.** For example: "Use the 46 motion skill. Make a 20 s launch film for my app. Here are three screenshots and my logo." Claude asks for what is missing, writes the one idea, and shows you three stills before anything moves.

Or paste a ready prompt from `prompts/`:

| Prompt | For |
|---|---|
| [`prompts/launch-film-no-reference.md`](prompts/launch-film-no-reference.md) | A launch film from scratch |
| [`prompts/remake.md`](prompts/remake.md) | A frame-locked remake (short and full versions) |
| [`prompts/flyover-v3.md`](prompts/flyover-v3.md) | A landing-page fly-over |
| [`prompts/screenshot-to-motion.md`](prompts/screenshot-to-motion.md) | A screenshot brought to life |
| [`prompts/sound-design.md`](prompts/sound-design.md) | Sound for a finished picture |

## What is inside

```
SKILL.md        the entry point Claude reads: what to open for each job, the hard gates, the banned list
setup.md        install, environment variables, the sandbox, stripped ffmpeg, what was tested
playbooks/      step by step for each job, with commands and what you should see
notes/          craft (every motion rule with its number), design basics, directing Claude Code,
                critics, corrections (every failure and its rule), issues log, glossary
prompts/        paste-ready prompts in six blocks: inputs, direction, structure, build, gotchas, start
agents/         installable critic agents: motion, creative, evidence
engines/        html (seek(F) films), flyover (WebGL2 landing-page fly-over), screenshot (ui2d, glide, explode)
tools/          the gates (motion, flash, dead-hold, cut, loudness scans), the remake kit, the sound kit
lib/            shared helpers that find Playwright and ffmpeg on any machine
```

## What it will not do

- Invent your product's UI, numbers or customers. It asks for the real thing.
- Ship anyone else's footage, music, fonts or logos. A reference is for measuring.
- Claim a film is smooth because the numbers pass. Claude cannot watch motion or hear sound; every report says what nobody has checked yet, and you watch the short clips.
- Spend money without asking. Paid audio generation stays a dry run until you say yes.

## Credits and licence

MIT, see [`LICENSE`](LICENSE). Sources, third-party licences and what is deliberately not included: [`CREDITS.md`](CREDITS.md). The one adapted third-party file and its notice: [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
