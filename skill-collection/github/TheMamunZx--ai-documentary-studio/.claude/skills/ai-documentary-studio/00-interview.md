# 00 — Interview the User

Do NOT write a single line of script, do NOT generate any visual, 
do NOT call any AI tool until this interview is complete and brief.md 
is written. Ask, don't assume.

## How to interview

- Ask in 3–4 grouped rounds, not as one giant list.
- Use plain language. Show suggested defaults so the user can just 
  say "yes" to most.
- After each round, summarize what you heard before the next round.
- If the user says "you decide" → pick sensible defaults, tell them 
  clearly what you chose.
- If the user says "I don't know" → offer 2–3 options with pros/cons.
- Never ask more than 6 questions in one round.
- At the end of round 3, write documentary-projects/<slug>/brief.md 
  and read it back to the user.

## Round 1 — The video itself (always ask)

1. **Topic** — what is this video about? (one sentence)
2. **Length** — how long? (default options: 60s reel / 3–5 min / 
   8–15 min / 20–40 min)
3. **Format** — long-form documentary, YouTube explainer, short 
   reel, TikTok/Shorts, or full film?
4. **Language** — what language for narration and on-screen text?
   (default: the language the user is speaking in; for Hindi users 
   default to Hindi narration with optional English subtitles)
5. **Audience** — who watches this? (age, background, geography)
6. **Purpose** — educate, persuade, entertain, promote, or archive?

## Round 2 — Style and tone (ask based on Round 1)

7. **Tone** — cinematic, journalistic, poetic, energetic, calm, 
   investigative, warm?
8. **Visual style** — archival, cinematic, animated, 
   AI-generated, mixed?
9. **Narrator** — male, female, no narrator, or user-provided voice?
10. **Music** — cinematic, ambient, none, or user-provided?
11. **Aspect ratio** — 16:9 (landscape), 9:16 (vertical), 1:1 (square)?
12. **Subtitles** — none, burned-in, sidecar .srt, or auto?

## Round 3 — Production constraints

13. **Deadline** — when do you need the first draft?
14. **Budget** — free tools only, small paid budget, or no limit?
15. **AI provider preferences** — Gemini/Claude/GPT for text? 
    Runway/Kling/Veo/Sora for video? ElevenLabs/Azure for voice? 
    Or should I pick based on your budget?
16. **Existing assets** — do you have footage, images, music, or 
    voiceovers already?
17. **References** — any video, channel, or style you want to match?
18. **Deliverables** — just the .mp4? Or also thumbnail, 
    title, description, chapters, transcripts?
19. **Branding** — logo, intro/outro, colors, fonts?

## Round 4 — For long-form only (skip if < 5 min)

20. **Story arc** — do you have a narrative in mind, or should I 
    propose one after research?
21. **Chapter count** — how many acts/sections? (default: 3–5)
22. **Interviews** — any real people you want to feature (with 
    permission), or narration-only?
23. **Depth** — surface overview or deep dive with multiple 
    perspectives?

## Round 5 — Red flags to ask about (always ask, 2 questions)

24. **Sensitive topics** — does the topic involve politics, religion, 
    health claims, or tragedy? (affects sourcing and tone)
25. **Accuracy stakes** — is a small factual error acceptable, or 
    must every claim be airtight with 2+ sources?

## Output of this stage

Write documentary-projects/<slug>/brief.md with:
- One-paragraph summary of the video
- Every answer, verbatim
- Every default you chose (marked clearly as [DEFAULT])
- Any open questions the user deferred

Then say: "Brief ready. Next I'll propose a plan in plan.md. 
Reply OK to proceed, or tell me what to change."

## Anti-patterns (do NOT do these)

- Do NOT start research before brief.md is written.
- Do NOT skip Round 3 (production constraints) — budget and 
  deadline change everything.
- Do NOT ask all 25 questions in one message.
- Do NOT invent answers. If uncertain, ask.
- Do NOT ask the user for their name or email — not needed.
