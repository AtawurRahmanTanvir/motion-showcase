# Guide

## 1. What you need
- **Claude Code**: the desktop app or the CLI.
- **Windows** with Node.js (LTS), ffmpeg and Python 3. Claude can check these and help you install whatever is missing.
- Your video (A-roll) and, ideally, its **SRT** subtitle file.

## 2. Install the skill
1. Download this repo as a ZIP (**Code → Download ZIP**) and unzip it.
2. Rename the folder to `ai-trends-motion-graphics-skill`.
3. Put it in `C:\Users\<your name>\.claude\skills\`.

## 3. First run: set up Remotion
Open a new Claude Code session and say:

> Use the ai-trends-motion-graphics-skill and set up Remotion on my computer.

Claude creates a Remotion project (the default is `D:\MMO\Remotion`; tell it another folder if you like), installs the packages, copies the brand kit and the style kits, and installs Whisper for word timings.

## 4. Make your brand kit yours
Ask Claude: *"Change the brand kit to my colours: …"* and send a colour list or a reference image. Every style reads its colours and fonts from `src/brand/brand.ts`, so one change re-skins all styles.

## 5. Make a video
Send Claude your video and SRT, then name a style:

> Here is my video and SRT. Add motion graphics in the Higgsfield style. Save it to D:\Videos\My-Video.

Claude will:
1. look at the video frame by frame (contact sheets);
2. time everything to the voice;
3. show you a storyboard;
4. build and check the frames;
5. render the MP4.

If a scene needs a picture or clip that can't be drawn in code, Claude writes prompts for you to generate in an image or video AI tool.

Tips:
- If your source video is 4K, say so. Claude renders at 4K so the footage stays sharp.
- Ask for a **transparent overlay layer** if you finish the edit in CapCut.
- Give feedback in plain words ("text too thin", "move this to the left", "don't cover the footage"). Looks-related feedback goes into the brand kit, so every later video gets it too.

## 6. Teach it a new style
Send 1–3 reference videos and a name:

> This is the style "X". Analyse it and make a demo with my brand kit.

Claude studies the video, explains the style, builds a reusable kit and renders a 15 s demo. When you approve it, the style is saved into the skill.
