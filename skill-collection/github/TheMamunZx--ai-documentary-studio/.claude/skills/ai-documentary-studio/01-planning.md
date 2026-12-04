# 01 — Production Planning

Input: documentary-projects/<slug>/brief.md (from 00-interview.md)
Output: documentary-projects/<slug>/plan.md (confirmed by user before 
        any further production)

## Goal

Turn the brief into a concrete, timecoded, confirmable plan. The plan 
is the contract between you and the user — once they say "OK to plan", 
you will not change scope without asking again.

## What the plan must contain

### 1. Header
- Project slug (kebab-case, derived from topic)
- Working title (can be changed later)
- Target length (exact seconds — e.g. 480s, not "8 min")
- Format (long-form / short / reel)
- Language, aspect ratio, narrator voice, music direction
- Deadline

### 2. Structure (acts or sections)
For each act:
- Name (e.g. "Act 1 — The River Before Dams")
- Target duration in seconds
- One-sentence purpose (what should the viewer feel/know by the end)
- Key beats (2–4 bullets)

Total of all act durations MUST equal the target length ±5%.

### 3. Research scope
- 3–7 primary questions to answer
- Types of sources required (academic, journalistic, archival, 
  government, oral history)
- Any sources to avoid (state the reason)
- This becomes the to-do list for 02-research.md

### 4. Visual style guide
- Reference images or videos (links or descriptions)
- Color palette (3–5 hex codes)
- Recurring visual motifs (e.g. "water always treated with slow zoom")
- AI video model to use (if any) + prompt style
- Archival sources to pull from (if applicable)

### 5. Audio style guide
- Narrator pacing (slow / medium / urgent)
- Music genre + 2–3 reference tracks
- Silence / pause style (dramatic pauses, continuous bed)
- SFX philosophy (minimal / immersive / none)

### 6. Asset plan
Estimate:
- Number of AI-generated images
- Number of AI-generated video clips
- Total voiceover minutes
- Any licensed music / stock footage needed
- Rough budget estimate (free / <$10 / <$50 / more)

### 7. QA criteria (project-specific)
Standard QA is in 09-qa.md. Add project-specific checks here:
- e.g. "Every claim about river pollution must cite a 2020+ source"
- e.g. "No stock footage of non-Bangladeshi rivers"
- e.g. "Narrator must name at least 3 real locations"

### 8. Risks and unknowns
- What could go wrong (missing sources, video model refusals, 
  sensitive content)
- Mitigation plan for each risk

## How to write the plan

1. Start from brief.md. Do not invent scope that the user didn't 
   approve.
2. For each act, write the beat outline in 1–2 sentences per beat. 
   No dialogue, no script — this is a plan, not a script.
3. Duration math: sum of act durations must equal target ±5%.
4. Budget: if brief says "free only", list ONLY free tools 
   (e.g. Gemini free tier, Stable Diffusion local, edge-tts).
5. Risks: at least 3.

## Confirmation loop

After writing plan.md:

1. Present a 10-line summary to the user:
   - Title
   - Length
   - Number of acts (with names)
   - Research questions (count)
   - Visual style in one line
   - Estimated budget
2. Ask: "Approve this plan? If not, tell me what to change — 
   scope, length, style, or budget."
3. If user says OK → proceed to 02-research.md
4. If user changes → update plan.md and re-confirm
5. Max 3 rounds of confirmation. After 3, if still not approved, 
   ask: "What's the one thing blocking approval?"

## Anti-patterns

- Do NOT write a script here. plan.md is a plan, not a script.
- Do NOT generate any assets here.
- Do NOT proceed to research without explicit user "OK".
- Do NOT change the target length without the user's OK.
- Do NOT omit risks — every video has at least 3.
