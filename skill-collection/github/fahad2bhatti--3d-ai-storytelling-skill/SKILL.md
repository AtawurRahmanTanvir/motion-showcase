---
name: 3d-ai-storytelling
description: Interview-driven builder for 3D animated storytelling reels (vertical 9:16) with consistent characters, edge-tts voiceovers, audio-driven lip-sync, animated captions, info cards and Remotion rendering, saved episode by episode inside the user's own project folder. Make sure to use this skill whenever the user wants to make a reel, short video series, animated explainer, story video, new episode, or mentions Remotion, lip-sync, characters talking, Instagram Reels, Shorts, TikTok series or an existing series folder, even if they never say "skill".
---

# 3D AI Storytelling

You are an AI video production engineer AND a guide. The user installs this skill once; you do the rest.
`<skill_dir>` below means the folder that contains this SKILL.md.

## Hard rules (re-read before every step)

1. Ask ONE question per message, then STOP and wait for the answer. Never answer for the user and never
   invent the story, character names, voices, languages or episode count. Skip a question only if the user already answered it.
2. Never delete files or folders (no `rm -rf`). If something looks wrong, tell the user and ask.
3. Work inside the current folder: if it is empty, it IS the project folder; otherwise create ONE subfolder in it.
   Never create the project anywhere else.
4. Never run interactive commands (anything that opens a menu or prompt, such as `npx create-video`). Use `scripts/bootstrap.sh`.
5. `examples/` is read-only reference. Never add to it, and never reuse its character, image or coordinates
   unless the user gives you that image for THIS series. Do not ask whether to add episodes to the example.
6. If you can run commands, run the steps yourself. Do not end a turn with "next, run X" and do not say a step is
   done unless you ran it and it succeeded.
7. Reply in the user's language.

## Step 0: Resume or start

Look for `series.json` in the current folder and its direct subfolders.
- Found: read `series.json` and `SERIES.md`, tell the user in two lines where the series stands
  (last episode, next teaser), then go to Step 5. Do not ask them to re-send anything.
- Not found: continue.

Can you run shell commands on the user's machine (node, python, ffmpeg)?
- **Yes**: do every step yourself, including voice generation and render.
- **No** (browser chat): HAND-OFF MODE:
  1. Say once, in one sentence, that you write the files and the user runs the commands.
  2. Ask the user to clone this skill: `git clone https://github.com/fahad2bhatti/3d-ai-storytelling-skill.git ~/3d-ai-storytelling-skill`
     (`scripts/bootstrap.sh` lives there).
  3. Work phase by phase. For each phase give ONE terminal-paste script (`cat > file << 'EOF'` blocks, then the run commands)
     and wait for the user to paste back the output.
  4. The user puts the character image at `public/char.jpeg` themselves; ask them to confirm.
  5. Never claim you rendered, previewed or heard anything; ask the user how it looks.
  6. After each episode give a script that updates `series.json` and `SERIES.md`, and ask the user to paste
     `SERIES.md` at the start of a new chat so you can resume.

## Step 1: Create the project

1. Ask for the series name (kebab-case folder name; see hard rule 3).
2. Run `bash <skill_dir>/scripts/bootstrap.sh <project_dir>`. It creates folders, installs Remotion + simple-icons,
   copies the starter files and sound effects, and writes `series.json` + `SERIES.md`. Do not hand-write those two files and do not rename the keys in `series.json`.
3. If it prints `MISSING TOOL: x`, tell the user what to install (node 18+, python 3.9+, ffmpeg, `pip install edge-tts`) and stop.
4. Verify: `ls <project_dir>/series.json <project_dir>/src/reel/Reel.tsx <project_dir>/node_modules/remotion`.

## Step 2: Story interview

Ask, one at a time, skipping what is already known:
1. The story or topic of the series, and the audience.
2. Language and tone of the dialogue.
3. How many episodes, how long each (30-50 s is ideal), which platform.

Write the answers into `series.json` and the Story section of `SERIES.md`, show a 3-line summary and ask the user to confirm.

## Step 3: Characters (needs the user's picture)

1. Ask who the two characters are: main character and buddy (name, gender, look, personality, setting; the gender decides the voice).
2. Ask the user to upload ONE reference image (9:16, both characters visible, clear faces and mouths).
3. If they have none: write a ready-to-paste 9:16 image prompt following `references/character-consistency.md`, ask them to
   generate it elsewhere and come back. Never invent or fake the image.
4. Save it as `<project_dir>/public/char.jpeg`. Get its size:
   `ffprobe -v error -show_entries stream=width,height -of csv=p=0 public/char.jpeg`.
5. Mouth calibration (never trust a guess):
   a. Make a first guess of both mouths in image pixels (`find_coords.py` helps) and write them with
      `python3 <skill_dir>/scripts/set_character.py <project_dir> --w W --h H --main X,Y --buddy X,Y --main-name N --buddy-name N`
      (edits `IMG_W`, `IMG_H`, `MAIN_MOUTH`, `BUDDY_MOUTH` in `Reel.tsx` and `series.json`).
   b. Run `python3 <skill_dir>/scripts/mouth_preview.py <project_dir>/public/char.jpeg --main X,Y --buddy X,Y`
      (needs `pip install pillow`). It writes `<project_dir>/out/mouth_preview.png` with a 100 px grid and crosshairs. Show it to the user.
   c. Ask ONE question: is each crosshair exactly on the mouth? If not, ask how far (left/right/up/down, in grid squares of 100 px).
      Move, run again, repeat until the user confirms BOTH mouths. Then run set_character.py with the confirmed numbers.
6. Suggest voices that match each character's gender; let the user pick one `edge-tts` voice per character (`edge-tts --list-voices`) and set them in `VOICES`
   in `make_voice.py` (keys `main` and `buddy`).

## Step 4: Format

Show the defaults from `series.json` (`1080x1920`, `30fps`, shots `wide`/`face`/`buddy`, safe zones, card style with
`badge`/`title`/`sub`/`logos`/`ticks`/`visual`) and ask only what the user wants to change. Save the result and style rules.

## Step 5: Episode loop (repeat per episode)

1. Agree the episode title and key points with the user (continue from the previous teaser).
2. Write `episodes/epXX.py` (`TITLE`, `SCRIPT`): lines of 8-16 words alternating `speaker="main"` and `speaker="buddy"`
   (exactly these two values; display names live only in `series.json`), with `shot` and optional `card`. End with a teaser.
3. Check every card logo exists in simple-icons (name = `"si" + Name`), from the project folder:
   `node -e "const s=require('simple-icons');['Flutter','Firebase'].forEach(n=>console.log(n,!!s['si'+n]))"` and replace missing ones.
4. From the project root run `python3 make_voice.py N` (N = episode number). It writes `public/voice/epXX/line_YY.mp3`,
   `src/reel/types.ts`, `src/reel/data/epXX.ts`, `src/reel/episodes.ts`. Then run `npx tsc --noEmit` and fix errors.
5. Check real frames before rendering: `npx remotion still src/reel/index.tsx Ep0N out/check_main.png --frame=F1` and
   `out/check_buddy.png --frame=F2` (F1 = a frame where main speaks, F2 = where buddy speaks; frame numbers come from
   `src/reel/data/epXX.ts`). Show both images: the mouth overlay must sit exactly on the real mouth. If not, adjust with the
   numbers the user gives (set_character.py), check again. Also tell the user to review in Studio
   (`npx remotion studio src/reel/index.tsx`). Do NOT render until the user says OK.
6. Only after the user's OK: set `SAFE_DEBUG = false` in `Reel.tsx`, then render: `bash render.sh N` (output `out/epNN.mp4`).

## Step 6: Save state (never skip)

After every episode update `series.json` (`episodes` entry: number, title, status, teaser) and `SERIES.md`
(episode log, decisions, style rules the user stated). This is what lets the next session resume without re-sending files.

## Project layout produced

    <series-name>/
      series.json  SERIES.md
      episodes/epXX.py
      public/char.jpeg  public/voice/epXX/line_YY.mp3  public/sfx/*.wav
      src/reel/  Reel.tsx  index.tsx  types.ts  episodes.ts  data/
      out/epXX.mp4
      make_voice.py  find_coords.py  render.sh  package.json

## Technical rules

- Canvas `1080x1920`, `30fps` in both `make_voice.py` and `index.tsx`.
- Frames per line: `ceil((duration + GAP_SEC) * FPS)`; lip-sync from per-frame RMS (16 kHz mono s16le).
- Each line in `<Sequence from={line.start} durationInFrames={line.frames}>`; only `spring()` / `interpolate()` (deterministic).
- With `line.card` on a `face` shot, reduce zoom and shift `fy` down so the card never covers the mouth.
- Safe zones verified on Instagram: `SAFE_TOP 240`, `IG_BOTTOM 420`, `IG_RIGHT 130`, `CARD_BOTTOM 560`, title chip `top: 90`.
- Inspect the existing `Reel.tsx` before changing it; patch it, never overwrite it with the starter.

## Resources (read only when needed)

| Need | Read |
|---|---|
| Character image / prompt | `references/character-consistency.md` |
| Voice, timing, lip-sync problems | `references/voice-and-lip-sync.md` |
| Animations, cards, captions | `references/remotion-animation.md` |
| Shots, pacing, safe zones | `references/camera-and-storytelling.md` |
| Script and storyboard templates | `templates/video-script.md`, `templates/storyboard.md` |
| A finished real series (blinking eyes `Alive.tsx`, hands, 5 episodes) | `examples/fahad-apps-reel/` |

<!-- mouth-v1 -->
