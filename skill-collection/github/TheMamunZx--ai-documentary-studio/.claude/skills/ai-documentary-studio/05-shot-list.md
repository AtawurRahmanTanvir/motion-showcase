# 05 — Shot List

Input:  documentary-projects/<slug>/script.md (frozen, approved)
Output: documentary-projects/<slug>/shots.md
Gate: 06-visuals.md is BLOCKED until shots.md covers every scene 
      in script.md.

## Goal

Convert every scene in script.md into a shot-by-shot plan that 
06-visuals.md can execute. A shot is the smallest visual unit — 
one image, one clip, or one stock/archival piece.

## Rules

1. Every scene in script.md must have at least one shot.
2. Every shot must have a duration in seconds.
3. Sum of shot durations in a scene MUST equal that scene's duration.
4. Every shot must specify WHERE the visual comes from:
   - generate_image — AI still image
   - generate_video — AI video clip
   - stock — licensed stock footage/still
   - archival — user-provided or public-domain archive
   - graphic — on-screen text, chart, map, animation
   - user_asset — specific file the user provided
5. Every generated shot must have a ready-to-copy PROMPT.
6. Continuity must be tracked — recurring subjects (a river, a person, 
   a building) must reference the same style anchors.

## Shot numbering

Use a hierarchical ID that mirrors the script:
  Scene 1.1 → shots 1.1.1, 1.1.2, 1.1.3
  Scene 1.2 → shots 1.2.1, 1.2.2
  ...

This lets 06-visuals.md fetch the right asset for the right moment.

## Visual continuity anchors

At the TOP of shots.md, define:
- Style anchor — one paragraph describing the overall look 
  (colour palette, lighting, lens language, grain, era)
- Recurring subjects — for each character/place/object that 
  appears more than once:
  - Name
  - Reference description (age, look, clothing, weather, time of day)
  - Reference image prompt (used as seed for every appearance)
- Camera language — e.g. "static wides, slow push-ins, 
  no handheld, no zoom"
- Aspect ratio — 16:9 / 9:16 / 1:1

06-visuals.md MUST reuse these anchors for every generation — this 
is how you avoid visual drift (character changing faces, river 
changing colour).

## Shot list format (write shots.md like this)

# Shots — <working title>

## Style anchor
<one paragraph as above>

## Aspect ratio
16:9

## Recurring subjects

### Subject A — The Buriganga River
- Reference: "wide slow-moving river at dawn, industrial haze, 
  muted teal-and-brown palette, wide-angle 24mm, shallow depth, 
  natural light"
- Reference image seed: (optional — path or URL)
- Appears in: 1.1, 1.2, 2.3, closing

### Subject B — The narrator (voice only, no on-screen)
- Appears in: all

## Camera language
- Static wide establishing shots
- Slow push-ins on faces and artefacts
- No handheld, no drone, no whip pans
- 10–20% slow motion on water and crowds

---

## Scene 1.1 — 0:45–1:15 (30s)

### Shot 1.1.1 — 0:00–0:08 (8s)
- Source: generate_video
- Subject: Subject A (river)
- Camera: slow push-in, 24mm
- Description: Dawn over the Buriganga; a single fishing boat 
  moves from right to left; haze on the far bank.
- Prompt: "Cinematic wide shot, slow push-in, dawn over a wide 
  river in South Asia, fishing boat drifting right to left, 
  industrial haze on far bank, muted teal and brown palette, 
  24mm lens, soft natural light, 4K, 24fps"
- Aspect ratio: 16:9
- Continuity: matches Subject A reference
- Audio note: ambient water + distant boat, no music

### Shot 1.1.2 — 0:08–0:18 (10s)
- Source: generate_image
- Subject: Subject A
- Camera: static wide
- Description: Same river, closer; visible plastic debris on 
  the near bank at sunrise.
- Prompt: "Cinematic wide photo, sunrise over a South Asian 
  river, plastic debris on near bank, industrial buildings on far 
  side, muted teal and brown palette, 35mm, shallow depth, natural 
  light, 4K"
- Aspect ratio: 16:9
- Continuity: matches Subject A reference
- Audio note: ambient only

### Shot 1.1.3 — 0:18–0:30 (12s)
- Source: archival
- Description: 1980s archival photo of the same river, clear 
  water, fishermen in wooden boats.
- Asset requirement: user must provide; if not available, 
  replace with a 1980s-looking AI generation (mark clearly)
- Prompt (fallback): "Vintage 1980s photograph, South Asian 
  river at dawn, clear water, wooden fishing boats, muted warm 
  colours, film grain, aged paper texture"
- Aspect ratio: 16:9

---

## Scene 1.2 — 1:15–2:30 (75s)
... (same structure, one block per shot)

---

## Coverage summary

- Total scenes: N
- Total shots: N
- By source:
  - generate_video: N
  - generate_image: N
  - stock: N
  - archival: N
  - graphic: N
  - user_asset: N
- Total generated assets: N
- Estimated cost: free / low / medium / high

## Gaps and risks

- <any shot that cannot be produced with available tools/budget>
- <any shot that needs user-provided footage>
- <any shot where continuity is difficult>

## Quality checks before handoff

Before declaring shots.md complete:
- [ ] Every scene in script.md has at least one shot
- [ ] Every scene's shot durations sum to the scene duration ±1s
- [ ] Every shot has a source type and (if generated) a prompt
- [ ] Every recurring subject has a reference description in 
      "Recurring subjects"
- [ ] Style anchor is written and consistent with plan.md
- [ ] Coverage summary shows realistic totals for the budget 
      in plan.md
- [ ] Gaps section lists anything unresolved

If any check fails, fix before moving to 06-visuals.md.

## Anti-patterns

- Do NOT invent shots that don't match the script.
- Do NOT reuse the exact same prompt for visually different shots.
- Do NOT skip the continuity anchors — without them, 06-visuals.md 
  will produce a drifting, "AI slop" video.
- Do NOT mix aspect ratios unless plan.md explicitly requires it.
- Do NOT start generating assets (that's 06) from this file — 
  this file is planning only.
- Do NOT exceed the estimated budget in plan.md without telling 
  the user.

## Handoff to 06-visuals.md

When shots.md is complete:
  1. Report to user: "N shots planned across M scenes, K need 
     generation, J are archival/stock."
  2. Show the coverage summary and estimated cost.
  3. Ask: "Proceed to generate visuals?"
  4. If user approves, 06-visuals.md starts, using the exact 
     prompts in shots.md as its source of truth.