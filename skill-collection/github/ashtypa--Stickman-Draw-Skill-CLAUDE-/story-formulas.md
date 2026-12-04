# Story formulas for stickman shorts

Pick one, write the beats as a table, then build the scene. Every beat = one camera shot + one expression + one caption chunk.

## Beat sheet template
| t (s) | Shot (camera) | Character state | Caption / VO | SFX |
|---|---|---|---|---|
| 0.0 | Wide, slow push-in | smug | "Nobody knew what this button did" | tick |
| 2.9 | CUT macro on prop | — | "until a man found it" | whoosh |
| 5.4 | Prop interaction | — | (silence) | click |
| 6.1 | CUT reaction + shake + flash | shock | BOOM | boom |
| 7.3 | Wide | smug | "it was just confetti" | ding |

## Formulas that work
1. **Forbidden button** — mysterious object, warning, someone presses it, anticlimax or catastrophe. (demo 1)
2. **Overkill** — normal task, absurdly oversized tool (giant gun, giant hammer); the recoil/consequence is the joke. (demo 2)
3. **Expectation vs reality** — confident claim ("fastest in the west") → immediate failure.
4. **Escalating stakes** — same action repeated, each time bigger (3 beats + a twist).
5. **Rival duel** — two characters framed left/right, stare cuts, one tiny reaction decides it.
6. **Fake-out** — sets up a famous trope, subverts it in the last 2 seconds.
7. **Tutorial gone wrong** — "How to X" narration while the visuals do the opposite.
8. **Loop** — last frame matches first frame so the video replays seamlessly.

## Pacing rules
- Hook inside 2 s (a question, a threat, an absurd claim). No logo, no intro.
- A new shot or visual change every 1.5–3 s.
- Caption chunk length ≈ 0.25–0.45 s per word.
- Leave 0.3–0.6 s of silence/stillness before the payoff, then hit it with flash + shake + SFX.
- End on the reaction face, hold 1 s, cut. Don't explain the joke.

## Voice-over options (pick what the machine has)
- `edge-tts` (pip): `edge-tts --voice en-US-GuyNeural --rate=+8% --text "..." --write-media vo/01.mp3`
- macOS: `say -v Daniel -o vo/01.aiff "..."` ; Linux offline: `espeak-ng -w vo/01.wav "..."`
- Any recorded file works. Then run `python3 tools/timing.py script.json` to turn line audio into word timings.
- No VO available? Ship captions + SFX + optional `--music` bed. Say so in the summary.

## Shot recipes (camera keys)
- Establishing: `pos [0,2.2,5.7] look [0,1.6,0.2] fov 38` → slow push to `z 4.6`.
- Macro on prop: `pos [0.6,1.55,3.7] look [0,1.1,1.0] fov 34`.
- Hero/low angle: camera y below the character's eyes, fov 30, prop near lens.
- Reaction: same as establishing but closer; add `cam.shake(t, t+0.6, 0.09)`.
