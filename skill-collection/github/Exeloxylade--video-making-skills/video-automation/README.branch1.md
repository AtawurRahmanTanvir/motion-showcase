# Branch 1 - Video Making

Code-only video skills for Kiro Crew: every frame is HTML, SVG or Three.js rendered by HyperFrames, timed to the voice,
with real data, real photos and real footage credited on screen. No video editor, no stock templates.

## The branches

| Branch | Where | Job |
|---|---|---|
| 1. Video Making | this repo | makes videos: documentary, charts, maps, 3D explainers, stickman history, AI news |
| GEM (Generated Epic Motion) | this repo, `gem-3d-world/` | makes 3D world Shorts in the Davin Azhar business-Short look |
| 2. REVA | [Exeloxylade/reva](https://github.com/Exeloxylade/reva) | Reverse Engineering Video Anything: studies a reference, measures each technique, writes it back here, or delivers a style file to the app |

Start with `video-automation/SKILL.md`: it picks the format and holds the shared tools and the quality bar (`QUALITY.md`).

## Skills in this repo

| Skill | Makes | Command / key tools | Test film |
|---|---|---|---|
| [`video-automation`](video-automation/SKILL.md) | START HERE: router, shared tools, quality gate | `vm` (new / all / snap / render / review), `tts.py`, `image_hunt.py`, `footage_hunt.py`, `sfx_kit.py` | `indo-crash` |
| [`tscs-finance-explainer`](tscs-finance-explainer/SKILL.md) | finance / news documentary | `tscs.js`, `film.html` + `build_film.py`, `voice-script.js` (Gemini voice) | `indo-crash` |
| [`finance-charts`](finance-charts/SKILL.md) | charts from real numbers | `get_market_data.py` (Yahoo Finance, World Bank), `fchart.js` (D3 draw-on) | `technique-lab/linechart` |
| [`map-video`](map-video/SKILL.md) | satellite map flights, borders, pins | `bake-map.mjs`, `get-area.mjs` | `yogyakarta-spots` |
| [`animated-map`](animated-map/SKILL.md) | simple paper map: zoom, a line, names | Natural Earth + d3-geo recipe | `script-map.mp4` |
| [`3d-explainer-video`](3d-explainer-video/SKILL.md) | 3D how-it-works fly-through | `explain3d.js` | `how-jet-engine-works` |
| [`3d-motion-video`](3d-motion-video/SKILL.md) | 3D intros, music + SFX | `make_audio.py` | `3d-intro-test` |
| [`stickman-history-video`](stickman-history-video/SKILL.md) | stickman history / war | `stick.js`, `world.js` | `stickman-1453` |
| [`ai-news-video`](ai-news-video/SKILL.md) | AI news from real papers | `capture.mjs` (page screenshot + phrase boxes) | `ai-news-test` |
| [`gem-3d-world`](gem-3d-world/SKILL.md) | GEM: 3D world Shorts, styles `warung` and `kolam` | `gem` (new --style / voice / sound / build / check / snap / render / all), `world3d.js`, `farm3d.js`, `cards.js` | `warung-lintas` (35 s), `nila-terpal` (2m 16s) |

Each skill folder has a `SKILL.md` (what it makes, the commands, measured numbers, pitfalls) and its own tools,
templates and fonts. Films are never stored here; they live in `~/.kiro/crew/workspace/videos/<name>`.

## The app engine (Automated Lunch Free)

Not every video is a code film. [Automated Lunch Free](https://github.com/Exeloxylade/Automated-Lunch-Free)
draws the pictures with Google Flow, moves them with a code camera and edits the whole video from a brief.
A **reference style** (`styles/<id>/<id>.style.json`, made and delivered with REVA) wins over the app's preset:
story, voice speed, picture length, shot types, picture rules, drawn words, camera and cuts. `npm run style-check`
says what a style decides; `npm run style-test` draws 8 reference beats next to the reference (pass = 6 of 8).
Funny drawing (low / medium / high) changes how the characters are drawn. `video-automation` section 0 says
which engine to use.

## GEM in one look

| Style | Learned from | Look | Edit |
|---|---|---|---|
| `warung` | Davin Azhar "kopdes" Short | toon world with an even ink outline, fast camera, header band, tags, dollhouse dive, night, grey twist | `src/film.html` |
| `kolam` | Davin Azhar "lele" Short | fish farm, soft light + shadows, slow camera, title bubble, glass cards, cutaway pond, night, stickers | `story.json` (word cues) |

```
gem new my-short --style kolam
gem voice my-short        then edit story.json
gem all my-short          voice, sound, build, view check, render, CHECKS, _watch.jpg
```

## Install

1. Copy the skill folders into `%USERPROFILE%\.kiro\crew\skills\` (keep the folder names).
2. Needs: Windows, ffmpeg (`C:\ffmpeg\bin` or on PATH), Node + `npx hyperframes@0.8.222`, Python 3 with numpy and Pillow,
   `pip install edge-tts yt-dlp`. GEM's `gem check` also needs Microsoft Edge or Chrome.
3. Machine paths for `vm` live in one file: `video-automation/vmkit/paths.py`.
4. REVA (Branch 2) is optional for making films; GEM uses its `sfx_lab.py` for one sound check when it is there.

## Update this repo

From a machine with the skills: `powershell -File video-automation/tools/publish_skills.ps1 -Message "what changed"`.
It copies every skill in its list into a fresh clone (no `node_modules`, caches or files over 20 MB), refuses to publish
anything that looks like a key or token, writes this README, then commits and pushes the `skills` branch.
