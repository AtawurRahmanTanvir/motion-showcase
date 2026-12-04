# 04 — Script Writing

Inputs:
  - documentary-projects/<slug>/plan.md (acts, durations, style)
  - documentary-projects/<slug>/fact-check.md (which claims are usable)
  - documentary-projects/<slug>/research.md (quotes, context)
Output: documentary-projects/<slug>/script.md
Gate: 05-shot-list.md is BLOCKED until script.md is complete and 
      approved by the user.

## The one rule that overrides everything

You may use a claim in the script ONLY if it is:
  - VERIFIED → state as fact
  - LIKELY → hedge ("According to X", "Reports suggest")
  - DISPUTED → present both sides with attribution
  - OPINION → attribute to the person ("According to Y, …")

You may NOT use UNVERIFIED or FALSE claims.
You may NOT invent a fact. You may NOT "smooth over" a gap by writing 
something that sounds true.

If a section has no verified material, tell the user: 
"This act needs more research or a different angle."

## Duration math (do this BEFORE writing)

Words-per-minute reference (narration, not dialogue):
  - Slow/poetic documentary:    130 wpm
  - Standard documentary:        150 wpm
  - Energetic/explainer:         170 wpm
  - Fast-paced reel:             180 wpm

Pick ONE speed per project (state it at the top of script.md), 
then multiply by target length. Example:
  - Target: 480s (8 min) × 150 wpm / 60 = 1,200 words of narration.
  - If short-form: 60s × 180 wpm / 60 = 180 words.
  - Leave 10% headroom for silences and pauses → aim for 90% of the 
    calculated word count.

If your draft is > 15% over budget, cut content — do NOT speak faster 
than the chosen speed.

## Structure — long-form (≥ 5 min)

Act structure (matching plan.md):
  - Cold open (10–20% of runtime) — hook the viewer with stakes or 
    a striking image, no context yet
  - Act 1 — establish the world, the question, the "before"
  - Act 2 — complication, evidence, contradiction, the "during"
  - Act 3 — resolution, "after", reflection, or call to think
  - Closing (5–10%) — final image or line, credits if any

Each act must:
  - Advance the argument
  - Introduce at least one specific detail (name, date, number) 
    that is VERIFIED
  - End on a small beat (line or visual) that pulls to the next act

## Structure — short-form (< 5 min, reels, shorts)

3-beat structure:
  - Hook (0–3s) — one line or image that makes the viewer stay
  - Payload (3–85%) — the single point, tight and specific
  - Payoff (last 15%) — the takeaway, call to think/act, or twist

Rules for short-form:
  - One idea per video. Do not try to say two things.
  - First 3 seconds must earn the next 3.
  - No slow intros. No "Hi, welcome back." No "In today's video."
  - Vertical (9:16) is the default; text on screen in the top third.

## Script format (write script.md like this)

# Script — <working title>

- Target length: 480s (8:00)
- Narration speed: 150 wpm
- Narration word budget: 1,080 words
- Language: <from brief.md>
- Voice tone: <from plan.md>

---

## Cold open — 0:00–0:45

**VISUAL:** <one line describing what the viewer sees>
**NARRATION:** 
<Line 1>
<Line 2>

**VERIFIED CLAIMS USED:** C3, C7
**SOURCE:** [fact-check.md → C3], [C7]

---

## Act 1 — 0:45–2:30
### Scene 1.1 — 0:45–1:15
**VISUAL:** ...
**NARRATION:** ...
**VERIFIED CLAIMS USED:** ...
**SOURCE:** ...

### Scene 1.2 — 1:15–2:30
... (same structure)

---

## Act 2 — ...
## Act 3 — ...
## Closing — ...

---

## Full narration text (for voiceover)

<plain text, no markup, exactly what the narrator says, in order>

## Claims audit

- Total claims used: N
- All VERIFIED? YES / NO (if NO, list which are LIKELY/DISPUTED 
  and how they were handled)
- Any claims dropped from 03? <list, or "none">

## Writing rules — what makes a documentary script good

1. Show the specific, not the general.
   ✗ "The river was very polluted."
   ✓ "In 2019, a UN study found the Buriganga's dissolved oxygen 
      below 2 mg/L — the level where fish cannot survive."

2. One idea per line. Short lines breathe better than long paragraphs.

3. No filler sentences. Delete "It is worth noting that…", 
   "As we can see…", "In this video we will explore…". If it can be 
   deleted without losing meaning, delete it.

4. Verbs over adjectives.
   ✗ "It was a truly devastating flood."
   ✓ "The water rose four metres in six hours."

5. Every act answers a question and raises the next. End each act 
   with a hook.

6. Quotes must be exact. If you paraphrase, attribute: 
   "According to X, …"

7. Numbers must match fact-check.md exactly. Do not round unless 
   the source rounded.

## Anti-patterns

- Do NOT write narration that isn't backed by fact-check.md.
- Do NOT use first person ("I", "we") unless the brief explicitly 
  requested a personal narrator.
- Do NOT use clichés: "In a world where…", "Little did they know…", 
   "This changes everything."
- Do NOT write more than the word budget "because it's good" — 
   cut it to fit.
- Do NOT write dialogue unless the user explicitly asked for 
   re-enactments with real quotes.
- Do NOT proceed to 05-shot-list.md until the user confirms the script.

## Handoff to 05-shot-list.md

Once the user approves the script:
  - The script.md file is now FROZEN — do not silently change it
  - Any further changes must be tracked in a "revisions" section at 
    the bottom
  - 05-shot-list.md will read script.md scene by scene and produce 
    a matching shot list