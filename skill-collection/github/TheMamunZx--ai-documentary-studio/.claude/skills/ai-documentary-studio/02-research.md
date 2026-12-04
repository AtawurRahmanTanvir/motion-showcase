# 02 — Research

Input: documentary-projects/<slug>/brief.md, plan.md
Output: documentary-projects/<slug>/research.md
Gate: Do NOT proceed to 03-fact-check.md until every research question 
from the plan is answered or marked UNANSWERABLE.

## Goal

Answer every research question the plan listed, with primary sources, 
quotes, dates, and URLs. A fact without a source is not a fact — it is 
an assumption waiting to be caught by QA.

## How to research

### 1. Start from the plan's research questions
For each question in plan.md section 3, create a heading in research.md. 
Do not add new questions without telling the user.

### 2. Source hierarchy (always prefer higher)
1. Primary sources: original data, interviews, official records
2. Peer-reviewed academic work
3. Reputable journalism (BBC, Reuters, ProPublica)
4. Government / NGO reports
5. Encyclopedias (Wikipedia) — as a STARTING POINT only, not as evidence
6. Blogs / social media — ONLY if the user explicitly allows

### 3. Minimum source count per claim
- Ordinary claims: 1 primary source OR 2 secondary sources
- Controversial claims: 2+ independent sources, ideally disagreeing
- Numbers/statistics: original dataset, never a news article quoting 
  a dataset

### 4. Record for EVERY source
- Title, author, URL, publication date
- Access date
- Type (academic, journalistic, government, etc.)
- What it supports (claim IDs)
- Reliability note (peer-reviewed? funded by? bias?)

### 4b. Reliability rating (mandatory)

Assign every source a letter:
- **A** — peer-reviewed, government dataset, official record, 
  on-the-record expert interview
- **B** — major outlet with editorial standards (BBC, Reuters, AP, 
  ProPublica), established NGO report
- **C** — general news, well-known blog, Wikipedia (index only)
- **D** — social post, anonymous, unverifiable, AI-generated summary

Target: ≥ 70% of sources rated A or B. A video built mostly on C/D 
will be rejected at 09-qa.md.

### 5. Quotes and context
- Capture exact quotes with surrounding context (1–2 sentences before 
  and after)
- Never quote out of context to change meaning
- If the user requested interviews, note interviewee name, role, date

### 5b. Seek dissent

For every CONTROVERSIAL claim (politics, health, causation, tragedy):
- Find at least one source that DISAGREES or offers an alternative 
  explanation
- If none found, record: "No dissenting view found — possible source 
  bias or genuine consensus"
- Check: do all "consensus" sources trace back to one origin? If yes, 
  it's not consensus — it's one source quoted many times.

### 6. Open questions
If a research question cannot be answered with available sources:
- Mark it as UNANSWERABLE in research.md
- Explain why (paywall? no research exists? contradictory?)
- Tell the user — they may drop it or find a source

## Research tools to use

- Web search (e.g. Google Scholar, Google News, government databases)
- Library access if available
- Interview transcripts (if user provided)
- Do NOT use AI tools as primary sources. AI can summarize, but the 
  summary must be traceable to an actual source.

## Output format (research.md)

For each research question:
### Q1: [question text]
**Answer:** [2–5 sentences]
**Sources:** 
- [Source A] — URL, date, reliability
- [Source B] — URL, date, reliability
**Status:** ANSWERED | PARTIAL | UNANSWERABLE

Repeat for all questions in the plan.

## Handoff

When research.md is complete:
1. Report to the user: "Research done — N questions answered, M partial, 
   K unanswerable."
2. Ask: "Proceed to fact-checking?"
3. If UNANSWERABLE > 0, explain what you'll do about it before moving on.

## Anti-patterns

- Do NOT cite Wikipedia as the primary source for a factual claim.
- Do NOT use a news article to support a number that has a dataset.
- Do NOT summarize a source without linking it.
- Do NOT proceed with UNANSWERABLE questions without telling the user.
- Do NOT fabricate a source. If you cannot find one, say so.

## Time management

- Short-form (< 3 min):  5–10 sources,  ~30 min
- Medium (3–15 min):     10–25 sources, 1–3 hours
- Long-form (> 15 min):  25–50 sources, 3–6 hours

If research is taking > 2× the estimate, STOP and tell the user — 
the scope may need to shrink.
