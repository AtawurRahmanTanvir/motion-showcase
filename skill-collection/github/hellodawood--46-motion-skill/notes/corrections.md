# Corrections: every failure and the rule it created

Read this before every critic round and before you debug anything. Each row is a failure caught on a real build, why it happened, and the rule it created. Names of products, clients and people are removed. Codes in the last column point to the rules: P, D, T and H in `notes/directing-claude.md`, C in `notes/critics.md`.

More failure logs, kept next to the method they belong to:
- Sound: the "What sounded bad, and why" table in `playbooks/sound-design.md` (section 3).
- Landing-page fly-over: the 26-row failure log in `playbooks/landing-flyover.md` (A18).
- Screenshot to motion: the "version 1 failures and fixes" tables in `playbooks/screenshot-to-motion.md`.
- Remakes: the case files in `playbooks/remake.md` (section 11).
- Code and tool bugs with their verified fixes: `notes/issues-log.md`.

Every row is a failure caught on a real build, why it happened, and the rule it created. Names of products, clients and people are removed. Read this before every critic round and before debugging.

The **By** column says who caught it: **D** the director, **C** a critic agent, **R** a review whose author the record does not name, **B** the builder's own measurement. Most rows are D: that is the point of this log. Every D row is a failure that reached the director when a step in this file would have caught it first.

### Concept and direction

| # | By | What was caught | Why it happened | The rule now |
|---|---|---|---|---|
| F1 | D | A flat UI motion-graphics storyboard for a brief whose references were cinematic brand films ("nothing close to any of the references") | Built in the default genre instead of the references' genre | Name the references' genre first; match genre, then craft (P3) |
| F2 | D | A storyboard passed an internal creative reviewer at 8/10 and was rejected | The reviewer was not anchored to the reference films | Every critic is anchored to named references only (C5) |
| F3 | C | A rejected story came back with a new surface; a skeptic agent scored it 3/10 before it was built | Restyling a rejected idea | A rejected story is replaced, not restyled |
| F4 | D | A storyboard of generic metaphor footage: "not exciting, nowhere close" | Nothing real at the centre | Put something real at the centre: real history, real pages, the product working |
| F5 | D | A brand film turned into a product tour (screens, chat, cards, "here's what each said"): "too much marketing" | Explaining instead of selling one feeling | Brand films sell one feeling and one idea; brand at the end; no product screens unless the brief is a product film |
| F6 | D | Critic scores rose 4, 5, 6 over internal versions the director then rejected outright | Critics optimised craft inside the wrong direction | The director's note outranks scores; flat scores mean go back to the storyboard (C11, C12) |
| F7 | D | A simpler agent elsewhere made a better film from the same references and prompt | Over-processing: many agents, many drafts, nothing shown | One film, cut on the words, every shot picked by looking (T11) |
| F8 | D | One scene for a whole act: monotonous | No composition variety | 12 to 15 kinds of picture per 30 s (P8) |
| F9 | D | The narrator stopped and the film jumped into a new act | No bridge between acts | Write a bridge line and scene; the voice never stops at an act change |
| F10 | D | A scenic travel photo behind a sales call: "looks like a slideshow" | A house rule from one approved film ("always one cinematic photo world") applied to an unrelated story | Copy a reference's quality, never its subject; no world is better than an unrelated world; that house rule was withdrawn |
| F11 | D | Six versions of a client film, critics up to 8/10: "every single frame is slop" | Timing polished on ugly frames: invented glass cards, a stock photo, a generic waveform | Approve 3 full-resolution stills before any animation; rebuild the real UI (P7) |
| F12 | D | "Why can others make great films with no reference?" | Their films start from a designed look and a human watching every pass | You supply idea, timing, copy and engine; the look is designed and approved first; the director watches short clips |
| F13 | D | An original with no reference: 5/10 from a critic with 15 fixes, and the director called it bad | With no reference the model averages | Even an original picks 2 to 4 references and measures them |
| F14 | D | An ad's first version "looked like three ads glued together" | Different agents copied different films' looks, scene by scene | One look from one world; borrow named moves only |
| F15 | D | One version boring ("cards on flat blue"), the next exhausting (giant type, flying words, whips, captions) | Every note fixed by adding more | One change per round; subtract before adding (D7, D15) |
| F16 | D | "What are these things? Learn, don't copy": giant blurred blobs on an end card | One line of a reference prompt followed literally | Every element comes from the product, the brand or a stated reason; copy frame by frame only when told (P3) |
| F17 | D | A white half-oval popped out under a button on the click | An effect copied from the reference without understanding it | Write what every copied effect does; delete what you cannot explain (P6) |
| F18 | D | The director's favourite early version was better than later rounds, and had to be remade identical with two fixes | Later rounds drifted from what the director liked; the approval was not locked | Log and tag approvals; build only on the approved state (D12) |

### Look and truth

| # | By | What was caught | Why it happened | The rule now |
|---|---|---|---|---|
| F19 | D | Post cards with no profile pictures: "0 out of 10" | Screens filled with plausible invented content | Real screens and real material only; ask when missing (P4) |
| F20 | C | Rebuilt copies of real posts looked faker than the dirty real crops | Re-typesetting real content | Real crops beat clean re-typesets |
| F21 | D | Generic stock clips "ruin the whole vibe" | Filler footage | No generic stock; use public-domain archival, real captures or your own renders |
| F22 | D | The accent colour everywhere | A reference's colour copied across the whole film | The accent marks one meaning (the hero object); everything else neutral |
| F23 | D | The film went black and white | Over-grading the archival look | Archival may be black and white; the film as a whole carries colour |
| F24 | D | A product-render remake looked cheap through 12 critic rounds at 6 to 7/10 | Hand-modelled 3D primitives looked plastic; critics judged sync, not expense | Judge "at least as expensive as the reference"; use photoscanned models lit by a studio HDRI image; prove 2 shots at full resolution before rebuilding everything |
| F25 | D | Evidence shown from one website while the claim was "the whole internet" | Evidence narrower than the claim | The evidence on screen matches the breadth of the claim |
| F26 | D | "You copied every word" | The reference's copy reused | Rewrite all copy for the new brand |
| F27 | C | "Overnight" over posts dated years earlier; "2 am" over a sunrise; "this week" over a months-old post | Illustrative props not checked against the claim | Every number, date and light agrees with words and picture (H7) |
| F28 | R | The wrong corner radius on every card | A design doc trusted over shipped code | Shipped code wins; cite file and line (P4) |
| F29 | R | A chip coloured green that the product renders grey | A value invented where a real one existed | Never invent a value the product has |
| F30 | R | A banned colour appeared in a full-bleed crop of brand art | Checked by intent, not by pixel | Verify colour rules on rendered frames (H6) |
| F31 | R | The payoff number was blank on the snap frame | The counter was still typing on at the snap | Any number at the snap is fully drawn on the snap frame |
| F32 | D | "The logo is wrong on the button" | A generic shape used as the mark | Official logo files only |

### Motion

| # | By | What was caught | Why it happened | The rule now |
|---|---|---|---|---|
| F33 | D | Screenshots held too long: "boring, static" | Holds with nothing moving | Nothing still for more than 1.5 s without a move, a cut or a ticking element |
| F34 | D | A graph line that "wiggles like a worm" | Low-amplitude, high-frequency wobble | Steep, clean curves with large amplitude and a glowing head; no wobble lines |
| F35 | D | The screen pulsed or glitched every few seconds | Glitches placed on a timer | Glitch only on a real cut, 1 to 2 frames, with a sound |
| F36 | D | A lockup lurched sideways for a moment | One bad measured position on one frame [MEASURED] | Validate every measured track; the render refuses on outliers (P5) |
| F37 | D | A line showed above its position first, for one frame | One polluted measurement [MEASURED] | Run a one-frame flash scan before delivery |
| F38 | D | Windows popped in late | The fly-in start pose was too far away | Measure start poses; a close start pose arrives on time |
| F39 | D | Two cuts one frame late; the last 4 frames missing | Off-by-one cut frames; the encode stopped at the shortest stream | Check every cut plus and minus 1; count encoded frames (P12) |
| F40 | C | Strobing on whips | A detailed background moving fast with no blur | Calm, slightly softened backgrounds under whips |
| F41 | D | A remake's motion read as a mushy glide | Noisy tracks smoothed with a generic curve | Fit each move with its own curve (start, shoot-out, settle); never blanket-smooth (P5) |
| F42 | C | A frozen frame appeared after a fix | The fix itself introduced it | A verification critic after every fix round (C2) |
| F43 | D | A shot-for-shot copy went "so fast it's hard" to follow | Pace copied without reading time | Fast but legible: reading time on every text, one idea per shot |
| F44 | D | "Cut out the rest of the video where the motion happens" | The test clip held almost no motion | Test clips contain the hardest motion (P11) |
| F45 | D | "Too fast, choppy, and the animations are not smooth" | Bursts of fast moves next to frozen stretches of up to 2 s; no real motion blur [MEASURED] | Fewer, slower moves; drift on every hold; real motion blur; accept only on the scan |

### Sound

| # | By | What was caught | Why it happened | The rule now |
|---|---|---|---|---|
| F46 | D | "The voice is really bad" | A default text-to-speech voice | Audition several voices against the references; premade voices only, never a copy of a real person |
| F47 | D | Code-made music and effects sounded cheap, rejected by ear (the director's account: three times) [CREATOR] | Synthesised sine sweeps and noise whooshes; measurement cannot hear | Licensed library music and recorded effects |
| F48 | R | A constant hiss under the whole film | A noise bed meant to glue sounds together | Quiet between sounds is fine; no constant bed |
| F49 | R | Opening pops competed with the biggest move | Levels not built toward the climax | The biggest move gets the loudest sound; everything before builds to it |
| F50 | D | A click or tick on every moving element | Effects placed per element instead of per moment | Music carries the film; a few designed effects punctuate it (at most about 8 in a 15 s piece) [RULE OF THUMB]; the director judges the sound by ear |
| F51 | C | A whoosh masked a voice line; checking why showed the de-esser, the ducks under the voice and an EQ had silently vanished from the mix | A scripted slice-replace deleted every block above the target line | After any scripted replace, check that every named step still exists (T2) |

### Process, team and reporting

| # | By | What was caught | Why it happened | The rule now |
|---|---|---|---|---|
| F52 | D | "Did you even use the critics?" | Critics skipped on a delivery | Critics before every delivery; if skipped, say so first (T10) |
| F53 | R | A storyboard delivered in prose | The step "draw key frames" was skipped | Storyboards are pictures (P8) |
| F54 | C | A reference was analysed and never used | An instruction produced no artifact | Every instruction in the method produces an artifact, or it failed |
| F55 | D | "You started at v4 and now you're at v7: are you going to show me all of them?" | Drafts sent as deliverables | One file per round; drafts stay internal (P14) |
| F56 | D | "Stop the v12; name it v11 fixed or whatever" | Numbering by habit | Name renders by what changed |
| F57 | D | "It's been an hour" with nothing to show | Many agents and renders on one machine stalled the session | Show something within about 10 minutes; one render at a time (T6) |
| F58 | D | A remake failed while the lead relayed an agent's results | The lead delegated analysis and checks | The lead measures, builds the engine and checks every shot (T3) |
| F59 | D | Every measurement on a remake was noise | The reference was 736x414 | 1080p or better, or state the ceiling first (P3) |
| F60 | D | A "fixed" summary while the director's screen showed the old result | A part verified, the whole claimed | Never say fixed until the visible result is seen (H5) |
| F61 | D | Small tasks run through huge agent fan-outs | Agents used by habit | Small tasks are done directly (T8) |
| F62 | B | A risk of a stale or torn soundtrack in the final file | The mix was rewritten while the encode was reading it | One writer per file; mux after the final mix exists (T2) |
| F63 | D | A skill was cited for decisions it never made | The skill was loaded but most of its notes were never read | Loading a skill is not using it (D14) |
| F64 | D | Two false conclusions in one session | They were built on a measurement tool that was not working | Throw invalid evidence away and re-run (H4) |
| F65 | B | A browser check reported old behaviour as a live bug | The check read a different dev server, or a cached script file | Match the served file to the file on disk; cache-bust (H3) |
| F66 | D | Three critic rounds made a design more correct and no better: "plain forms and rectangles" | Rule-following mistaken for design | Rules are a floor; ask "would I stop scrolling?" (C4) |

---

## Rules that were withdrawn or corrected

Older versions of this skill said these things. Newer builds proved them wrong. Do not follow the old version.

| Old rule | Why it was withdrawn | The rule now |
|---|---|---|
| "Every film lives inside one cinematic photographic world" | A scenic photo behind a sales call read as a slideshow and was rejected with every frame of that film (F10, F11) | A world must belong to the story. No world is better than an unrelated one. Design client-accurate stills first |
| Music and effects synthesised in code (sine sweeps, noise whooshes, code-written beats) | Three films that measured perfectly were rejected by ear as sounding like a toy (F47) | Recorded or generated audio only. Code edits, places and mixes it |
| A click, tick or pop on every element that moves | The director called the result robotic (F50) | Music carries the film; at most 8 designed effects, each for a real moment |
| A quiet noise bed under the whole film to "glue" the sounds | Heard as a constant "shhh" (F48) | Quiet between sounds is fine |
| Place every effect by its loudest point | An impact placed by its peak started 149 ms early (MEASURED) | Whooshes and swells by their loudest point; hits (taps, clicks, chimes, impacts) by their onset |
| Fly-over landing at -6 dB and dive at -5 dB | The dive measured 2.4 dB louder than the landing, so the climax was not the loudest moment (MEASURED) | Landing at least 3 dB over the next loudest effect; the defaults in `engines/flyover/audio/mix.py` were changed to pass |
| "The closing letters rise 76 px on the snap-settle curve" | The measured frames show a 205 px rise on an exponential arrival of about 15 % of the remaining distance per frame (craft 7.10) | Use the measured frame values |
| A fixed 16 subframes for motion blur | At about 150 px per frame the copies sat 9 px apart and read as stacked letters | The subframe count comes from the fastest on-screen speed, up to 64 (craft 5.3) |
| Smooth noisy measured tracks with a generic curve | The snap turned into a mushy glide and the remake failed (F41) | Fix single bad readings by hand; fit each move with its own curve |
