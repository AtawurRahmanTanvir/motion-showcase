# Critics: the review agents and how to run them

You cannot trust the agent that built a shot to judge it. This file is how review works in this skill: who reviews, when, what they may see, how to read their reports, and when to stop. The agent files are ready to install in `agents/`.

The independent critic loop here (a fresh critic per round, verification rounds, a ledger, storyboard and component critics, "no bugs is not good") is adapted from [motion-video-kit](https://github.com/echris6/motion-video-kit) by echris6 (MIT licence), rewritten with this skill's own failures as the examples.

Labels: [MEASURED] means read off real frames, files or logs. [RULE OF THUMB] means a default that worked. [DOCS] means tool documentation says so, which proves only what it literally says. Codes like (P11) and (T10) point to `notes/directing-claude.md`.

## Install the agents (once)

```bash
mkdir -p ~/.claude/agents
cp ~/.claude/skills/46-motion-skill/agents/*.md ~/.claude/agents/
```

Claude Code reads agent files from `~/.claude/agents/` (every project) or `.claude/agents/` inside one project [DOCS]. The part between the `---` lines is the agent's name, description, allowed tools and model. They ship with `model: inherit` (the model your session uses). If you have a stronger model, set it there: a critic is only as sharp as its model.

| Agent | Use it on | Judges |
|---|---|---|
| `motion-critic` | the storyboard stills, every hard component, every full render, before anything is shown | timing, easing, holds, cuts, blur, flashes, frame count, sound on picture |
| `creative-critic` | the storyboard, the first stills, every full render, before anything is shown | the idea, the story, real material, brand fidelity, composition, expense |
| `evidence-critic` (optional) | any teardown, SPEC.md, "matches the reference" report or "I followed the skill" claim | whether the work was done or only claimed |

How to call one: in your Claude Code session say "run the motion-critic agent on out/with-music.mp4 against BRIEF.md and ref/launch-a.mp4". Or open a fresh session and paste the round prompt from C15.

---

### C1. The builder never judges its own work

**Rule.** Every review is done by a fresh agent that has never seen the builder's conversation.

**Why.** The agent that built a shot remembers what it meant to draw, so when you ask "does this look good?" it checks its intention, not the pixels. "Looks great" from the builder means almost nothing.

**Taught by.** [MEASURED] On a 15 s film, the builder described four "bad" states as animated. A fresh critic measured three of them as pixel-dead: a frame difference of 0.00 for 14 frames each. On an ad, the builder's own check said smooth; a scan found bursts of 20 to 74 next to frozen stretches of up to 2 s. On a showreel, a critic found a grey frame at a whip landing and stacked copies of text instead of a smear.

### C2. Five review rounds, in order

| Round | When | What the critic gets | What it judges |
|---|---|---|---|
| 1. Storyboard | Before any shot code | `STORYBOARD.md`, `BRIEF.md`, reference contact sheets | Order of events, every claim true, one job per beat, compositions per 30 s, the message readable with the sound off, filler beats |
| 2. Component | Before a hard piece joins the film | A test page: 4 to 6 stills and a 3 to 4 s proof | Does it read, does it pop or jump, collisions, is it real material |
| 3. Full film | After the full render | The MP4 or all frames, `BRIEF.md`, `TASTE.md`, references | Everything: holds, empty space, transitions, collisions, pacing, sound on picture |
| 4. Verification | After every fix round | The new render and the previous report | Each old item: FIXED, PARTLY or STILL PRESENT, plus what the fixes broke |
| 5. Taste check | Before the director sees it | The render, `TASTE.md`, `FEEDBACK_LOG.md` | Would the director reject this for a reason already given once? |

### C3. What a critic may see, and what it may not

Give it:
- the artifact itself (the MP4 path or the frames folder), never screenshots you picked;
- `BRIEF.md` and the director's own words, pasted word for word;
- the reference files or their contact sheets;
- in a verification round, the previous report.

Never give it:
- your reasoning, your plan, or "what I fixed";
- a list of things you think are fine;
- a score to beat.

The critic extracts its own frames and runs its own numbers. If it only reads your numbers, it is checking your arithmetic, not the film.

### C4. Two questions, answered separately

1. **Is anything broken?** Measured: holds, jumps, loudness, collisions, spelling, frame count.
2. **Is it good?** Judged against the references: would this sit next to them without looking worse? Does ours look at least as expensive, frame against frame?

A pass on 1 never excuses a fail on 2.

**Taught by.** A clean ad render with no jumps and correct loudness was "consistent but boring: cards on flat blue". A remake passed sync and distinctness checks for 12 critic rounds at 6 to 7 out of 10 while the director called it low quality: the critics judged sync, not expense. On a design job, three critic rounds made a page more correct and no better; the director called it "plain forms and rectangles". Rules are a floor. After passing them, ask "would I stop scrolling?"

### C5. Anchor every critic to named references only

**Rule.** List each reference file and what it is the bar for. The critic compares only against those, never against "good for AI" or a general idea of video.

**Taught by.** A storyboard passed an internal creative reviewer at 8/10 that was not anchored to the references; the director said it was nothing close to them. A critic that drifted toward a decent example film instead of the two benchmark films had to be re-anchored.

### C6. Critics are blind to motion and sound

**Rule.** A critic judges stills and numbers. It cannot watch motion at speed and it cannot hear. Every critic report lists both under NOT CHECKED. That is why the director watches short clips (P11).

**Taught by.** Critics scored a client film up to 8/10 on stills while the director, watching it, rejected every version.

### C7. A new round is a new agent

**Rule.** Never "continue" the last critic. It starts defending its own list.

**Why.** A critic that wrote the last report now has a position to protect, the same blindness that makes the builder a bad judge. A fresh agent reads only the new render and the old report.

### C8. Contest a finding only with a measurement

**Rule.** The builder may disagree with a critic only by showing a measurement, never with confidence. Write it down: "Yaw is -1 degree, not -5: at -5 the right end of the row sits 82 px higher than its label, a full row pitch (80 px), so it reads as the row above. At -1 the gap is 16 px." Apply every demand, or state exactly why not, with numbers.

### C9. Never summon a critic to launder known-broken work

**Rule.** Fix what you already know is broken before the critic runs. Arriving at the gate with known-broken work is the failure.

**Why.** Critic time spent on known defects is time not spent finding unknown ones. Critics are a net under your own judgment, not a replacement for it.

### C10. Fix order

1. The biggest problem first, even if it is boring. A dead opening beats three polish notes.
2. One change per round when the note is about feel. Mechanical fixes can go together.
3. Re-render the same stills or the same range, so before and after are comparable.
4. Log the round in `LEDGER.md` before the next critic starts.

### C11. When to stop

Stop when one of these is true, not after a fixed number of rounds:
- the critic scores 8/10 or more (9 for a flagship film) with zero gate failures, and the verification round says SHIP; [RULE OF THUMB]
- what is left is under one frame or cosmetic (usually round 3 to 5); [RULE OF THUMB]
- the director says stop or "good enough" (log it).

Go back to the storyboard instead of fixing details when:
- three rounds in a row score about the same [MEASURED: one launch film went 4, 5, 6, 6 before the direction changed, and changing it was the right call];
- critics start contradicting each other. Then decide the rule yourself (for example "the tone matches the reference") and tell the next critic, or show the director. [MEASURED: on one remake, critic 3 was stricter and partly contradicted critic 2; the loop ran 12 rounds.]

### C12. The director outranks the critics

**Rule.** When a critic's score and the director's note disagree, the note wins. Log both. A critic loop that raises scores inside a direction the director rejected is optimising the wrong film.

**Taught by.** [MEASURED] Critic scores rose from 4 to 6 over three internal versions of a launch film that had turned into a product demo. The director rejected the direction outright.

### C13. The ledger

Keep `LEDGER.md` from the first review. One row per round:

| # | Round type | Artifact | Fresh agent? | Score | Top findings, with frames | What changed | Measured before and after | Verdict |
|---|---|---|---|---|---|---|---|---|
| 1 | Storyboard | STORYBOARD.md | yes | - | beats 4-6 are the same composition | merged 5 and 6, beat 5 became a macro close-up | 11 to 13 compositions | REVISE |
| 2 | Component: morph | lab/morph.mp4 | yes | - | grey slab f14-f16 | fill waits for the pill | slab frames 3 to 0 | KEEP |
| 3 | Full film | with-music.mp4 | yes | 6/10 | hold f212-f260, diff under 0.2 | 3% push on the hold | frozen 1.6 s to 0.2 s | ONE MORE PASS |
| 4 | Verification of 3 | push-on-hold.mp4 | yes | 8/10 | 5 FIXED, 1 PARTLY, 1 new: headline clips at f301 | | | SHIP after 1 fix |

Also track per full-film round: frozen seconds, non-cut jumps, loudness, number of compositions, score. And keep a list of open items only the director can decide.

**Why.** It stops you fixing the same thing twice in opposite directions. It shows whether you are improving or going round in circles. Read the last project's ledger before starting the next one, and put its fixes in up front. [MEASURED: one project started with a list of "up-front guards" taken from the previous project's ledger, so timing, choppiness and sound problems were prevented instead of fixed late.]

### C14. The critic agents

The three agent files live in `agents/` (see the install step at the top of this file). The numbers inside them are defaults; their labels and sources are in `notes/craft.md` and `notes/directing-claude.md`. A project's `TASTE.md` overrides them.

### C15. Round prompts for a fresh session

Paste these into a new Claude Code session (or give them to a fresh subagent), with the brackets filled.

**Storyboard critic** (before any shot code):

```text
You are reviewing a storyboard for a [length] s [launch film / sting / ad] for [product, one line]. You did not
write it. Read STORYBOARD.md, BRIEF.md and the reference sheets [paths].
Check, with beat numbers:
1. Order: does the sequence match how the product is really used? Anything shown before it could happen?
2. Truth: is every claim, number, logo and screen real and sourced in BRIEF.md?
3. One job per beat: which beats do the same job, which are filler?
4. Compositions: count the kinds of picture. Target 12-15 per 30 s. Name the beats that repeat one.
5. Beat lengths: any under 1.4 s or over 3.5 s, other than the one planned hold?
6. Joins: does every cut carry an object, match a direction or land on a pre-placed destination?
7. Mute test: with the sound off, can a first-time viewer say what the product does by the end?
8. Frame 0: is it a finished picture?
9. Is every beat mapped to a reference frame or a named move?
Return a ranked list of problems, each with the beat number and one concrete fix. Under 400 words.
End with GO or REVISE.
```

**Component critic** (a test page before it joins the film):

```text
You are an independent critic. You did not build this. Judge only rendered pixels.
Artifact: [lab/<piece>.mp4], [size], [fps]. It is one piece for a film: [what it should show, one sentence].
Brand: [hex colours], [font]. It replaces: [the previous version and why it was rejected, in the director's words].
Reference: [the reference frames it copies].
Extract every frame yourself. Look at 4-6 stills at full size and crop to 100% on edges, joins, labels and the
fastest frames. Run the frame-difference scan.
Report under 400 words: KEEP / REVISE / REJECT; defects ranked with frame numbers and where on screen (pops,
holds, collisions, blank or grey frames, wrong colour, unreadable text, anything fake); the 3 highest-value
fixes as exact changes; NOT CHECKED.
```

**Verification critic** (after every fix round; always a new agent):

```text
You are an independent critic. You did not build this and you did not write the previous report.
New render: [path]. Previous report: [path]. Timing changes since then: [e.g. "beats after f300 moved 12 frames later"].
1. For every item in the previous report, give FIXED / PARTLY / STILL PRESENT with the frames you looked at and
   the number you measured. Do not trust any number the builder wrote; measure it again.
2. NEW defects: anything the fixes broke. Look hardest at the frames around each fix: layer order, an element
   now crossing a headline, clipped text, one-frame pops, grey or blank frames, sound hits that moved.
3. Re-run the frame scan, the loudness measurement and a 2 fps contact sheet. Report the numbers next to the
   previous round's.
4. One line: would this sit next to the references without looking worse?
End with SHIP or ONE MORE PASS (at most 3 fixes, ranked).
```

**Taste check** (last, before the director sees it):

```text
Read TASTE.md and FEEDBACK_LOG.md first, then open the render's 2 fps contact sheet and the stills at every beat.
For every rule and every past note, answer: does this render break it again? Quote the rule or note and give the
frame. Then: would the director reject this for any reason already given once? List each, ranked.
```

**Audio critic** (a fresh agent that did not make the mix):

```text
You did not make this mix. Default: reject. You cannot listen, so every claim about how it sounds is a measured
stand-in and you say so. You get mix.wav, stems/, music_only.wav, the MP4, cues.json, the picture's event
times, and the brief. Measure: loudness and true peak on the file and on the MP4; every cue's anchor against its
picture time (+-20 ms); the climax margin; the drop kick against its frame; gaps in an effects-only film; the
limiter's share of samples if reported; voice start times against first words on screen, longest pause inside
each line, voice over the bed at its quietest 10 %. Check that SOURCES.md exists and that no effect is a pure
synthetic sweep or noise burst. Report a table (check, number, PASS or FAIL), ranked problems with times and the
exact fix (cue, dB, ms, filter), a score out of 10, and NOT CHECKED: listening.
```
