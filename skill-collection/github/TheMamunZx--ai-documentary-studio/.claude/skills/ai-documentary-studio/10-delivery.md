# 10 — Delivery

Inputs:
  - documentary-projects/<slug>/assets/assembly/draft.mp4 (QA-passed)
  - documentary-projects/<slug>/qa-report.md (VERDICT: PASS)
  - documentary-projects/<slug>/plan.md (deliverable list)
  - documentary-projects/<slug>/brief.md (branding, purpose)
  - documentary-projects/<slug>/script.md (title, description source)
Output:
  - documentary-projects/<slug>/final.mp4
  - documentary-projects/<slug>/thumbnail.png (or .jpg)
  - documentary-projects/<slug>/metadata.md
  - documentary-projects/<slug>/chapters.txt (long-form)
  - documentary-projects/<slug>/transcript.srt (if requested)
  - documentary-projects/<slug>/delivery-manifest.md
Gate: Delivery is the LAST stage. If a problem is found here, 
      the correct action is to return to the stage that owns the 
      fix — not to patch the video here.

## Before you deliver anything

Verify all of these are true:

1. qa-report.md exists and its VERDICT is PASS with 0 fails in 
   sections A–F and H.
2. The user has explicitly signed off on the draft.
3. The deliverable list in plan.md is complete on disk.
4. Every file is named per the project's naming convention.

If any is false, STOP and report which one.

## Deliverables checklist (what "done" means)

For every project, deliver AT MINIMUM:

- [ ] final.mp4 — the video itself
- [ ] thumbnail.png or .jpg — 1280×720 (landscape) or 
      1080×1920 (vertical)
- [ ] metadata.md — title, description, tags, credits
- [ ] delivery-manifest.md — full list of what's delivered

OPTIONAL (only if plan.md or brief.md requested them):

- [ ] chapters.txt — for long-form (> 10 min)
- [ ] transcript.srt — accurate subtitles
- [ ] transcript.txt — plain-text transcript
- [ ] additional_aspects/ — 9:16 or 1:1 variant cuts
- [ ] audio_only.mp3 — for podcast distribution
- [ ] social_pack/ — 3–5 short clips for social promotion

## Final render protocol

### Step 1 — Produce final.mp4 from the QA-passed draft

The QA-passed draft IS the video. Do NOT re-edit it. But you may 
re-encode to a distribution-ready format:

For YouTube long-form:

    ffmpeg -i draft.mp4 \\
           -c:v libx264 -preset slow -crf 17 \\
           -profile:v high -level 4.2 -pix_fmt yuv420p \\
           -c:a aac -b:a 320k -ar 48000 \\
           -movflags +faststart \\
           final.mp4

For Shorts / Reels (vertical):

    ffmpeg -i draft.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" \\
           -c:v libx264 -preset slow -crf 17 \\
           -c:a aac -b:a 320k \\
           -movflags +faststart \\
           final.mp4

Rules:
- CRF 17 for final (not 18 — this is the delivery master)
- +faststart so the file streams
- Do NOT add new content here — if it wasn't in the draft, it's 
  not in final.mp4
- Verify duration matches draft.mp4 ±0.1s
- Verify audio is present and not clipped

### Step 2 — Build the thumbnail

If the user provided a thumbnail, use it. Otherwise:

Option A — Extract from final.mp4:

    ffmpeg -ss 00:00:02 -i final.mp4 -frames:v 1 -q:v 2 thumbnail.jpg

Pick a frame that:
  - Shows the main subject, not a transition
  - Has the title text readable at thumbnail size
  - Works without captions (people scroll fast)

Option B — Compose in ffmpeg with text overlay:

    ffmpeg -i base_image.png \\
      -vf "drawtext=text='<title>':fontcolor=white:fontsize=72:\\
           box=1:boxcolor=black@0.5:boxborderw=20:\\
           x=(w-text_w)/2:y=h-th-80" \\
      thumbnail.jpg

Thumbnail rules:
- 1280×720 for landscape, 1080×1920 for vertical
- Title readable at 320×180 (mobile preview)
- Do NOT use clickbait shock words that misrepresent the content
- Do NOT add fake elements the video doesn't contain

### Step 3 — Write metadata.md

# Metadata — <working title>

## Title (≤ 70 characters)
<one clear line — not clickbait, not vague>

## Description (≤ 5,000 characters)
<2–3 sentence hook>

<one paragraph summary>

<credits: research sources, music attribution, AI tools used>

<timestamps if long-form>

<links if the user asked>

## Tags (5–15)
<comma-separated, mix broad + specific>

## Category
<one: Education / Documentary / History / Science / etc>

## Language
<from brief.md>

## Credits
- Research: <agent + user + sources>
- Narration: <voice source from 07-voiceover.md>
- Music: <tracks + licenses>
- Visuals: <AI tools + stock/archival sources>
- Editing: <agent>

## AI disclosure (if required by platform or user)
<one clear sentence naming which parts were AI-generated>

Metadata rules:
- Title: clear > clever. The viewer must know what the video is.
- Description: first 150 characters matter most — front-load them.
- No ALL CAPS, no excessive emoji, no misleading claims.
- If the video contains AI-generated visuals, say so in the 
  description — do not hide it.

### Step 4 — Build chapters (long-form only)

For videos > 10 minutes, write chapters.txt:

0:00 Cold open
0:45 The river before
2:15 The first dam
5:40 What the fisherfolk saw
9:12 A city grows
12:30 The question nobody asks
15:00 Closing

Rules:
- First chapter MUST be 0:00
- Each chapter at least 10 seconds long
- Chapter titles are scene descriptions, not marketing
- Match timestamps exactly to final.mp4 — verify with ffprobe

### Step 5 — Build SRT transcript (if requested)

If the user wants subtitles, produce transcript.srt:

1
00:00:00,000 --> 00:00:03,500
The Buriganga at dawn...

2
00:00:03,500 --> 00:00:07,200
A single boat drifts...

Rules:
- Max 42 characters per line, max 2 lines per caption
- Sync to voice — use timestamps from voice-manifest.md 
  segments and interpolate within each segment
- Re-read after generation: no missing words, no off-by-one 
  timestamps

### Step 6 — Write delivery-manifest.md

# Delivery manifest — <working title>

- Delivered at: <ISO timestamp>
- Project slug: <slug>

## Files delivered

| File | Size | Duration | Notes |
|------|------|----------|-------|
| final.mp4 | 245 MB | 8:02 | master |
| thumbnail.jpg | 320 KB | — | 1280×720 |
| metadata.md | 4 KB | — | includes AI disclosure |
| chapters.txt | 1 KB | — | 8 chapters |
| transcript.srt | 45 KB | — | 187 captions |

## QA sign-off

- qa-report.md VERDICT: PASS
- User approval: YES (at <timestamp>)

## What this video is

- Length: 8:02
- Format: 16:9 long-form
- Language: <from brief.md>
- Topic: <one line>

## Known limitations

- <any unavailable shot, e.g. "1980s archival footage was not 
  available; replaced with AI reconstruction, marked in description">
- <any audio quirks>
- <anything else the user should know>

## How to re-deliver

If the video needs changes:
- Minor (title, thumbnail, metadata) → edit those files only, 
  no re-render needed
- Medium (cut one scene) → return to 08-assembly.md, re-render, 
  re-run QA
- Major (script change) → return to 04-script.md

## Anti-patterns

- Do NOT re-encode the draft "to make it better" — the QA was on 
  the draft. If final.mp4 differs, QA must be re-run.
- Do NOT add music, effects, or text that weren't in the draft.
- Do NOT publish the video yourself. Delivery means producing the 
  files; the user decides where and when to publish.
- Do NOT delete intermediate files (assets/, timeline.json, 
  qa-report.md) — keep them for revisions.
- Do NOT skip the delivery-manifest.md — it's the audit trail.
- Do NOT write misleading titles or thumbnails to "boost clicks" 
  — that breaks the fact-check contract from 03.

## Publishing checklist (for the user, not the agent)

Give the user this checklist in the report, so they can publish 
confidently:

- [ ] Watched final.mp4 end-to-end
- [ ] Thumbnail readable at 320×180
- [ ] Title ≤ 70 chars, matches the video
- [ ] Description front-loaded
- [ ] Chapters correct (if long-form)
- [ ] Subtitles correct (if delivered)
- [ ] AI disclosure present (if AI was used and platform requires it)
- [ ] Music licenses documented
- [ ] Archive project folder (assets/, all .md, delivery-manifest.md)

## Handoff — the skill is complete

When delivery-manifest.md exists and all required files are present:

1. Report: "Delivered: <files>. Duration: <X>. Ready to publish."
2. Show the delivery manifest and the publishing checklist.
3. Ask: "Anything to change before you publish?"

If the user says "redo" for any reason:
- Identify which stage owns the fix
- Return to that stage
- Re-run all downstream stages
- The skill loops back — this is normal, not failure

## End of pipeline

This is the last stage. After delivery:
  - Keep the project folder intact for at least 30 days
  - If the user wants a second cut, start from 04-script.md
  - If the user wants a new video, start from 00-interview.md
