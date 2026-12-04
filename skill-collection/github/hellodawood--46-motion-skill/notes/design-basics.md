# Design basics for motion

Motion makes a good frame better and a bad frame busier. This file is the design half: how to make each still frame worth pausing on before anything moves. It is section 17 of `notes/craft.md`, kept as its own file because you need it before the storyboard, and the slop list in craft section 18 points here.

How to use it:
- Before the storyboard: read 17.1 to 17.7 once.
- On every still you render: run the one-minute check in 17.8 and write pass, or the one change that fixes it, with a number.
- For a product's UI itself (the screens you rebuild), the sister skill 46-design-skill has the full method (grid, type, colour, icons). This file covers what matters on a video frame.

Labels: MEASURED means read off a real film's pixels with code. RULE OF THUMB means a default that held up across builds, or a ruling the director gave after watching a render. The reference codes (R-BUTTON, R-KEYNOTE and so on) are listed in section 0 of `notes/craft.md`.

---

Most frames that look cheap break one of these rules. None need design training. They need you to decide on purpose instead of letting every choice default to "medium", and to say each decision as a number: "headline 80 px, 120 px margin, accent `#4F8EF7` on the button only". Numbers get followed. "Make it breathe" gets guessed.

### 17.1 Hierarchy
- **Rule.** One thing is clearly seen first, and it is the biggest or most contrasting thing on screen. Everything else lines up to it. (RULE OF THUMB.)
- **Scale contrast.** Put something very big next to something small at least once every few beats: an 80 px headline over a 14 px label, a 6× close-up after a wide. Evenly sized everything looks like a slide deck. (MEASURED, R-KEYNOTE: a cut into a 6× close-up.)
- **Size can carry meaning.** A brag set large (8.4% of frame height), the deflating facts small (4.1 to 5.3%). (MEASURED, R-BILLBOARD.)
- **Weight tracks importance.** Peers are rendered identically (one size, one tone, one baseline). The least important element in a region is never its heaviest. (RULE OF THUMB.)

### 17.2 Contrast
- **The squint test.** Squint at the frame: the thing that matters still stands out. If everything is medium, nothing is seen. Go further than feels comfortable. (RULE OF THUMB.)
- **Small text fails first.** 13 to 16 px card text at 62% opacity on light glass, and 21 px labels at 38% opacity, became about 4 px tall on a phone feed. Raise type size and opacity until it reads at phone size. (MEASURED failure, the 15 s original.)
- **White on white vanishes.** A white element on a white page needs a 1 px edge a few shades darker and a faint shadow, in every frame, including the blurred ones. (MEASURED failure, the sting remake: a white square melted into the page once blur hit it.)
- **Text never sits on busy UI or a photo without help.** Lift it onto clear space, or put it over a bottom gradient at a fixed position at least 20 px clear of any frame or bezel. Captions never cover the focal object. (RULE OF THUMB.)
- **A cut-out subject over a photo stays crisp and opaque.** Blending it into the sky made it look like a ghost. (RULE OF THUMB, the 7.5 s prompt clip.)
- **Near-black transition frames and pale low-contrast key text fail on phones.** (RULE OF THUMB, an open kit's client notes.)

### 17.3 Spacing
- **One margin, kept.** 120 px on a 1920×1080 frame is a safe default. Even gaps. Related things sit close, unrelated things apart. (RULE OF THUMB.)
- **Nothing touches the frame edge or its neighbour** unless a big element clearly bleeds off on purpose. Things that only nearly touch look like mistakes.
- **A heading belongs to what is under it** when the gap above it is about 3× the gap below it. (RULE OF THUMB, from the sister design skill.)
- **The gap between records beats the largest gap inside one.** Measure it. (RULE OF THUMB.)
- **A container ends where its content ends.** No fixed height on a content card; no pushed-down button row inside a tall box. Dead space inside a card reads as "totally different" from the reference. When a block "looks nothing like" a reference, compare the box (its height, where it ends, its padding) before touching type or colour. (MEASURED failure, the sister design skill.)
- **Align to declared edges.** Declare the grid before any markup (left content edge, right value edge, a spacing scale of 4, 8, 12, 16, 24, 32, 48 and nothing else). Shared left edges across headline, image and rows; equal row heights. Viewers notice uneven spacing before anything else. (RULE OF THUMB.)

### 17.4 Typography
- **Classify first: serif, sans or mono, per role.** A premium headline on a dark block is often a serif. Tuning the size of the wrong category never converges. (MEASURED failure, the sister design skill: about 10 rounds lost tuning sans faces against a serif reference.)
- **One family for the piece, one face per role.** A geometric or neo-grotesk sans for display and UI; mono only as the "machine voice" (URLs, file chips, timestamps, scores); a distinct display face at most once, at the pivot. (RULE OF THUMB, every short reference.) Headlines medium weight with only the key word bolded.
- **Two weights.** Regular and medium (or semibold). Not bold everywhere.
- **Size ladder at 1080p** (MEASURED where named):

| Role | Size |
|---|---|
| Headline or caption | 5 to 8% of frame height; statement caps up to 9% (RULE OF THUMB, short references) |
| Display type in a benchmark-level film | 8 to 12% of frame height, allowed to run off the frame edge (RULE OF THUMB, R-BENCH) |
| Hook caption | 60 px, leading 0.88 em (MEASURED, R-BUTTON) |
| Message line | about 75 px (MEASURED, R-BUTTON) |
| End lines | 81 to 86 px, cap 59 to 63 px (MEASURED, R-BUTTON) |
| Kinetic sentence lines | cap 59 to 64 px, font 82 to 89 px, semibold, −0.02 em (MEASURED, R-KEYNOTE) |
| Hero words | up to about 330 px (MEASURED, R-KEYNOTE) |
| Giant number | about 750 px, cap height 50% of frame height (MEASURED, R-BUTTON) |
| Voice captions | 34 to 40 px, weight 600, y 870 to 930 (RULE OF THUMB) |
| Lowercase podcast captions | cap height about 5% of frame height (MEASURED, R-PODCAST) |
| UI text inside the frame | 1.5 to 3% of frame height (RULE OF THUMB) |
| End-card lines | about 4.5% of frame height (RULE OF THUMB) |
| Type in a morph film | at least 6% of frame height (RULE OF THUMB) |

- **Tracking** (the gap between letters): −1% on captions and small text, −2 to −3% at 80 px and above, about −0.02 em on big headings. Default tracking is set for paragraphs and looks loose at video sizes. (MEASURED, R-BUTTON; RULE OF THUMB elsewhere.)
- **At most 7 words on screen, one idea per shot.**
- **Break lines by hand.** No single word alone on the last line. No split compound word. (RULE OF THUMB, critic notes.)
- **Stress a word with weight, not a new colour** (in brand films: weight plus a white glow). The exceptions are colour reveals that drain by the hold (7.3) and one accent word inside an ink line when the accent marks meaning. (RULE OF THUMB.)
- **Measure a reference's font size from cap height**, never guess: font size ≈ cap height ÷ 0.705 for SF-like and Inter-like faces. (MEASURED method, R-STING.) Read the real font family from the live page when you can. A premium page often uses a commercial grotesk; use the closest licensed free match (Geist for a neo-grotesk, Instrument Serif or Fraunces for an editorial serif) and say so.
- **Tabular numerals** for every number that changes.
- **Weight fallbacks are silent.** A missing 500 falls back to 400 and a missing 600 falls up to 700. Check what the family ships before you set a weight. (RULE OF THUMB, the sister design skill.)
- **Font loading.** Load the fonts, then measure. A missing internet connection during render gives the wrong font everywhere.
- **Words in a remake slot** stay within a few characters of the reference's line, so the layout holds (a 54-character line gets a 50 to 56 character line). (RULE OF THUMB.)
- **Spelling and accent are decided once in the brief** and applied to every on-screen word, caption and voice. (RULE OF THUMB: a reference showed one spelling on screen and another in its voice.)

### 17.5 Composition
- **One focal point per frame.** You can draw one circle around where the eye lands. (RULE OF THUMB.)
- **One idea per frame.** If a frame has a grid and a modal and a search field and a cursor, it fails. Pick one and give it the frame. Clutter is the defect that looks like flatness. (RULE OF THUMB, R-BENCH. Failure: our cut had three cards, a modal, a search field and a cursor fighting in one flat grey frame.)
- **The subject fills 60 to 85% of the usable frame in a feature beat.** A small card floating in a big empty field reads as cheap. One planned "tiny thing in a big space" beat is allowed. (RULE OF THUMB, adapted from an open kit's measurements of 28 launch films.)
- **Empty space has a job.** A large empty area is allowed only if it is waiting for something within about 0.5 s, or it is the planned "tiny thing, big space" beat. R-BENCH shows one line of grey type and a spinner alone in a vast field: confident emptiness, once, with a reason. (RULE OF THUMB.)
- **Vary the kind of picture.** Close → wide → overhead → UI → type. Never three wides in a row. Never repeat "heading above three cards". (RULE OF THUMB.)
- **Frame 0 is a finished picture.** It is also the thumbnail. Open it alone and ask whether you would post it as a still. In a remake that opens on a half-entered word, keep it and say so. (RULE OF THUMB.)
- **One or two things to read at a time.**
- **A centred card on a mat, every shot, is slop.** Each shot needs its own composition, plus one caused snap moment. (RULE OF THUMB, director ruling on motion study 01.)
- **Aim:** a film where every frame could be paused and posted as a still.

### 17.6 Colour
- **A small colour world.** A background, one or two shades of one colour, white or near-black text, and one accent used on one thing. Three to five colours in total, all written as hex. (RULE OF THUMB.)
- **The accent marks a meaning.** Success, error, selection, the one primary action, the hero object. Never loaders, dividers, neutral icons or decoration. If everything is the accent, nothing is. Scattered accent is slop; an accent stranded on a single element when several share the meaning is an accident. (RULE OF THUMB, the sister design skill.)
- **No default accent.** Derive it from the brand or the reference, or stay monochrome. (RULE OF THUMB.)
- **Purple-blue gradients and glows are the look most associated with AI-made video.** Our default bans purple, indigo, violet and magenta, and rainbow gradients as brand colour. If your brand owns purple, follow your brand. Steal a violet reference's motion, never its colour. (RULE OF THUMB, director ruling.)
- **Verify colour rules on the rendered frame by pixel**, not by intent. A full-bleed crop of brand artwork exposed a violet the product never shows. An embedded product video carried a violet card. (MEASURED failures.)
- **Keep every colour in one palette object.** For a brand swap in a remake, run one deterministic recolour filter over every rendered element (re-hue by band, keep lightness), so a colour hard-coded in one shot cannot leak the old brand. Photos stay untouched. (RULE OF THUMB, the keynote remake: every warm colour re-hued into one blue family, hue 211, never past about 222.)
- **Colour in a remake.** Sample every colour from the reference's pixels (numpy, name the frame and the box). Thin strokes read lighter than their true fill because of anti-aliasing; sample the darkest 4% of a text region for its ink.
- **Gradients.** Inside content (brand imagery in a card) they are fine. As UI chrome (buttons, bars, page washes) they are not. Never one lit corner with three flat dead corners: either the whole surface moves (a full linear gradient, or 3 to 5 soft radial blobs in related hues over a base of the same family) or use a flat colour. A single soft light source is allowed on a premium surface. (RULE OF THUMB, the sister design skill.)
- **Greys are alpha, not tint, and dark mode is not an inversion.** 64% white on near-black is louder (8.2:1) than 64% black on white (6.7:1). On dark, secondary ink about 56%, tertiary about 36%, hover fill about 9%. (MEASURED, the sister design skill.)
- **Archival can be black and white; the film as a whole carries colour.** (RULE OF THUMB, director ruling: a black-and-white-only storyboard was rejected.)

### 17.7 Consistency
- **Lock the look before shot two:** background, fonts, colours, spacing, line weights, one easing family, one shadow language, one accent, one mark system, one texture. On long films an unlocked look drifts shot by shot: one scene comes back clean, another has three random gradients, or a blue turns purple. (RULE OF THUMB.)
- **One motif, repeated, is identity.** One idea seen everywhere (one light, one line style, one hero object) reads as a brand. Five decorations read as slop. (RULE OF THUMB, the sister design skill.)
- **One stroke vocabulary.** Hairlines stay hairlines; strokes keep their width across shots; a thin line never lands exactly on another edge by accident. (MEASURED failure, the 15 s original: a full-height 1 px hairline sat 1 px from a card's edge and read as a render seam.)
- **When a film borrows motion from one reference and look from another,** every element on screen must already exist in the look references. Copy their functions; do not redraw. (RULE OF THUMB. Failure: the course ad's first version had different agents build different scenes and "looked like three ads glued together".)
- **One world.** The environment comes from the brand's own material: its real page, its real product, its own artwork defocused and drifting with real colour variation, or real photography that belongs to the story. Never an unrelated stock photo. A flat `#FAFAFA` void with clutter was the failure in 17.5; a pure white world works when the UI is oversized, cropped and always moving (R-KEYNOTE runs pure white for the whole film, no gradients, no vignette, no grain). (MEASURED and RULE OF THUMB.)

### 17.8 Check a frame in one minute
Pause any frame. Write pass, or the one change that fixes it, with a number.
1. Hierarchy: what do I see first? Is it the biggest thing?
2. Contrast: squint. Does the important thing still stand out?
3. Spacing: does anything touch the edge or a neighbour by accident?
4. Consistency: does this shot match the one before it?
5. Typography: can I read it out loud in two seconds?
6. Composition: can I draw one circle around where my eye lands?
7. Colour: how many colours? Where is the accent, and is it on one thing?
