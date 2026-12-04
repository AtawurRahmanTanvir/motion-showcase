---
name: ai-trends-motion-graphics-skill
description: Build premium motion graphics in Remotion for the user's faceless AI-tutorial YouTube videos (AI avatar talking heads + screen recordings), in a named motion style from the user's style library ("AI trends", "Matt Loui", "Zinny Studio", "Pinterest", "Higgsfield", more to come) dressed in the user's channel brand kit (black/grey/white/red + warm copper, Inter). Takes the A-roll video plus an SRT (or transcribes with Whisper), storyboards, builds, checks frames and renders the final mp4 from D:\MMO\Remotion. Also used to learn a new style from reference videos, demo it in the brand kit and save it to the library. Use whenever the user sends a video (with or without SRT/script) and wants motion graphics, overlays, kinetic text, "làm motion graphic", edits "giống vậy" / "theo style X", sends reference videos of a style to learn, or names this skill or a style.
---

# AI trends motion graphics (style library)

Turn a talking-head / screen-recording video into a finished video with motion graphics, built as React code in Remotion and rendered locally. Claude writes all the animation, so the only cost is the Claude subscription. When a scene truly needs a generated image or clip, the user makes it from prompts you write.

The user writes in Vietnamese and is not a programmer: report progress in Vietnamese, plainly, and do the technical work yourself.

## Two layers: brand kit × motion style

- **Brand kit** = how things look (colours, fonts, readability rules). One per channel, used in every video: `references/brand-kit.md`, code in `assets/brand/brand.ts`.
- **Motion style** = how things move and are laid out, learned from someone's videos. The user picks one by name per video ("làm theo style Matt Loui"). Each style has a reference doc, a kit of components and approved example scenes.

| Style | Character | Doc | Code |
|---|---|---|---|
| `ai-trends` | punchy: dark glass cards, red glossy pills/stamps with bursts, red-flash cuts, bottom rows of plates | `references/styles/ai-trends/style-guide.md`, `scene-recipes.md` | `assets/styles/ai-trends/lib/`, `scene-examples/` (full LexroAI video) |
| `matt-loui` | calm keynote UI: focus pulls, depth of field, one glowing subject, slow camera, warm copper glass | `references/styles/matt-loui.md` | `assets/styles/matt-loui/kit.tsx`, `scenes/`, `reference/` |
| `zinny-studio` | warm editorial glass: copper stage with light streaks, glossy glass frames with moving reflections, bold Inter + one serif-italic word, chapter cards with giant ghost words | `references/styles/zinny-studio.md` | `assets/styles/zinny-studio/kit.tsx`, `scenes/`, `reference/` |
| `pinterest` | product-UI showcase: neon-rimmed cards (copper/red/white), shuffling card decks, self-drawing charts, glowing prompt bar, 3D-tilted panels, focus boxes | `references/styles/pinterest.md` | `assets/styles/pinterest/kit.tsx`, `scenes/`, `reference/` |
| `higgsfield` | calm premium keynote: dark spotlight stage, frosted-glass node cards joined by self-drawing elbow wires + tiny satellite tags, heavy wide caps resolving from blur, glass pill chains with one copper pill, italic copper lockups over the desk, caps text turned into the room in 3D, kinetic caps → numbered tiles, cover-flow | `references/styles/higgsfield.md` | `assets/styles/higgsfield/kit.tsx`, `HiggsfieldDemo.tsx`, `reference/` |

If the user doesn't name a style, ask which one (one short question) - don't guess. Never mix two styles' devices in one video unless asked.

**One brand kit for every style** (the user's explicit rule): every style's colours and fonts are imported from `src/brand/brand.ts` (and icons from `src/brand/icons.tsx`) - a style may choose which brand colours play which role (ai-trends uses brand red as its punch accent; pinterest cycles copper/red/white rims), but never introduces colours or fonts of its own. When learning a new style, translate the reference's palette (neon blue, purple, green…) into brand colours.

## Long tutorials (approved approach from V43, 7:50)

`assets/patterns/v43-example/` is the full reference build. What the user wants in a long tutorial:
- **Hook (first ~60 s) polished**: stat cards, checklists, warning card, emphasis plates - mixing styles is fine here.
- **Tutorial body: Matt Loui style by default**, occasionally other styles for variety. Screen recordings live inside the copper-rimmed frame (`FramedSource`), a short title sits above (`MLTitle`, step number badge + accent word in copper), and the camera keyframes zoom into the part being talked about (crop rects in `FRAME_SEGS`, 0.6 s eased transitions). Lists = `TitleRow` pills lighting up on their words. Sections = `ChapterList` (all parts listed, current one lifts, done ones ticked) - **don't copy a reference's signature pieces verbatim** (the Zinny chapter card with ghost word was rejected as a copy).
- Keep graphics sparse in the body: only at emphasis points; no over-the-top keyframes.
- Audio-only/black gaps get full-frame cards (pipeline, tool slots with floating logos, setup bar…).
- Also deliver a **transparent overlay layer** for CapCut: composition with `overlayOnly` (no source video, no frame/stage), rendered ProRes 4444 then transcoded `ffmpeg -c:v qtrle -pix_fmt argb` (≈3x smaller; ProRes alone was ~170 MB per 10 s). Tell the user the framed/zoomed footage moves only exist in the MP4.

## What else is bundled

- `scripts/contact_sheet.sh` - timestamped contact sheets + scene-cut list (Bash tool): `bash contact_sheet.sh <video> <out_dir> [fps] [tile]`.
- `scripts/transcribe.mjs` - word-level timestamps with whisper.cpp.
- `scripts/render.ps1` - render with automatic retry (PowerShell): `powershell -ExecutionPolicy Bypass -File render.ps1 -Composition <Id> -Out out/<name>.mp4 [-Extra "--crf=16 --frames=0-89"]`.

## Environment (this machine)

Defaults below are the author's Windows setup. On another computer, check each item first (Node, ffmpeg, Python, the Remotion folder); if `D:\MMO\Remotion` doesn't exist, ask the user where to create the Remotion project, set it up with the steps below, and use that folder everywhere this skill says `D:\MMO\Remotion`.


- Remotion project: `D:\MMO\Remotion` (Remotion 4.x, TypeScript). Already contains `src/brand/` (brand.ts, icons.tsx), `src/lexro/` (ai-trends), `src/styles/mattloui/`, `src/styles/zinny/`, `src/styles/pinterest/` and `src/styles/higgsfield/`. Whisper medium.en is in `D:\MMO\Remotion\whisper.cpp`.
- Node 24 at `C:\Program Files\nodejs`; prefix PowerShell commands with `$env:Path = "C:\Program Files\nodejs;" + $env:Path;`.
- ffmpeg/ffprobe on PATH; Python 3 available (no PyYAML).
- If the project is missing: `npx create-video@latest --yes --blank --tailwind Remotion` in `D:\MMO`, then `npm i @remotion/google-fonts@<ver> @remotion/transitions@<ver> @remotion/install-whisper-cpp@<ver>` with `<ver>` = the installed `remotion` version; copy `assets/brand/` (brand.ts, icons.tsx) to `src/brand/` and the style's kit into `src/styles/<style>/`.

## Workflow for a video

1. **Inputs.** Ask only for what's missing: A-roll, SRT (best) or script, which style, logos/screenshots of products shown. Copy the A-roll into `public/` with a short ascii name.
2. **Look.** Contact sheet the A-roll at 1 fps; Read it. Note face position, the bottom-right channel watermark, avatar changes, screen-recording ranges (scene-cut list).
3. **Timing.** SRT segments are the truth; Whisper (`node scripts/transcribe.mjs public/<f>.mp4 src/<slug>/words.json`) gives word marks inside them - if they disagree, re-anchor to the SRT. The voice wins over any script text; tell the user exactly which lines differed.
4. **Storyboard** (show the user): time range → what is said → scene type from the chosen style → on-screen text. Mix full-frame graphics with presenter shots; keep the presenter visible on hooks and personality beats. Flag scenes needing user-made assets, with prompts (see below).
5. **Build** in `src/<slug>/`: scenes import the style kit and `brand`; a `timing.ts` keeps absolute seconds and converts them with a `scene(start, end, marks)` helper (copy from an example) so every mark is a frame offset inside its Sequence. A-roll `<OffthreadVideo>` underneath the whole runtime carries the voice. Register the composition in `src/Root.tsx` (1920×1080, 30 fps, `durationInFrames = round(duration*30)`).
6. **Check** before rendering: `npx tsc --noEmit`, stills at each scene's key frame (`npx remotion still <Id> out/p_<f>.jpg --frame=<f> --scale=0.5`), tile with ffmpeg, Read. Look for: text too small/thin or overflowing, weak card edges, too-dark frames, elements colliding, anything over the face or watermark, rows that shift as items appear, numbers the voice never said.
7. **Render** with `scripts/render.ps1` (OffthreadVideo sometimes fails once or twice, more often when several video layers play at once; the script retries). If the source ends with a transition, hold the last clean frame of any embedded presenter with `<Freeze>`. ffprobe the duration, pull frames from the mp4 with `select='eq(n\,F)'`, and compare odd frames with the source before blaming the code.
8. **Report** in Vietnamese: output path, scene table with times, script-vs-audio differences, anything unverified. Send the mp4 with SendUserFile.

## Adding a new style to the library

The user sends reference videos + a style name. This is how `matt-loui` was added:

1. Contact sheet each reference at 1 fps (5×5 tiles, 384px) to see everything, then dense strips (6 fps for 2 s) at a few moments to see how things enter/exit, and 5-10 full-size key frames for type/spacing/colour.
2. Write the analysis for the user in Vietnamese: character, background, cards, type, motion devices, camera, overlays on the presenter, pacing - as a table. Learn the method, don't copy their branding, logos or exact layouts.
3. Build a reusable kit `src/styles/<style>/kit.tsx` that reads `brand.ts`, and a 10-15 s demo on a segment of an existing A-roll (with its voice) using 2-3 scene types. Apply the brand readability rules from the start.
4. Render, check frames, send the demo; iterate on the user's feedback.
5. When approved: copy kit/scenes/demo into `assets/styles/<style>/`, save 2-3 reference frame sheets + the approved demo frames in `assets/styles/<style>/reference/`, write `references/styles/<style>.md` (character, vocabulary table, layout patterns, pacing), add a row to the table above, and repackage the skill. If the feedback was about looks (colour, size, contrast), put it in the brand kit, not the style.

## Assets from the user

When a scene needs a picture or clip that can't be drawn in code, write numbered prompts the user runs in GPT Image / Google Omni / similar: tool, aspect ratio + resolution, duration (3-5 s for video), background (plain or green for keying), style matched to the video and brand colours, exact save path (`D:\MMO\Remotion\public\assets\s04_city.png`). Keep text out of generated images - add it in Remotion. Real UIs and logos come from real screenshots / the user's files. Crop logos supplied on white backgrounds tightly and clip with a CSS radius.

## Keep the source quality (V44 lesson)

Never downscale the user's A-roll. When the source is 4K, keep the 1920x1080 composition but render with `--scale=2 --jpeg-quality=100 --crf=14 --pixel-format=yuv420p` and point `OffthreadVideo`/`FramedSource` at the original file, so the output is 3840x2160 and presenter footage stays as sharp as the original (a 4K→1080p working copy plus default JPEG quality made the host look soft and the motion feel less smooth). Verify frame cadence by matching output frames to source frames (PSNR against n-1/n/n+1); AI-presenter clips often carry 24 fps content in 30 fps (one repeated frame every 5) - that cadence is the source's, keep it. 4K renders take ~1 h per 7 min of video.

## Output formats

Default: one mp4 at `D:\MMO\Remotion\out\<Name>-MG.mp4` (CRF 16). For finishing in CapCut, render each scene alone as a transparent clip (`--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le`) named by start time.
