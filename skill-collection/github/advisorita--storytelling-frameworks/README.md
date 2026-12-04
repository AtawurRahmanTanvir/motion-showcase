# storytelling-frameworks

A [Claude Code skill](https://docs.claude.com/en/docs/claude-code/skills) that packages six proven short-form video storytelling structures into ready-to-use, fill-in-the-blank templates.

Use it to turn a personal experience, founder story, or client result into a scripted narrative arc for Reels, TikTok, YouTube Shorts, or any personal-brand content.

## Frameworks included

| Framework | Best for |
|---|---|
| **Big Goal/Dream** | A goal you're still actively chasing (not yet achieved) |
| **Challenge** | Proving something is possible in a fixed timeframe ("can I do X in Y days") |
| **Breakthrough** | A specific "aha" moment or fix that solved a nagging problem |
| **About Me** | Introducing yourself/brand and the deeper mission behind it |
| **Hero's Journey** | A client's or customer's transformation (case studies, testimonials) |
| **Man in a Hole** | A life disruption (illness, loss, accident) that led to unexpected growth |

Each framework breaks down into numbered story beats (e.g., Intro → Conflict → Epiphany → Change → Purpose), and each beat includes a template sentence showing how creators phrase it on camera.

## Installation

Copy `SKILL.md` into your Claude Code skills directory:

```bash
mkdir -p ~/.claude/skills/storytelling-frameworks
curl -o ~/.claude/skills/storytelling-frameworks/SKILL.md \
  https://raw.githubusercontent.com/advisorita/storytelling-frameworks/main/SKILL.md
```

Or clone the whole repo into `~/.claude/skills/`:

```bash
git clone https://github.com/advisorita/storytelling-frameworks.git ~/.claude/skills/storytelling-frameworks
```

## Usage

Once installed, the skill auto-triggers when you ask Claude Code to write a video script, personal brand story, "about me" video, founder story, testimonial, or to structure a story for social content — e.g.:

> "Help me write a script about my journey starting this business"

> "Turn this client win into a testimonial video script"

> "I need a hook and structure for a video about how I recovered from burnout"

Claude will pick the matching framework, interview you for the real specifics (goal, turning point, numbers, lesson learned), and write the script beat-by-beat rather than leaving generic placeholders.

## Source

Frameworks extracted from a viral video breakdown by creator @personalbrandlaunch.
