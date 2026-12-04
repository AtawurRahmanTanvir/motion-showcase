# Directing Claude Code: how to run a motion project

This file is the method. The craft (curves, blur, type, sound) lives in `notes/craft.md`, `notes/design-basics.md` and `playbooks/sound-design.md`. This one holds the order of work, how to talk to Claude Code, how to split work across agents and how to report honestly.

Three neighbours finish the method:
- `notes/critics.md`: how to set up the review agents (Part C codes, C1 to C15).
- `notes/corrections.md`: every correction the director had to make on past builds (Part F codes, F1 to F66).
- `playbooks/fast-delivery.md`: how to go fast without losing quality (Part G codes, G1 to G3).
Codes like (P8), (D7), (T6) and (H5) point to rules in this file.

Words used throughout:
- **The director** is you: the person who decides, picks references and gives notes.
- **The builder** is the Claude Code session that writes the code and renders.
- **A critic** is a second Claude agent that only reviews. It never edits.
- **A frame** is one picture of the video. **A still** is one frame saved as an image. **Rendering** is drawing the frames. **Encoding** is packing the frames and the sound into an MP4.
- **An agent** (or subagent) is a separate Claude worker with its own task and its own memory of the conversation.

Labels on numbers:
- **[MEASURED]**: read off real frames, files, logs or file timestamps from past builds.
- **[RULE OF THUMB]**: a default that worked on real builds but is not a law. Change it when your references say otherwise.
- **[DOCS]**: what tool documentation says. It proves only what it literally says.
- **[CREATOR]**: the director's own account, with no file that proves it.

---

## The whole method in one line

Find something great, measure it, decide the look in stills, storyboard on the beat, build shot by shot, check stills, get roasted by a fresh critic, fix one thing at a time, render, verify the file, show a short clip, log the note.

**Why this works.** The model is weak at inventing motion and strong at copying measured motion. With no reference it guesses, and its guess is the most average version of everything it has seen: text in the middle, a gradient behind it, a fade in. Adding "cinematic" or "premium" to the prompt only makes it differently average. [MEASURED: the first film made with no reference was scored 5/10 by a fresh critic, with 15 fixes, and its hero "reads as a stock landing page".] Your job is the part the model cannot do: pick, decide, look, and refuse.

---

## Part A. The order of work

Run these in order. Each step ends with a checkpoint: the files that now exist and the pictures the director has seen. The director can waive a step; write the waiver down in `FEEDBACK_LOG.md`.

### P1. Ask for the inputs in one message, with a default for each

**Rule.** Before any code, ask for everything in one message. Offer a default for every item. Write the answers into `BRIEF.md` (the job) and `TASTE.md` (likes, bans, approvals).

**Why.** Every decision you leave out, Claude makes for you, and it picks the most common answer. A missing product screen gets invented. An invented screen is the single loudest "AI-made" tell.

**How.** Ask for:
1. The product name and one plain line on what it does.
2. The logo as a file (SVG, or a PNG at least 1000 px wide).
3. Brand colours as hex codes (or "pull them from the logo") and the brand font.
4. Real product screens: screenshots, a link, a zip. Never a description of them.
5. Size and length: 16:9 (1920x1080), 1:1 (1080x1080) or 9:16 (1080x1920).
6. Music, voiceover, or neither.
7. Spelling (US or UK English). Decide it once and apply it to every word on screen and in the voice.
8. A never-list: colours, effects or styles they never want to see.
9. Two to four references, and what exactly to take from each.
10. For a remake: the reference file, what to swap, and one line for the end card.

Then ask the six taste questions once, and write the answers to `TASTE.md`:
1. Which 2 or 3 videos, sites or ads do you like the look of, and what exactly do you like (light, pacing, camera, colours, text)?
2. Light or dark? Calm or energetic?
3. Your brand colours and font? If none, may I pick a small palette and one font?
4. Anything you never want to see?
5. Where will you post it, and at what size?
6. Music or voiceover? Any track you already like?

If they have no answer, decide for them with a safe default and say what you decided. Ask only questions whose answers change the result.

**Taught by.** A launch film built before anyone read the product's real front end. Post cards invented with no profile pictures, scored "0 out of 10" by the director.

### P2. Name the one idea

**Rule.** Before anything else, write one sentence: "This film's idea is ___." It must be a concept, not a feature list. If you cannot write it, stop and ask.

Then write the concept in three sentences:
1. What the product is.
2. The story in one line.
3. The emotional trick (the turn the viewer feels).

Invented example: "Northwind is a calendar that protects focus time. A week fills with meetings until one block of focus survives. The trick is the bookend: the same Monday, before and after."

Look for the concept inside the product's own design rules first. The strongest concept on past builds came from a brand rule that colour only appears when money arrives, which became the film's idea: colour enters when the money does.

**Test.** Would a viewer repeat the idea to a friend? Or is it "AI does X"? The second is not an idea.

**Also: one idea per frame.** Every frame states one thing. A frame holding a grid and a modal and a search field and a cursor fails: pick one and give it the frame.

**Why.** Without a concept, the fallback is a feature tour: centred cards, one scene per voice line, cuts and fades. That reads as a slideshow no matter how good the motion is.

**Counter-case.** A frame-locked remake inherits its idea from the reference. Write the sentence anyway, so the swaps serve it.

**Taught by.** A client film rebuilt six times around invented UI with no concept, rejected every time. A brand film that slid into a product tour and was rejected as "too much marketing".

### P3. Pick references, name the genre, name the anti-reference

**Rule.** Pick 2 to 4 references. For each, write one line starting "What I like:" that names something you can point at on screen. Also write what to ignore. Name one anti-reference: the look it must not have.

Pointable terms:
- **Light:** where it comes from, soft or hard.
- **Pacing:** how long each shot lasts before it cuts.
- **Camera:** still, drifting slowly, or whipping.
- **Colours:** how many, and which one is the accent.
- **Text:** how big, how much, where.

Write it like this: "Reference A: the camera and the pacing, not the colours." "Reference B: the end card and the hero object's lighting."

**Name the genre before anything else.** Brand film with real footage and a narrator, UI product demo, one-element morph film, landing-page fly-over, meme ad, frame-locked remake. Match the genre first, the craft second.

**Reference quality.** Measure only from a reference at 1080p or above. Below that, find a better copy first, or tell the director the measurement ceiling before you start. [MEASURED: a 736x414 reference made every measurement noise, and that remake failed.]

**Rights.** Use a reference to learn its structure, timing and motion. Never ship its footage, music, voice, logos, product or words. If you cannot get the file legitimately, ask its creator or pick another.

**Learn, don't copy.** From a reference you take the idea, the camera, the motion and the design quality. You never copy its decorations or its subject matter. Every element on screen must come from the real product, the brand, or a stated reason. Copy frame by frame only when the director says "copy frame by frame".

**Taught by.** A flat UI motion-graphics storyboard made for a brief whose references were cinematic brand films with real footage ("nothing close to the references"). Two giant blurred blobs on an end card, copied from one line of a reference prompt. A scenic travel photo behind a sales call, copied from a different film's "one photographic world" rule.

### P4. Get ground truth before you design

**Rule.** Build from the real thing: real screens, real copy, real numbers, official logo files, and the colour and radius values in the product's shipped code. If something is missing, stop and ask. Never fill a gap with plausible content.

- **Shipped code beats the design doc.** When they disagree, the code wins. Cite the file and line.
- **Never invent a value the product already has.** A chip the product renders grey stays grey.
- **Real crops beat clean re-typesets.** A rebuilt copy of a real post looks more fake than a slightly dirty real crop.
- **Never show the product doing something it does not do.** If the product never sends messages, no frame shows it sending one.
- **Privacy.** No customer names, balances, sales figures or private screens. Paint them out or replace them with invented personas (for example Marlow Reeve, Priya Nair). Open the finished frames and check; a privacy rule you did not check on pixels is not kept.

**Taught by.** A design doc trusted over shipped code put the wrong corner radius on every card. A chip was coloured green when the product renders it grey. Fake post cards scored 0/10.

### P5. Measure, don't describe

**Rule.** For a remake, and for every move you borrow, take the reference apart with code before you build:
1. Extract every frame, numbered from 0.
2. Find cuts from frame-difference spikes (a frame far more different from the one before than its neighbours are), and confirm each one by eye.
3. Measure every moving element per frame: position, size, colour, blur. Write the numbers to tables.
4. Sample colours from pixels. Measure font size from cap height.
5. Measure the music: tempo, beat phase, the drop (where the full track kicks in), every sound hit, and word times if there is a voice.
6. Write `SPEC.md`: a shot table, every number, and a NOT PINNED list of every value that is an estimate.

**Why.** "Copy this video" gets a description, like recalling a film you saw last week. A description is a guess. Measurements are a copy. This step is most of the result.

**Validate the numbers before you use them.** One bad reading is one visible glitch. Scan every measured track for one-frame outliers and bad first or last values, and fix single bad reads by hand. Never smooth a whole track with a generic curve: smoothing turns a snap into a mushy glide.

**Who measures.** The lead does this personally. Never hand the teardown to an agent and relay its results.

**Taught by.** A remake whose lead delegated the whole film and acted as a messenger, measured nothing personally, and smoothed noisy tracks with generic easing: it failed. In another remake, every "random lag" the director saw was one bad reading or one bad start pose, never the easing. [MEASURED: one wrong logo position on a single frame made a lockup lurch sideways; one polluted text reading made a line flash above its place for one frame.]

### P6. Write the brief: keep, change, ban

**Rule.** Write `BRIEF.md` with the director before any build. It is the contract every builder and every critic reads. Every line holds a number, a hex code, a frame range or exact words in quotes.

Sections:
- **KEEP:** what stays identical (for a remake: cut frames, positions, easing, camera, typing rhythm, beat grid).
- **CHANGE:** a slot table, reference to ours, with character counts for every line of text so the layout holds.
- **BAN:** the never-list, fake UI, stock footage, the reference's assets, and anything you cannot explain.
- **ACCEPTANCE:** how you will know it passed, as numbers.
- **OPEN QUESTIONS:** claims, real names, proof wording. The director decides these, never the builder.

For every effect you copy from a reference, write one line on what it does and why. Delete any effect you cannot explain.

**Taught by.** A white half-oval popped out under a button at the moment of the click. A "gooey press" effect had been copied from the reference without anyone knowing what it was for. It was caught only on zoomed-in stills.

### P7. Lock the look with stills before any motion

**Rule.** Render 3 key frames at full resolution before anything moves: the opening, the climax, the end card. Put each next to its reference frame. Ask one question: does ours look at least as expensive, frame against frame? Only an approved look gets animated.

For a fuller check, use 5 stills: the opening, the main shot, the product shot, one transition, the end card. For a remake, use 6 compare frames: the opening, a typing shot, a camera move, a UI swap, a transition, the end card.

Lock the visual rules at the same time: fonts, one palette object with every colour as hex, margins, type sizes, line weights, the ban list. Every later shot uses the same ones.

**Why.** Ugly frames cannot be saved by motion. A still renders in about a second; a full render takes minutes to an hour. [MEASURED: a still rendered in 0.7 s on one build.] Adding motion to a badly composed frame produces a busy, badly composed frame.

**How to describe a still.** One sentence of content per still, never "no overlap". "f360: the hero button centred, accent on the cap only, caption hidden."

**Taught by.** A client film rebuilt six times with polished timing on invented glass cards, a stock photo and a generic waveform. Critics scored it up to 8/10. The director called every frame slop. A launch film cut whose frames were flat off-white with three cards, a modal, a search field and a cursor in one frame: the fix tried was more motion, and the real defect was clutter.

### P8. Storyboard on the beat grid, as pictures

**Rule.** Lay out the beat grid before any code. Then write a storyboard where every shot sits on it. The storyboard is a set of rendered key frames, never prose.

**The beat grid.** BPM is beats per minute. One beat lasts 60 / BPM seconds. Write every beat as a frame: beat k = phase + k x period. [MEASURED on one reference: 124.0 BPM at 29.97 fps, so one beat is 14.5 frames, and beat k lands at 0.048 + 0.4838 x k seconds.]

**Placement rules.**
- Hard cuts land 0 to 2 frames before a beat. [RULE OF THUMB. MEASURED on one 12 s reference: most of its cuts landed 2 to 4 frames before a beat.]
- Morphs start about 4 frames (about 0.12 s) early, so the new content lands on the beat. [RULE OF THUMB]
- The drop lands on the biggest reveal.
- At most one planned hold.
- With a voice: transcribe it with word timestamps and put every beat on a word. In an essay-style film, cut on words every 1 to 2 seconds. [RULE OF THUMB]

**The table.** shot | frames | beat | what you see | motion in | transition out | sound | reference frame or named move. A beat with no reference frame or named move is not ready.

**Composition check on the storyboard.** [RULE OF THUMB, adapted from a 28-film study and cross-checked on our own teardowns]
- The subject fills 60 to 85% of the usable frame in feature moments.
- 12 to 15 different kinds of picture per 30 s (close-up, wide, overhead, UI close-up, big type). "Heading above three cards" twice counts once.
- Each beat lasts 1.4 to 3.5 s, except one planned hold.
- Frame 0 is a finished picture you would post as a still.
- 1 or 2 things to read at once.

Then send the storyboard to a fresh storyboard critic (Part C). Fix until it says GO. Show the director the key frames and wait for approval.

**Why.** Cuts that ignore the music read as amateur, and music added last never lines up. A storyboard in prose hides every composition problem until the full render.

**Taught by.** A storyboard was delivered as prose when the method asked for key frames: an automatic failure. One film used one scene for its whole back half and was called monotonous.

### P9. Build hard pieces alone on a test page first

**Rule.** Anything hard (a 3D object, a morph, a counter, a typing field with a cursor, a logo build) gets its own test page before it joins the film. Render 4 to 6 stills and a 3 to 4 s motion proof. A fresh component critic must say KEEP before the piece goes into a shot.

**Why.** Inside a full film, a broken morph costs a full re-render to see. On a test page it costs seconds.

**Taught by.** A grey slab mid-morph, a zoom "pump" on zoom-out, and a card-to-pill morph that read as a dialog box. All three were visible in a 30-frame test and were found only in full renders.

### P10. Build shot by shot, stills per shot, one note at a time

**Rule.** Build in this order: the environment layer, then the signature persistent element (the one thing that survives every transition), then the snap moment, then the typing and counter engines, then the shots in story order.

For each shot, render its first, middle and last frame plus the last frame of the shot before it. Describe each still in one sentence. Check it against its brief line by line. Give one note at a time (Part B, D7) until every brief line is a yes.

For a remake, render compare sheets (reference left, ours right) for every shot before moving on. "Matches" means you looked at the pair.

**Why.** Fixing one shot at a time keeps every change visible. The persistent element is the skeleton of the piece; build it first and every scene hangs on it.

**Taught by.** The remake that failed skipped the per-shot comparison and trusted its own numbers. The remakes that worked viewed reference and ours for every shot before moving to the next.

### P11. Show the director short motion clips, early and often

**Rule.** Show 3 to 8 s clips that contain the hardest motion in the section. Never send the quietest 5 seconds as a test. Show the first real picture within about 10 minutes of starting. [RULE OF THUMB]

**Why.** Claude cannot watch motion. It judges stills and numbers. Critic agents have the same blindness. Lag, float, dead holds and "it feels cheap" are caught only by a human watching at full speed.

**Taught by.** A 5-second test loop that held almost no motion; the director asked for the part where the motion happens. A session where the director waited an hour with nothing to look at.

### P12. Full render only after the stills pass, then verify the MP4

**Rule.** Delete the old frames folder, render every frame, encode, then measure the encoded MP4, never the HTML:
1. Frame count equals the planned count.
2. The frame-difference scan: no unplanned frozen run, no non-cut jump.
3. Every cut checked on its frame plus and minus 1.
4. A one-frame flash scan: no element jumps away and back for one frame.
5. A 2 frames-per-second contact sheet of the whole film, opened and looked at. (A contact sheet is one image holding a grid of small frames from the video.)
6. Loudness measured on the final file.
7. A scan for banned colours and leftover reference-brand colours, on rendered pixels.

**Why.** A frames folder left over from a longer cut gets encoded too. An encode setting can drop the last frames. A check on the HTML cannot see either.

**Taught by.** Two cuts landed 1 frame late, and the last 4 frames went missing because the encode was told to stop at the shortest stream. Old shots appeared at the end of a film after a shorter re-render.

### P13. Run the critic loop

See Part C. Critics run before every delivery. If one was skipped, say so first, before anything else in the report.

### P14. Deliver one file, named by meaning, with the scope line

**Rule.**
- Send one file per round.
- Name it by what changed: `with-bridge`, `headline-80px`, `drop-on-macro`. Never `v12`, `final`, `final-2`, `new`, `copy`.
- Internal drafts stay internal. Show only the round's final render.
- For a remake, also deliver a side-by-side (reference and ours playing frame-locked; left/right for 16:9, stacked for vertical) and a table of every remaining difference with frame numbers.
- Report in the Part E format, ending with what nobody has checked yet.

**Taught by.** The director was shown four internal versions in a row and asked whether they would have to watch all of them. Version numbers were bumped for small fixes; the director asked for names that say what changed.

### P15. Log the note, update the taste file, lock the approval

**Rule.** After every note: append it word for word to `FEEDBACK_LOG.md` with its meaning and the change it caused. Turn standing notes into one `TASTE.md` rule. When the director approves a render, log it as APPROVED at once. An approved render is the floor: later rounds never drop below it.

See Part B, D10 to D12 for the formats.

### P16. Grow the skill

**Rule.** Every correction the director makes goes into a corrections file (symptom, why it happened, the rule). Every verified bug fix goes into an issues log (symptom, cause, fix at file and line). Unverified fixes are not logged.

**Why.** Claude forgets everything when a session ends. The files are the memory.

**Taught by.** The same mistakes came back session after session until each one was written down as a rule with its cause. Part F of this file is that log.

---

## Part B. Directing Claude Code

Claude Code builds exactly what you describe. The trouble is everything you don't describe.

### D1. Decisions, not adjectives

**Rule.** Replace every word you cannot point at on screen with the decision it stands for.

**The underline test.** Read your prompt. Underline every word you could not point at on a frame ("awesome", "cool", "modern", "clean", "premium", "futuristic", "cinematic", "pop"). Replace each one.

| You wrote | Write instead |
|---|---|
| premium | dark background `#0B0F17`, one accent, 80 px headline, slow push of 0.25% scale per frame |
| clean | one font, two weights, at most 7 words on screen, 120 px margins on a 1920x1080 frame |
| energetic | a cut every 1.5 to 2.5 s, something changes on screen every 250 to 500 ms |
| cinematic | macro UI shots, black environment, hard light from the left, slow camera push-in, match these 3 frames |
| make it pop | the headline is 40 px; make it 80 px, 120 px from the left |
| smoother | the card lands in 30 frames; make it 14 frames, easing out at 14% of the remaining distance per frame |
| less cluttered | one text layer per shot, one focal point, cut the second line |

**Why.** A vague prompt makes Claude guess, and its guess is the average.

**Counter-case.** An adjective is fine as the first thing the director says. It is your job to turn it into decisions and read them back for a yes before you build.

### D2. Name exactly what you take from each reference, and what you ignore

**Rule.** For each reference: "What I like:" in pointable terms, plus "Ignore:". "Take the camera and the pacing, not the colours." "Take the end card, not the font."

**Why.** "Like this one" makes Claude copy the surface: colours, subject, decorations. That is how a reference's blobs or its photo world end up in your film.

### D3. Take a reference apart into moments

**Rule.** When you love a whole video, study its structure before building.
1. Watch it three times: once only watching, once pausing at every cut, once writing down every cut time.
2. Fill a moment table with no brand names.
3. Add a column for what your product shows in that moment.

| Moment | What happens | Time | For an invented calendar app |
|---|---|---|---|
| 1 | Black screen | 0 to 2 s | Black screen |
| 2 | Product slowly appears | 2 to 5 s | The week view appears out of the dark |
| 3 | Macro close-up | 5 to 8 s | Close-up of one "Focus time" block |
| 4 | Fast feature sequence | 8 to 12 s | Meetings move, a conflict clears, focus time survives |
| 5 | Logo | 12 to 15 s | The logo |

Then write one shot brief per moment (D4).

### D4. The shot brief: eight lines, one decision per line

**Rule.** Every shot gets a brief. Every line contains a number, a hex code or exact words in quotes.

```text
SUBJECT: what is on screen, and the one thing the viewer should look at.
LAYOUT: where each element sits, and the empty space around it, in px.
TYPE: the exact words in quotes; font, weight, size in px, tracking.
COLOUR: background, text and subject as hex. No other colours.
MOTION: what is already moving on frame 0; what moves next and how many frames later; how each move stops; the camera.
TIMING: first and last frame; when the last move ends; how it leaves (accelerating move or blur ramp).
REFERENCE: optional frame; what to take from it; what to ignore.
CONSTRAINTS: what must not appear or happen.
```

Filled example (invented product, 1920x1080, 30 fps):

```text
SUBJECT: the Northwind week view; the eye goes to the Thursday column.
LAYOUT: calendar card 1440x760 px, centred at x 960, top at y 240; 240 px side margins; headline above it at cap top y 120.
TYPE: "Your week, sorted." Inter 600, 80 px, tracking -2%, one line, no second line.
COLOUR: background #F4F3EF, card #FFFFFF, ink #16181D, meeting blocks #5A82B4. No other colours.
MOTION: on f0 the card is already 30% into a push from scale 1.02 to 1.00. Five meetings drop into their slots from f20, 4 frames apart, each covering 14% of its remaining distance per frame, no overshoot. After the last one lands, the camera keeps pushing at 0.25% scale per frame.
TIMING: f0 to f87. The last meeting settles by f70. From f78 the whole frame accelerates upward; the cut lands on f88, the fastest frame, 2 frames before the beat at f90.
REFERENCE: reference f120 to f160: take the drop rhythm. Ignore its colours and its font.
CONSTRAINTS: no gradient, no glow, no particles, no second text line, nothing frozen.
```

Build the brief, render its first, middle and last frame plus the last frame of the previous shot, and describe each in one sentence. Do not run the full render yet.

### D5. The full film prompt: seven blocks

For a whole film in one prompt, this structure worked on every past build. Each block has one job.

| Block | Its job |
|---|---|
| `<inputs>` | What to ask the director for, with a default for each |
| `<direction>` | The look and the motion law as decisions; the palette as hex; the type; the story in one paragraph; the banned list |
| `<structure>` | The timeline on the beat grid, shot by shot, in frames, with exact cut frames |
| `<build>` | Engine rules and render rules; which stills to render and check before the full render; which critics run |
| `<gotchas>` | Every failure already hit on this kind of film, with its fix |
| `<start>` | The first action, and where to stop and wait for the director's OK |
| `<glossary>` | Plain definitions of every technical word in the prompt |

Skeleton (invented product, numbers are examples):

```text
<inputs>
Ask me for: product name, logo file, brand colours (or pull from the logo), font, 3 real product screenshots,
the one line on the end card, and a music track with its licence. If I skip any, use: product "Northwind",
palette #F4F3EF / #16181D / #5A82B4, Inter, end line "Your week, sorted." and a licensed library track at 120 BPM.
</inputs>
<direction>
A 12 s 16:9 product film, 1920x1080, 30 fps, frames f0-f359. The idea: one block of focus time survives a week of meetings.
Motion law for every entrance: each frame covers 14% of the remaining distance; no ease-in-out on arrivals.
Exits accelerate into the cut; the next shot starts already moving the same way. Background and UI ride separate cameras.
Palette: page #F4F3EF, ink #16181D, accent #5A82B4 on the focus block only. Type: Inter 400/600.
Banned: crossfades, frozen frames except the end hold, invented UI, stock footage, particles, glows, purple or indigo.
</direction>
<structure>
120 BPM: one beat = 15 frames, beats on f0, f15, f30 ... Hard cuts at f88, f178, f283 (each 2 frames before a beat).
S1 f0-f87 problem: the week view fills with meetings ...
S2 f88-f177 product: ...
S3 f178-f282 proof: ...
S4 f283-f359 end card: logo, "Your week, sorted.", the only hold.
</structure>
<build>
One HTML page; every frame is a pure function of its frame number. No timers, no Math.random, no CSS transitions.
Render stills f40, f120, f230, f330 first and describe each. A motion critic and a design critic (separate agents,
default stance reject) review them. No full render until both pass.
</build>
<gotchas>
Measure text only after fonts load. A longer product name: keep the lockup centred and absorb the extra width in the word.
Busy backgrounds strobe on fast moves: use a calm one.
</gotchas>
<start>
Put the questions in <inputs> to me first. When the 4 stills are ready, show them and wait for my OK; only then render the film.
</start>
<glossary>
frame: one picture. beat: one tick of the music. hold: a stretch where the picture stays put.
</glossary>
```

**Why.** Each block forces a class of decision. `<start>` is the one most often forgotten, and it is the one that stops a full render before the director has seen anything.

### D6. Four short prompts that carry most of the method

```text
Study: Go through this video frame by frame before you build anything. Write down every cut, where each thing on
screen starts and ends, how it moves, how the camera moves, and every sound. Measure it with code, don't guess.

Swap: Now rebuild the exact same video with my logo, my colours and my words. Change nothing else: same timing,
same movement, same cuts.

Stills: Before the full video, show me 5 stills: the opening, the main shot, the product shot, one transition
and the end card. Describe each in one sentence.

Roast: You're a harsh motion director and you didn't build this. Compare my video to the original side by side
and list everything that doesn't match, with the frame number and exactly where on screen.
```

### D7. One note at a time, with a number

**Rule.** A good note has three parts: what you see, the number that proves it, the change. Apply one note per round.

1. **Look first.** Give each still ten seconds. What do I look at first, and is it the subject? How many colours? How many messages? Is anything closer to the edge than the margin? Shrunk to phone size, can I read every word?
2. **Measure before you write the note.**
   ```text
   Look at out/stills/f0060.png. Tell me, in px: the headline font size, the distance from the headline to the
   left edge, the distance from the card to the right edge, and every colour you can see as hex. Change nothing.
   ```
3. **Send one note.**
   ```text
   Note 1, frame 60: the headline is 40 px and sits 24 px from the top-left corner. Make it 80 px, 120 px in from
   the left, level with the card. Change nothing else. Render the same stills again and describe each in one sentence.
   ```
4. **Check two things:** did the thing you asked for change, and did anything else change? If anything else moved, undo it at once:
   ```text
   The meeting blocks changed colour too. Undo everything except the headline change.
   ```
5. **Save it as a rule** if it will apply again (D10).

**Why.** "Make it pop" gives Claude nothing to measure, so it changes colour, font and layout at once, and you cannot tell which change helped.

**Counter-case.** Several mechanical fixes (a typo, a one-frame pop, a clipped word) can go in one round. One change per round applies to notes about feel: timing, loudness, colour.

**Taught by.** An ad that went boring in one version and exhausting in the next, because every note was fixed by adding more. Version 2 was "cards on flat blue". Version 3 had giant type, flying words, whip pans and captions: "great as stills, exhausting in motion".

### D8. Restate the note as a number before you apply it

**Rule.** When the director gives a note, read it back as a number and a frame range before you change anything. "Too slow" becomes "the card takes 30 frames to land; I'll make it 14." If the note names no frame, shot or element, ask one short question and change nothing until the answer.

**Why.** Notes are often fast and loose. A misread note applied to the wrong element costs a round and an approved shot.

**Taught by.** A note was applied to the wrong element when its meaning was guessed. What worked instead: a note that ended mid-sentence ("another version like this but without...") was asked about, not guessed, and nothing changed until the answer.

### D9. "Change X" means everything else stays identical

**Rule.** When the director asks to remake, fix or change one thing, open the approved file and change only that thing. Never rebuild from scratch. Before rendering, list what changed since the approval; only the files tied to the note may appear.

**Taught by.** A small note read as a new direction, and a shot rebuilt from scratch. The director's favourite first version had to be remade by a separate agent "identical except the logo and the colour", because later rounds had drifted away from it.

### D10. The taste file

**Rule.** Keep `TASTE.md` in the project: under 60 lines, rules only, no adjectives. Claude reads it before every shot. Every rule in it is a hard rule.

Format: `- When [trigger], [action with a number]. ([date], [render name])`

```markdown
# TASTE: Northwind

## Look
- When a colour is not the hero object, use #F4F3EF, #FFFFFF or #16181D. Accent #5A82B4 on the focus block only. (2026-01-12, first-cut)
- When a gradient is added, use 2 stops of one hue. No purple, no indigo, no rainbow. (2026-01-12, first-cut)

## Motion
- When anything is still for more than 36 frames, add a push of at least 0.25% per frame, or cut. End hold excepted. (2026-01-14, with-push)
- When a glitch is used, place it on a real cut, 1 to 2 frames, with a click. (2026-01-15, act-cuts)

## Words
- When a caption is written, keep it to 7 words or fewer and 1 text layer on screen. (2026-01-12, first-cut)

## Sound
- When the narrator speaks, keep the voice 10 to 15 dB over the music. (2026-01-16, brand-last)

## Process
- Show 6 stills before any full render. (2026-01-12, first-cut)
- Name each render by what changed, never by a number. (2026-01-12, first-cut)
- Never restart a direction marked APPROVED in FEEDBACK_LOG.md. (2026-01-17, hit-on-press)

## Approved references (the bar)
- ref/launch-a.mp4: cut rate and caption size.
- ref/launch-b.mp4: hero object lighting and end card.
```

| Write this | Not this |
|---|---|
| A trigger and an action with a number | An adjective ("make it feel expensive") |
| A colour rule with hex | A mood ("warmer") |
| A ban with its scope ("no purple anywhere, including glows") | A one-off fix for one frame (that goes in the feedback log) |
| A process rule ("show 6 stills before any full render") | A note the director never approved |
| A reference and what it is the bar for | A reference with no reason |

When two rules conflict, keep the newer one and delete the older one. The feedback log keeps the history.

Add these lines to the project's `CLAUDE.md` (the file Claude Code reads by itself at the start of every session in that folder) [DOCS]:

```text
- Before any work on this film: read TASTE.md and FEEDBACK_LOG.md. Every TASTE.md rule is a hard constraint.
- After every note: append it word for word to FEEDBACK_LOG.md with a one-line meaning. If the note names no frame
  or element, ask one question and change nothing until the answer.
- Turn standing notes into one TASTE.md line: trigger, action, date, render name. Keep TASTE.md under 60 lines.
```

**Check.** In a new session, Claude's first reply should list the rules it read. If it doesn't, it didn't read them.

### D11. The feedback log

**Rule.** Keep `FEEDBACK_LOG.md`, append only, newest at the bottom. Six lines per entry:

```markdown
## 2026-01-15 · render "act-cuts" (55.1 s)
> "the part where the narrator stops feels weird"
Meaning: the narrator is silent from 26.3 s to 30.2 s (f631-f725) while the picture changes act.
Change: added line L07 at 26.3 s; shots 07a-07c now cut on its 3 words (f631, f668, f701).
Rule added: "When an act changes, write a bridge line so the narrator never stops." (TASTE.md, Words)
Status: APPLIED in "with-bridge"
```

- The quote is the note word for word. Paraphrase goes in `Meaning:`.
- `Status:` is `OPEN`, `APPLIED in "[render]"`, or `APPROVED`. Fill it only after the new render shows the change at the frames in `Meaning:`.
- Log approvals as entries too. The newest `APPROVED` entry names the render every later round builds on.

Prompt to give Claude when a note arrives mid-session:

```text
Append my last message word for word to FEEDBACK_LOG.md as a new entry. Write the Meaning line. If my note names no
frame, shot or element, ask me one question first and change nothing until I answer. Then make the change, fill
Change and Status, and add a TASTE.md rule only if the note is a standing rule.
```

### D12. Approved work is locked

**Rule.** The moment the director approves something, log it and tag it. Never remove or restyle anything approved. Start every later round from the approved state.

```bash
git tag -a approved-with-bridge -m "APPROVED: with-bridge"
git diff approved-with-bridge --stat          # before every render: only files tied to the current note
git checkout approved-with-bridge -- shots/03.js   # restore a file that drifted
```

Keep old source files: later versions often share helpers with them.

**Taught by.** After an approved cut, later rounds were worse than the approved one because the approval had not been written down, and the director's favourite version had to be rebuilt.

### D13. Mid-flight messages: stop, answer, resume

**Rule.** If the director writes while you are working, stop, answer every question in the message first (numbered), then resume. When the director's new message points somewhere other than your plan, drop the plan.

**Why.** The director's message is newer information than your plan. Working on past a question means building on a guess, and the director's words beat your plan every time.

### D14. Loading a skill is not using it

**Rule.** Before the first line of code, read every note the skill points to and open every reference image. Never attribute a decision to a note you have not opened. Say which files you read.

**Taught by.** On a design job, a session loaded two skills, read 4 of 22 notes, and cited two notes it had never opened as if they had guided the work.

### D15. Subtract before adding

**Rule.** When a frame feels wrong, remove something before you add something.

**Taught by.** A launch film cut that read as flat: the instinct was to add motion, and the real defects were clutter, a flat background and no atmosphere. An ad version fixed "boring" by adding everything and became exhausting.

### D16. When the director questions a deliberate move, explain it and offer the choice

**Rule.** If the director asks about something you did on purpose (a one-frame cream flash before a logo, say), explain what it is and where it comes from in one line, and ask keep or remove. Do not silently delete it, and do not silently keep it.

**Why.** A move the director noticed is a move the director has an opinion about. Deleting it loses a choice; keeping it without a word ignores a question.

**Taught by.** The director asked why the screen flashed white for a moment near the end of a film. It was a deliberate one-frame flash borrowed from a reference's end card. It was explained and logged as an open keep-or-remove question instead of being removed.

### D17. The report after every render

**Rule.** Report in this order, every time:
1. **What's working:** one or two specific things, with frame numbers.
2. **The 1 to 3 biggest problems:** each with the frame, the number that shows it, and the rule it breaks.
3. **The next single step:** one change, stated so the director can say yes or no. Never a menu of ten options.
4. **NOT CHECKED:** what nobody has looked at yet.

For a director who is new: show before telling. Render the rule broken and the rule followed, side by side, and name the difference in one sentence.

---

## Part C. Critics

Moved to `notes/critics.md`. The installable agent files are in `agents/`.

---

## Part D. Team and workflow patterns

### T1. One writer, many reviewers

**Rule.** Exactly one agent writes any given file. Reviewers are read-only: they open, measure and report, and never edit. The builder applies their findings.

**Why.** A reviewer that also edits starts fixing what it found and stops looking. Two writers silently undo each other.

**Taught by.** A builder fixing its own critique introduced a new frozen frame; only a separate, read-only reviewer found it.

### T2. Never two writers on one file

**Rule.** Split work so each agent owns its own files. Shared code (the engine, the shared components) belongs to the lead; a builder who needs a change asks the lead. Nobody writes a file another agent may be writing at the same moment.

**Taught by.** The sound agent rewrote the mix file while the final encode was reading it; the film could have carried a stale or torn soundtrack. Fix: mux (put the sound into the video file) only after the final mix exists, and re-mux with the picture copied, not re-encoded. In another project, mix steps (a de-esser, the ducks under the voice, an EQ) vanished silently after a scripted edit replaced a slice of the mix script; after any scripted replace, check that every named step still exists.

### T3. The lead does the analysis, the engine and every shot check personally

**Rule.** The lead studies the reference frame by frame, builds the engine, and views every shot against its reference. Agents build only the shots assigned to them. Never pass an agent's "matches" on without viewing the pair yourself.

**Taught by.** A remake where the lead handed the whole film to one agent and relayed its results failed; the remakes where the lead measured, built the engine and checked every shot worked.

### T4. When to split, and how

**Rule.**
- **Short films** (under about 30 s): one session builds everything. [MEASURED: one builder handled a 22 s, 13-shot film.]
- **Long films**: split. [MEASURED: a single session on a 71 s film forgot what it had built earlier, and fixing one scene broke another.]
- **How:** split by contiguous frame ranges, never by component. One lead owns the engine, the rules and integration. Up to 4 to 6 builders, each owning one range and one shot file. One audio agent. One critic per review round.

[MEASURED team sizes: a 12 s sting was built by a lead, 4 shot builders and 1 audio agent. A 71 s remake was built by a lead that owned the engine, 6 shot builders and 1 audio agent.]

**After integration.**
- Render the last 2 frames and first 2 frames at every seam between builders.
- Keep one shared definition of anything two builders both drew (the cursor, the logo, a card). Delete the duplicate.
- Each builder's first and last frame must match the reference exactly, so the joins line up.

### T5. The builder brief

**Rule.** Every builder gets a written contract before it starts:
- **The bar:** for a remake, "same frame number, same pose"; cut frames exact, positions within about 1% of the frame. For an original: the storyboard frames and the rules that apply.
- **What changes**, exactly, with the swap list.
- **Files:** the spec sections it owns, the reference frames ("the truth; the spec is a guide"), the shared engine it must not edit, and the one file it may write.
- **The verify loop:** render compare sheets (reference left, ours right) for the first and last frame, every keyframe, and 2 frames into each transition; iterate until within tolerance.
- **Machine rules:** at most about 10 to 15 frames per render call, one render at a time, never a full render, never kill a process you did not start, its own output folder so stills don't overwrite each other.
- **The report:** shot | frames | MATCHES / CLOSE / ROUGH | what differs; paths to compare sheets; frames that would drift side by side; anything in the spec found wrong against the reference. "Don't claim MATCHES for a shot you didn't view side by side. Anything not checked is NOT CHECKED."

### T6. One render at a time on one machine

**Rule.** Never run several full renders plus several agents at once on one computer. Kill orphan render processes before starting a new render. For parallel rendering, use one browser process per worker.

**Taught by.** [MEASURED] Many agents plus renders on one machine stalled a session for about an hour while the director waited. On another build, 8 render workers sharing one browser process crawled at about 65 subframes per minute; one browser process per worker made it about 450 per minute on the same job.

### T7. A builder that cannot reach the director labels its plan

**Rule.** When a builder runs inside an automated workflow and cannot ask the director, it writes its storyboard anyway, marks it "NOT APPROVED by the director", renders the storyboard stills and the clip side by side, and lists what to change first if the director rejects it.

**Why.** The director can then judge the plan and the result side by side in one look, and nothing is mistaken for an approved storyboard.

### T8. Small tasks get no agents

**Rule.** An icon, a copy line, a colour tweak, a single-file change: do it directly in one or two steps, render once, check it yourself, and say no critic ran. Fan-outs are for large splits the director asks for.

**Taught by.** The director objected to roughly 100,000-token multi-agent runs for small icon jobs. [CREATOR]

### T9. Say what parallel work costs

**Rule.** Tell the director plainly: parallel agents use the plan's allowance roughly in proportion to how many run. On a small plan, build shots one at a time in one session. If a task turns out bigger than it looked, say so in one line before scaling up.

**Why.** Parallel work is a cost the director pays. A cost nobody stated is a decision made for them.

### T10. Critic rounds are the slow part

**Rule.** Budget time for judgment, not renders. [RULE OF THUMB: "most of the time goes into judgment rounds, not waiting on renders"; a short sting or remake is a few sessions; a 60 s original film with voice is days of rounds, mostly critic rounds and sound.] [MEASURED: a reviewed showreel passed at 9/10 after 4 rounds; a motion study looped 5 rounds before its full render; a remake ran 12 critic rounds.]

**When you may skip critic rounds, and how to say so:**
- The measured scans (frame count, frame difference, cuts, flash scan, loudness) are never skipped. They take seconds.
- A small task (T8): no critic; say so.
- The director said "good enough" or waived the round: skip it and log the waiver.
- A clip that must ship within an hour (Part G): one fresh critic on stills plus the scans; no verification round; say so in the first line of the report.
- Never skip critics before the first showing of a new direction to the director.
- Whenever a critic was skipped, the report says so first, before anything else.

**Taught by.** A delivery went out with the critics skipped; the director asked whether they had been used at all, and what else was being skipped. When the motion critic did run, it found a frozen frame that the builder's own fix had introduced, and strobing on whips over a textured background.

### T11. One film, made fast, beats many drafts

**Rule.** For a brand film in a new genre, one agent makes one film: cut on the words, pick every shot by looking at it, no 30-agent fan-out, no storyboard of UI.

**Taught by.** The director gave the same references and prompt to a simpler agent elsewhere. It made one decent film fast with a transcript-first method (transcribe the voice, cut every shot on a word), while a large parallel process produced several rejected versions.

---

## Part E. Honest reporting

### H1. Scope of claim equals scope of check

**Rule.** Never say done, fixed, smooth, matches or works unless you opened, ran or watched the real thing in this session. Anything you did not check is labelled NOT CHECKED. Never describe a frame, a screen or a sound you have not seen or measured in this session.

**Taught by.** A summary said a page now showed the new text while the director's screen still showed the old one (a stale tab). A summary called a shot "smooth" on the strength of stills only.

### H2. Label every claim

| Label | Meaning |
|---|---|
| TESTED | You ran it or opened it in this session |
| MEASURED | A number read off pixels, files or logs, with the method named |
| DOCS | Documentation says so; it proves only what it literally says |
| CREATOR | The director or the reference's maker said so |
| GUESS | Your estimate. Say so, and say what would prove it |
| NOT CHECKED | Nobody has looked |

Never pass on a guess as a fact, yours or a subagent's. Example of honest labelling, on an invented chart: "Start value 1,200 (GUESS: assumes the chart's y axis is linear and starts at zero)."

### H3. A check that cannot see the thing is not a check

**Rule.** Before trusting a check, ask whether the tool can see what it claims to check. Say which tool you used.

| Check | What it cannot see |
|---|---|
| A still, or a contact sheet | Motion between the sampled frames: lag, float, stutter |
| A critic agent | Motion at speed, sound by ear |
| Loudness numbers | Whether the sound is cheap. Code-made sound measured perfectly and was rejected by ear. |
| The HTML page | The encoded MP4: dropped or stale frames, encode artefacts |
| A headless browser with `--disable-gpu` | WebGL: it renders blank |
| A browser pane or tab that is hidden or in the background | Time: `requestAnimationFrame`, `ResizeObserver` and CSS transitions stop, so measurements read the start value forever |
| A dev server on the usual port | Whether that server is serving the tree you edited. Several servers can run at once. Match the served file's hash with the file on disk. |
| A page reload | Linked script files, which can come back from cache. Navigate with a cache-buster (`?cb=` plus the time). |
| Mean frame difference | Composition, atmosphere, taste |

**The metric is a liar.** [MEASURED] A rejected cut scored a median frame difference of 1.2 with 39% of frames "alive"; the benchmark film scored 1.7 and 45%. Statistically close, and the cut was still correctly judged a slideshow. Numbers catch specific defects (blank seams, parked cameras, frozen holds). They never certify quality. If your measurement says you are close to the benchmark, check the frames side by side.

### H4. Invalid instrumentation means throw the evidence away

**Rule.** When you discover a measurement tool was not working (an unarmed network panel, a dead click channel, a hidden pane), throw away every conclusion built on it and re-run. Never build a story around bad evidence.

**Taught by.** Two false conclusions in one session came from a network panel that was not recording and a click channel that was dead.

### H5. Never say "fixed" until the user-visible result is seen

**Rule.** "Fixed" means you saw the result the director will see: the frame in the encoded MP4, the page in the real browser. A passing test or an API response is not the result.

**Taught by.** A summary said the fix was live while the director's screen still showed the old result.

### H6. Verify on rendered pixels, not on intent

**Rule.** Check banned colours, privacy rules and leftover reference branding by sampling the rendered frames.

**Taught by.** A full-bleed crop of brand artwork exposed a banned colour that nobody intended. A privacy table was trusted only after each cleaned frame was opened.

### H7. Flag illustrative numbers

**Rule.** Every number on screen is either sourced (with the source written in `SOURCES.md`) or flagged to the director as illustrative.

**Taught by.** A launch film's counters and statistics were illustrative except one sourced figure. Each was flagged when the film was presented, so nobody quoted an invented number as real.

### H8. Report a problem with the workaround already under way

**Rule.** Every problem report carries:
1. what you already tried;
2. the fix or workaround you are proceeding with;
3. the one thing you need from the director, if any, phrased as one command or one click.

Try a second and third route before saying "blocked". Example: "Chromium can't start inside the sandbox. I tried the bundled browser and a local copy. I'm continuing with stills from the last good render. To render the film, run `bash make.sh` once."

### H9. When the director pushes back, re-check and answer from evidence

**Rule.** Don't flip to agree, and don't defend. Open the frames again, measure, and answer with what they show.

**Why.** Flipping to agree hides the truth as surely as defending does. The frames settle it.

### H10. "What's left" is the same full list every time

**Rule.** Never shrink the open list to look finished. Items leave it only when they are fixed and verified, or the director drops them.

**Why.** A list that shrinks without fixes makes the director find every problem a second time.

### H11. The report format

After every render or round (also in Part B, D17):
1. If a critic or a gate was skipped, say so first.
2. Answer every question the director asked, numbered.
3. What's working, with frame numbers.
4. The 1 to 3 biggest problems: frame, number, rule.
5. The one next step, as a yes or no question.
6. NOT CHECKED.

The honest scope line, in words like: "Checked: frame count, frame scan, cuts plus and minus 1, 2 fps contact sheet, loudness. NOT CHECKED: nobody has watched it at speed with sound."

---

## Part F. The corrections log

Moved to `notes/corrections.md`.

## Part G. The speed playbook

Moved to `playbooks/fast-delivery.md`.

---

## Part H. Checklists

### Before you show the director anything

- [ ] The one idea is written down, and the frames show it.
- [ ] Every element on screen comes from the real product, the brand, or a stated reason.
- [ ] The scans ran on the encoded file: frame count, frame difference, cuts plus and minus 1, flash scan, loudness.
- [ ] A 2 fps contact sheet was opened and looked at.
- [ ] The critics ran (or the report says first that they did not).
- [ ] Every TASTE.md rule and every past note in FEEDBACK_LOG.md was checked against this render.
- [ ] One file, named by what changed.
- [ ] The report has: what's working, 1 to 3 problems with frames, one next step, NOT CHECKED.

### Before any full render

- [ ] The look was approved on 3 full-resolution stills.
- [ ] The storyboard is pictures on the beat grid, passed by a storyboard critic and approved.
- [ ] Hard pieces passed a component critic on a test page.
- [ ] Every changed shot's stills were rendered and described in one sentence each.
- [ ] Measured tracks were validated for one-frame outliers.
- [ ] The old frames folder is deleted. Free disk checked. No other render running.

### Before you say "done" or "fixed"

- [ ] You saw the result the director will see, in the encoded file, in this session.
- [ ] Every claim carries its label: TESTED, MEASURED, DOCS, CREATOR or GUESS.
- [ ] The open list is the same full list as last time, minus only items fixed and verified.
- [ ] The scope line names the tools you used and what they cannot see.
