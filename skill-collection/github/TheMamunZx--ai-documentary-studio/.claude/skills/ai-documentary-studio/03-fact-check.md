# 03 — Fact Checking

Input: documentary-projects/<slug>/research.md (from 02-research.md)
Output: documentary-projects/<slug>/fact-check.md
Gate: Script writing (04-script.md) is BLOCKED until every claim in 
research.md has a verdict.

## Goal

Separate VERIFIED claims from DISPUTED and UNSOURCED ones. The script 
can only use VERIFIED claims. Everything else must be rewritten, 
dropped, or flagged.

## How to fact-check

### 1. Extract every factual claim
Read research.md line by line. Every declarative sentence is a candidate 
claim. List them in fact-check.md.

### 2. Assign a verdict to each claim (6 outcomes)

- **VERIFIED** — 2+ independent A/B sources agree, OR 1 A-rated 
  primary source
- **LIKELY** — 1 B-rated source, OR 2 C-rated sources agree
- **UNVERIFIED** — only C/D sources, or sources trace to one origin
- **DISPUTED** — A/B sources disagree (must present both sides)
- **FALSE** — A/B sources contradict the claim
- **OPINION** — not a factual claim; it is someone's stated view

### 2b. Map verdict to script action (mandatory)

Every claim's verdict determines how it appears in 04-script.md:

| Verdict | Action in script |
|---------|------------------|
| VERIFIED | state as fact: "The dam was built in 1972." |
| LIKELY | hedge: "According to the ministry…" / "Reports suggest…" |
| UNVERIFIED | do NOT state as fact. Drop it, or frame as "Some claim…" |
| DISPUTED | present both sides: "Supporters say X. Critics say Y." |
| FALSE | drop entirely. Do not reference, even to debunk, unless the debunking IS the story |
| OPINION | attribute: "According to [person], …" |

The agent may NOT use any claim in the script without first checking 
its verdict here.

### 3. Verification rules
- Numbers must match the original dataset, not a summary of the dataset.
- Dates must be confirmed with a primary source.
- Names must be spelled exactly as in the primary source.
- Cause/effect claims need a source that actually demonstrates causation, 
  not just correlation.
- A single Wikipedia citation is NOT sufficient for VERIFIED.

### 4. Handle disputes honestly
- If 2 reputable sources disagree, mark DISPUTED.
- Do not pick the side that fits the narrative.
- Note the disagreement in fact-check.md with both sources.
- The script must either drop the claim or present both sides.

### 5. Handle UNSOURCED claims
- Try one more search round with different keywords.
- If still unsourced, mark UNSOURCED.
- Tell the user: "This claim will be dropped unless you provide a source."

## Output format (fact-check.md)

### Claim 1: [the claim as it will appear in the script]
- **Verdict:** VERIFIED | DISPUTED | UNSOURCED | FALSE
- **Source(s):** [URL, date, type]
- **Note:** [any caveat, dispute, or drop decision]

Repeat for every claim. End with:
- **Total claims:** N
- **VERIFIED:** N
- **DISPUTED:** N (list which ones)
- **UNSOURCED:** N (list which ones)
- **FALSE:** N (list which ones)

## Rules

- If a claim fails verification, it is DROPPED from the script — 
  no exceptions for "but it sounds better."
- If a claim is DISPUTED, both sides must appear in the script — 
  not just the one that fits the story.
- If a number can't be verified exactly, either drop it or round 
  it and say "approximately."
- If the fact-check reveals the video's core argument is wrong, 
  STOP production and tell the user. Do not try to save the script.
- Direct quotes must be traced to the actual source where the 
  person said them — not a re-quote in another outlet.

## When to trust AI tools

- AI web-search / browsing: useful for FINDING sources. 
  Do NOT trust AI for VERIFYING claims.
- AI summarizer: useful for a first pass. Do NOT use as evidence.
- You (the agent) must open and read the actual source before 
  marking anything VERIFIED.

## Claims dropped or rewritten

Log every claim that did NOT end up VERIFIED:

| Original claim | Verdict | Action | Rewritten as |
|----------------|---------|--------|--------------|
| "…" | LIKELY | hedged | "According to…" |
| "…" | DISPUTED | both sides | "X says… Y says…" |
| "…" | UNSOURCED | dropped | (removed) |
| "…" | FALSE | dropped | (removed) |

This log shows the user exactly what changed and why.

## Anti-patterns

- Do NOT mark a claim VERIFIED based on one source.
- Do NOT mark a claim VERIFIED because the AI "knows" it's true.
- Do NOT skip verification because the source is "reputable."
- Do NOT hide disputed claims — surface them.
- Do NOT proceed to 04-script.md until fact-check.md exists and 
  every claim has a verdict.
