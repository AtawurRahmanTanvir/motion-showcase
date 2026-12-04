# Example: "How apps are really made" (Fahad + Cloudy)

A finished real series built with this skill. Use it as a reference for how a project
looks after several episodes. Do NOT copy its coordinates or character into a new series.

## Layout
- `char.jpeg` / `char_noeyes.jpeg`: the single reference image (eyes painted out for `Alive.tsx`)
- `project/src/reel/Reel.tsx`: tuned scene, captions, info cards, camera
- `project/src/reel/Alive.tsx`, `eyes.ts`, `hands.ts`: blinking, gaze and hand movement
- `project/make_voice.py`, `make_eye_assets.py`, `render.sh`
- `project/episodes/ep0X.py` and `project/src/reel/ep05.script.ts`: episode scripts
- `series-bible.md`: the numbers and decisions of this series

## Eye / hand extras
- `make_eye_assets.py` (needs `pip install opencv-python-headless numpy`) builds
  `public/char_noeyes.jpeg` and `src/reel/eyes.ts` from the reference image.
- `Alive.tsx` is mounted right after the `char.jpeg` Img in `Reel.tsx` and adds a `medium` shot.
