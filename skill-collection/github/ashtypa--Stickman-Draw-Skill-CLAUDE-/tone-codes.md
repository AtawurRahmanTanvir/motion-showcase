# Tone codes

A tone code is a tag at the very start of a script line. **No code = neutral.** Codes never appear on screen (the parser strips them);
they steer how the line is *performed*: caption colour, the speaker's face, a sound cue, camera shake.

| Code | Tone | Caption | Speaker face | SFX | Extra | Write it like… |
|---|---|---|---|---|---|---|
| *(none)* | neutral | white | resting face | — | — | plain information, transitions |
| `::01::` | offensive jokes | red | smirk | rimshot | small shake | edgy / dark / roast punchline; blunt, one beat, no hedging |
| `::02::` | humor | yellow | happy | pop | — | regular jokes, absurd literalism, callbacks |
| `::03::` | serious | white CAPS | deadpan | thud | — | facts, stakes, numbers; short declaratives |
| `::04::` | mild | light blue | smile | tick | — | gentle, dry, low-key asides |
| `::05::` | dramatic | orange CAPS | squint | sting | bigger shake | cliffhangers, reveals, the turn |
| `::06::` | wholesome | pink | happy | ding | — | kind, uplifting payoffs |

Add more by editing `engine/lib/tones.js` (`TONES['07'] = {...}`) and the `TONES` map in `tools/parse_script.py`.

## Script line grammar
```
::NN:: [speaker] The line. Wrap *key words* in asterisks to highlight them.   @1.8s
```
- `[speaker]` (optional) → which character wears the tone's face while the line is on screen.
- `@1.8s` (optional) → force the beat's duration, otherwise words ÷ 2.8 per second.
- `@gap=1.0` on its own line → silent visual beat.
- `::DEFAULT=02::` on its own line → default tone for lines with no code (used when the request says e.g. "make it ::02::").
- `# …` comment lines are ignored — use them for source ids: `# src: 3,7`.

## Rules of thumb
- A joke code (`::01::`/`::02::`) works best **right after** a neutral/serious setup line that carries a real fact.
- Alternate: fact (`::03::` or none) → joke → fact → bigger joke. Don't stack more than two joke lines in a row.
- End on the strongest line; the last line is usually a joke (`::02::`/`::01::`), a reveal (`::05::`) or a heart-line (`::06::`).
- A whole-video tone in the request (`/draw-stickman … ::02::`) = default tone; line codes still override.

## `::01::` offensive jokes — what it means and where it stops
`::01::` is for **edgy, dark, crude, roast-style** comedy: blunt punchlines, shock-value absurdity, insults aimed at *ideas, situations,
institutions, the characters, the narrator, or a public figure's documented public conduct*.
It does **not** include: slurs; punchlines whose target is a protected group (race, ethnicity, religion, gender, sexuality, disability,
nationality); harassment of private individuals; sexual content involving minors; mocking real, named victims of tragedies;
invented quotes or accusations about real people. When a request lands there, write the sharpest version that stays on the right side of
that line, and say so in one sentence. Mention that `::01::` content can be age-restricted or demonetised on some platforms.

## From script to screen
```
script.txt --(python3 tools/parse_script.py script.txt > beats.json)--> beats.json
scene.js:  const B = (await (await fetch('/scene/beats.json')).json()).beats;
           ctx.beats(B.map(b => ({ ...b, who: chars[b.who] })));     // captions + SFX + shake from the codes
update():  chars.forEach(c => c.expr('squint'));  const b = ctx.applyTones(t);  if (b?.who) b.who.talk(t, b.t0, b.t1);
```
