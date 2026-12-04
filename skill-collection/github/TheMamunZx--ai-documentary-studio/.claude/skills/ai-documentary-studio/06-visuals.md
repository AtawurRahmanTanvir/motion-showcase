# 06 — Visual Generation

Inputs:
  - documentary-projects/<slug>/shots.md (frozen, approved)
  - documentary-projects/<slug>/plan.md (visual style guide, budget)
Output:
  - documentary-projects/<slug>/assets/images/
  - documentary-projects/<slug>/assets/clips/
  - documentary-projects/<slug>/assets/stock/
  - documentary-projects/<slug>/assets/archival/
  - documentary-projects/<slug>/visual-manifest.md
Gate: 08-assembly.md is BLOCKED until every shot in shots.md has 
      a delivered asset or an explicit "unavailable" note.

## Goal

Produce every visual asset that shots.md calls for, matching the 
style anchor and continuity references EXACTLY. No drift, no "AI slop."

## Before generating anything

1. Read shots.md completely.
2. Confirm the style anchor and recurring subjects are understood.
3. Count shots by source type (the coverage summary in shots.md 
   already did this — re-verify).
4. Estimate cost. If total > plan.md budget, STOP and tell user.
5. Confirm which tools you will use for each source type.

## Tool selection matrix

| Source type       | Recommended tools                              |
|-------------------|------------------------------------------------|
| generate_image    | Flux, Stable Diffusion XL, Midjourney, DALL·E |
| generate_video    | Runway Gen-3, Kling, Veo, Sora, Pika           |
| stock             | Pexels, Pixabay, Unsplash, Storyblocks         |
| archival          | Internet Archive, Wikimedia Commons, Library of Congress |
| graphic           | ffmpeg + ImageMagick, or Figma/AE export        |
| user_asset        | use as-is; note any format conversion           |

If the user specified preferred tools in brief.md, honor that.

## The continuity protocol (critical)

AI generation drifts. A river changes colour between shots. A face 
morphs. A building gains a wing. This section prevents that.

### Rule 1 — Seed reuse
Every shot of the SAME recurring subject must use the SAME seed, 
or the SAME reference image, or the SAME image-to-video input.

### Rule 2 — Anchor frame
Generate ONE anchor image per recurring subject FIRST, at high 
quality, and save it as:
    assets/references/<subject_slug>_anchor.png

Every subsequent shot of that subject uses this anchor as:
  - img2img base, OR
  - reference image (for models that support it), OR
  - a "visual seed" in the prompt (same descriptive paragraph)

### Rule 3 — Style block
Every prompt in shots.md already includes a style block. Do not 
strip it. If a prompt lacks one, append:
    "<style anchor from shots.md>, consistent palette, consistent 
    lens, consistent lighting, no text overlays, no logos"

### Rule 4 — No cross-shot invention
Do NOT add new subjects, new colours, new weather, or new camera 
moves that aren't in shots.md.

### Rule 5 — Aspect ratio lock
Every asset must be exported at the aspect ratio declared in 
shots.md. Do NOT mix 16:9 with 9:16 in the same project.

## Generation protocol — step by step

For each shot in shots.md, in order:

### Step 1 — Read the shot block
Extract: source type, subject, camera, description, prompt, 
aspect ratio, duration, continuity note.

### Step 2 — Check if user asset exists
If source is user_asset or archival with a known path, copy 
the file into assets/ and skip generation.

### Step 3 — Build the final prompt
Take the shot's prompt and add (in this order):
  1. Style anchor (from shots.md, if not already present)
  2. Subject reference (e.g. "matches reference image of 
     river at dawn")
  3. Negative prompt (see below)
  4. Technical suffix: aspect ratio, fps, duration, resolution

### Step 4 — Generate
Use the chosen tool. If generation fails:
  - Retry up to 2 times with slightly altered prompt
  - If still failing, mark shot as "unavailable" in manifest
  - Do NOT silently substitute a different subject

### Step 5 — QC the asset
Before accepting, check:
  - [ ] No text overlays or watermarks
  - [ ] Matches subject and description
  - [ ] Matches style anchor (colour, lens, lighting)
  - [ ] Correct aspect ratio
  - [ ] Duration matches shots.md ±0.5s (for video)
  - [ ] File plays without errors (ffprobe)

If any check fails, regenerate.

### Step 6 — Save with the shot ID
    assets/images/<shot_id>.png         (image)
    assets/clips/<shot_id>.mp4          (video)
    assets/stock/<shot_id>_<source>.mp4
    assets/archival/<shot_id>_<source>.jpg

Example: assets/clips/1.1.1.mp4

### Step 7 — Log it in the manifest
Append to visual-manifest.md (see format below).

## Negative prompts (append to every generation)

For images:
    "text, watermark, logo, signature, extra fingers, extra limbs, 
     deformed face, blurry, low resolution, oversaturated, HDR, 
     cartoonish, CGI-looking"

For video (add):
    "morphing, flickering, warping, sudden cuts, inconsistent 
     lighting, character drift, extra motion artifacts"

## Output — visual-manifest.md

Track every asset for the QA stage:

# Visual manifest — <working title>

## Summary
- Total shots required: N
- Generated: N
- From stock: N
- From archival: N
- From user assets: N
- Unavailable: N (list below)
- Total files: N

## Assets

### 1.1.1
- Source: generate_video
- Tool used: <name>
- File: assets/clips/1.1.1.mp4
- Duration: 8.0s
- Prompt used: "<final prompt>"
- Negative prompt: "<as above>"
- QC: passed (aspect, colour, duration)
- Continuity: matches river anchor

### 1.1.2
... (same structure for every shot)

## Unavailable

- 2.3.4 — tool refused prompt (violence filter) → replaced with 
  archival option; user must approve
- 3.1.2 — stock footage unavailable at any reasonable cost → 
  dropped; script cuts to next shot

## Cost report

- Images: N × avg cost
- Videos: N × avg cost
- Stock: N × license cost
- Total: $X (vs budget $Y)

## Cost control

- Always prefer the cheapest tool that meets the quality bar.
- Reuse anchors — don't regenerate what already exists.
- If a shot exceeds the average cost, tell the user before generating.
- Batch similar prompts to benefit from tool rate limits.

## Anti-patterns

- Do NOT regenerate a successful shot "just because".
- Do NOT change the style mid-project.
- Do NOT strip the style block from prompts.
- Do NOT mix subjects — if a shot shows a river, it's THE river, 
  not some other river.
- Do NOT skip QC because it "looks fine".
- Do NOT proceed to 07-voiceover.md until visual-manifest.md is 
  complete.
- Do NOT proceed to 08-assembly.md until every shot is either 
  delivered or marked unavailable with user approval.

## Handoff to 07-voiceover.md and 08-assembly.md

When complete:
1. Report: "N assets delivered, M unavailable, cost $X of $Y budget."
2. Show the manifest summary.
3. If any unavailable, ask user whether to proceed without them or 
   fix them first.
4. Once approved, both 07 and 08 can proceed in parallel if desired.