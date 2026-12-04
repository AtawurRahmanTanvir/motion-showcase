# Credits, licences, and what is not included

## This repository

Everything in this repository is MIT licensed (see `LICENSE`): the method, the notes, the prompts, the agent files and the code. One script is adapted from another MIT project; its copyright and permission notice is in `THIRD_PARTY_NOTICES.md`. The demos inside the engines (the "Northwind" landing page, its logo, its product clip, the demo dashboard and the demo shots) are invented for this repository. `engines/flyover/demo/clip.webm` is drawn frame by frame by `engines/flyover/demo/make_clip.py` with no third-party footage; delete it and run the script again if you prefer no binary files. All people named in examples (Marlow Reeve, Priya Nair, Bob Carter, Ada Brook) and all money values are invented.

## Ideas and methods we learned from

| Source | What we took | Licence |
|---|---|---|
| [motion-video-kit](https://github.com/echris6/motion-video-kit) by echris6 | The independent critic loop (a fresh critic per round, verification rounds, a ledger, storyboard and component critics, "no bugs is not good"), its measurements of 28 launch films (beat length 1.4 to 3.5 s, subject filling 60 to 85 % of the frame), and several client notes on sound (boomy whooshes, a loudness dip before a drop) and type. One script, `tools/sound/screen_sfx.py`, is adapted from its `scripts/sfx-candidates.py` (notice in `THIRD_PARTY_NOTICES.md`); the rest is ideas rewritten in our own words, with our own failures as the examples | MIT |
| [A free fly-over prompt another creator posted publicly on X](https://x.com/twoclipping/status/2110329502676951367) | The six-part prompt format (inputs, direction, structure, build, gotchas, start), the shape of the fly-over and its starting numbers: the length, frame size and rate, floor colours, phase times, lens, tilt and distance, speed shares, depth-of-field and shadow formulas, texture filtering, subframes, end-card layout and title type. Our prompt (`prompts/flyover-v3.md`) is written from scratch in our own words and order. Our builds added or changed the cruise rule, the lift windows, the pinned logo tiles, every capture fix, the render retry, the checks and all of the sound design; `playbooks/landing-flyover.md` labels each number MEASURED or RULE OF THUMB and its prompt section lists which came from the post | no licence granted; linked, not reproduced |
| 18 reference films (codes R-BUTTON, R-KEYNOTE, R-STING and so on in `notes/craft.md`) | Timing, easing, camera, typing and sound numbers, measured frame by frame with code for study. The films belong to their owners. We name them only by code and never ship their footage, frames, music, words or logos | not redistributed |

## Software the code uses (installed by you, not shipped here)

| Software | Used for | Licence | Link |
|---|---|---|---|
| Playwright (and its Chromium) | Drives the browser that renders every frame | Apache-2.0 (Chromium: BSD-style) | https://playwright.dev |
| Node.js | Runs the render scripts | MIT | https://nodejs.org |
| Python, numpy, Pillow | Every check, scan, mix and encode helper | PSF, BSD-3-Clause, MIT-CMU (HPND) | https://numpy.org, https://python-pillow.org |
| ffmpeg | Encoding and decoding video and audio | LGPL-2.1 or GPL, depending on the build | https://ffmpeg.org |
| faster-whisper (optional) | Word timings for captions | MIT | https://github.com/SYSTRAN/faster-whisper |
| kokoro-onnx (optional) | Runs the Kokoro voice model locally for free voice-over | kokoro-onnx code: MIT; Kokoro-82M model and voices: Apache-2.0 | https://github.com/thewh1teagle/kokoro-onnx |
| ElevenLabs API (optional, paid) | Generated music, effects and voice | Their terms of service; the free tier is non-commercial and needs a credit (as recorded; check the current terms) | https://elevenlabs.io |

## Fonts

No font files are included. The demo pages load Inter, Geist and Instrument Serif from Google Fonts at render time (all three are under the SIL Open Font License). For offline or final renders, install licensed font files yourself and point `@font-face` at them in your film folder. Never commit a font to a public repository unless its licence allows redistribution.

## Free media you may use in your own films (links, not files)

| Source | What it is | Licence notes |
|---|---|---|
| [Mixkit](https://mixkit.co) | Free music and sound effects | Mixkit Stock Music Free License: free for commercial and personal video projects on web and social platforms. Not allowed: TV or radio broadcast, CDs or DVDs, video games, remixing it or putting it in a music-only track, registering it on any rights management service (Content ID or any other), or sharing the file on its own. Mixkit Sound Effects Free License: free commercial use, but you can't redistribute the item on its own, as stock, in a tool or template. That clause is why this skill links to Mixkit files and never ships them. Both checked on 2026-10-15; read the current licence before you publish |
| [Poly Haven](https://polyhaven.com) | Photoscanned 3D models and HDRI lighting | CC0 |
| [Internet Archive, Prelinger Archives](https://archive.org/details/prelinger) | Public-domain archival film for brand films | Check each item's rights statement |
| [Wayback Machine](https://web.archive.org) | Archived web pages for "the old way" scenes | Captures belong to their sites; use small, fair excerpts and say where they came from |

Write every file you use, with its link, its licence and the date you checked, into `audio/SOURCES.md` (sound) or `SOURCES.md` (picture) in your film folder.

## What is NOT included, and why

| Not included | Why |
|---|---|
| Any reference film, its frames, its audio or its words | They belong to their owners. This skill teaches you to measure a reference you are allowed to study, never to redistribute it |
| Brand screenshots, client screens or client films | The skill's numbers came from real projects; their assets stay private. Every example here is invented |
| Audio files of any kind (library tracks, generated music, effects, voices) | Library licences forbid redistributing the files; generated audio carries its plan's terms. The scripts fetch or regenerate them |
| Font files | Most licences forbid redistribution; the free ones load from Google Fonts at render time |
| API keys or tokens | Keys live in your environment (`ELEVENLABS_API_KEY`), never in a file. Every script that calls a paid API refuses to print the key and stays a dry run until `--yes` |
| Rendered films, stills or demo videos | Large, and they would show material we have no right to share. Run the demos to make your own in a few minutes |
| Real money values, account data or customer names from the dashboards the screenshot templates were built on | Private. The playbook's numbers are invented; the method is the same |
