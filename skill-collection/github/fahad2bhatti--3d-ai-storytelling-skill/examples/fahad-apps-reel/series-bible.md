# Series Bible (example): "How apps are really made"

## Characters
- **Fahad** (main, speaker `fahad`): shots `wide`, `face`, `medium` (face + hands).
- **Cloudy** (buddy, speaker `buddy`): shot `buddy`.

## Image & coordinates (reference space 1438x2576)
- `IMG_W = 1438`, `IMG_H = 2576`
- `FAHAD_MOUTH = { x: 638, y: 1170 }`, `CLOUD_MOUTH = { x: 505, y: 1962 }`
- The same picture at another resolution works: coordinates scale automatically.

## Safe zones that worked on Instagram (Reel.tsx)
- `SAFE_TOP = 240`, `IG_BOTTOM = 420`, `IG_RIGHT = 130`, `CARD_BOTTOM = 560`
- Title chip `top: 90`, visible for the first ~3 seconds
- `SAFE_DEBUG = true` shows the red zones in Studio; set false before the final render

## Pipeline facts
- Scripts: `episodes/epXX.py` (`TITLE`, `SCRIPT = [dict(speaker, shot, text, card=...)]`)
- `python3 make_voice.py` writes `public/voice/epXX/line_YY.mp3` and registers `src/reel/episodes.ts`
- `bash render.sh N` renders composition `EpNN` to `out/epNN.mp4`
- Episode 5 is written directly as `src/reel/ep05.script.ts`
- Springs: captions/cards `damping 12-16, stiffness 140-220`; camera `damping 20, stiffness 110, mass 0.8`
- Cards: `card=dict(title=..., sub=..., logos=["Flutter","Dart"])`; last line teases the next episode

## History of the project patches (already applied)
- Single-script Reel was converted to multi-episode (`Line`/`Episode` types, `epNum`, voice path per episode, `TitleChip`)
- Eyes made alive: `make_eye_assets.py` then `Alive.tsx` hooked into `Reel.tsx`

## Episode log (titles read from episodes/*.py)
- ep01: "What is an app?"
- ep02: "Where does app data live?"
- ep03: "Publishing on the Play Store"
- ep04: "How Free Apps Make Money"
