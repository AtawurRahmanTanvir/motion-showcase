---
name: gem-3d-world
description: "GEM (Generated Epic Motion) - make a vertical 3D world Short in code, the Davin Azhar business-Short look, in two tested styles. warung (Kopdes Short): low-poly toon world with an even ink outline, fast camera, header band, tags, dollhouse dive, bars, night, grey 'on paper' twist. kolam (lele Short): fish-farm world with soft light and shadows, slow camera, title bubble + pill, glass cards that grow row by row (rows, totals, checklists, bars, donut, line chart, dots, price chain), cutaway pond, night, stickers, big sky text; the whole film is driven by story.json on word cues. ONE camera that never cuts, captions with boxed numbers, drawn at 2x (no pixels). One command per step (gem new --style / voice / sound / build / check / snap / render / all) with built-in checks and a 30-second view check that names any truck, tree or roof at the lens or over the shot. Tested 2026-10-31: warung 35 s; kolam 2m 16s full film, -14.0 LUFS, camera moving 100% of seconds. Use for '3D Short', 'low-poly 3D explainer', 'Davin Azhar style', business breakdown Shorts."
---

# GEM: 3D world Shorts

Learned with REVA from two Davin Azhar Shorts (studies: `workspace\reva\davin-kopdes\recipe.md`, `workspace\reva\davin-lele`).
Tested films: `workspace\videos\warung-lintas` (style warung, 35 s) and `workspace\videos\nila-terpal` (style kolam, 2m 16s full film).

| Style | Look | Camera | Overlays | Edit |
|---|---|---|---|---|
| `warung` | toon, ink outline, no shadows | fast (ref 8.9 per 0.1 s) | header band, number row, pill, tags | `src\film.html` (KEYS, tags) + `build_film.py` cues |
| `kolam` | soft light + sun shadows, no outline | slow (ref 2.1) | bubble title, pill, cards, stickers, big text, tags | `story.json` only, for most changes |

## Quick start

```
set GEM=%USERPROFILE%\.kiro\crew\skills\gem-3d-world\tools\gem.cmd
%GEM% new my-short --style kolam      or --style warung (default): copy the tested template into workspace\videos\my-short
  edit script.json          your words: one segment per beat, numbers as digits ("20 juta"), keep "trim": true
  %GEM% voice my-short      voice first: the cues need its word times
  kolam:  edit story.json   camera keys, titles, cards, stickers, tags on word cues  (see "Style kolam")
  warung: edit src\film.html KEYS, tags, 7 titles, card rows; and build_film.py sound cues  (see "Make it yours")
%GEM% check my-short        after every KEYS edit: steps the whole film in headless Edge (~5 s, no render)
%GEM% snap my-short --at 7.9,14.6,21.2      quick stills while you edit (40 s, no render)
%GEM% all my-short          voice -> sound -> build -> render -> CHECKS
```
`gem render` runs the view check first, then ends with a CHECKS table (loudness, peak, camera moving, longest still,
motion speed, sounds a minute, view clear) and writes `renders\_watch.jpg` (1 frame a second).
Watch that sheet end to end before you show anyone: the checks catch what they measure, not everything.

## Needs

| Need | Why |
|---|---|
| Windows, ffmpeg (`C:\ffmpeg\bin` or on PATH) | encode, loudness, contact sheets |
| Node + `npx hyperframes@0.8.222` | render (needs a GPU; 2m 16s film = 5-14 min) |
| Python 3 + numpy, `pip install edge-tts` | voice (`tts.py`), motion check |
| Microsoft Edge or Chrome | `gem check` runs the film headless |
| `video-automation` skill (same repo) | `tools\tts.py`, `tools\sfx_kit.py`, project files |
| `3d-motion-video` skill (same repo) | `scripts\make_audio.py` (music bed) |
| `reva` skill (repo `Exeloxylade/reva`), optional | `sfx_lab.py` for the "sounds a minute" check; skipped without it |

Install: copy `gem-3d-world` (and the skills above) into `%USERPROFILE%\.kiro\crew\skills\`. Projects go to
`%USERPROFILE%\.kiro\crew\workspace\videos\<name>`. Three.js 0.149 and GSAP 3.15 load from jsDelivr at render time.

## Files

| File | Job |
|---|---|
| `lib\world3d.js` | `window.W3`: renderer with 2x supersampling, ink pass (`outline`), sun shadows (`shadows`, `shadowAt`), ribbons, forest, shop, trucks, people, camera path (`pass` keys, `aim` hook), tags, captions (`karaoke`, `keys`), bars, night lamps, `cues`/`align` (word cues), view check |
| `lib\farm3d.js` | `window.F3` (kolam): tarp pond with cutaway (`setCut`), nila fish + `swim`, houses, palms, mountains, fence, rails, road, lamps, sacks, pickup, car, `follow`, farmer + net, seated diners, table, dish, market stall, restaurant (roof lifts off), kolam pancing, shop houses, particles (`puffs`), `bake` |
| `lib\cards.js` | `window.GC` (kolam): bubble titles, pill, cards with rows, stickers, big sky text; `load(story)` + `update(t)` |
| `templates\warung\` | the 35 s warung film: `film.html`, `build_film.py`, `script.json` |
| `templates\kolam\` | the 2m 16s nila film: `film.html`, `story.json`, `build_film.py` (story -> `assets\story.js` + sounds), `script.json` |
| `tools\gem.py` / `gem.cmd` | the commands above; `gem.json` in a project picks the check ranges of its style |
| `fonts\` | Inter 600/800/900 + JetBrains Mono (OFL) |

## Quality rules (why v1 looked pixelated, and what fixes it)

| v1 problem | Cause | Rule |
|---|---|---|
| Jagged 1 px lines | WebGL lines are always 1 px; no anti-aliasing in the headless renderer | Never draw outlines with `EdgesGeometry` / `LineSegments`. `W3.boot` draws them in an ink pass |
| Stair-step edges | one sample per pixel | `W3.boot({ssaa: 2})`: drawn at 2160x3840, shown at 1080x1920 |
| Outlines thick near, gone far | inverted-hull outlines scale with distance | ink pass finds edges from depth + normals: even width (`line: 2.3` px), fades with the fog |
| Ground flickers far away | texture aliasing | mipmaps + `anisotropy = 16` on ground textures |
| Roads flicker from high up | depth precision | `camera.near = height x 0.06` (`W3.camPath` does it) |
| Trees vanish at the frame edge | InstancedMesh culled by its base sphere | `frustumCulled = false` (`W3.scatter` does it) |

Render cost: 35 s takes about 2 min on this PC (1 m 54 s). The ink pass draws the scene twice; that is expected.

## The look, measured (Kopdes Short, 1080x1920)

| Element | Numbers | Code |
|---|---|---|
| Header band | sky `#e3ecf1` over the top 392 px, fades out by 540 px | `#band` |
| Title | x 50, text 245-292 px, Inter ~58 px weight 760, ink `#1f2730` + one red word `#d32f2f`, numbered "1. ..."; changes with a hard cut on the section's first word (checked frame by frame at 14.3 s and 30.5 s) | `.ttl` |
| Number row | x 50, y ~400-460: number 46 px + grey caps unit 15 px | `.num` |
| Pill | "CONTOH HITUNGAN", amber `#d98a1a`, JetBrains Mono 23 px, right 60, y 408-458, radius 25 | `#pill` |
| Tags | chip: bold caps 21 px + tiny caps 11.5 px; red `#c8323e`, green `#2f9e5e`, dark `#1f2a33`, amber, blue `#2f6fd6`; 2.5 px line to a dot on the 3D point | `W3.Tags` |
| Captions | centre y ~1190-1350, 2 lines, Inter 64 px, white with a 7 px black edge, spoken word yellow `#f7dc3a`; numbers in an orange box `#f26a2e` (lele Short) | `W3.Captions`, class `nb` |
| World | flat colours, no shadows; forest floor `#478440`, clearing `#87b657`, river `#4f9fc9`, roof `#d9502e` with ribs, walls `#f4f1ea`, trim `#c8323e` | `W3.forest`, `W3.shop` |
| Camera | never cuts; moving in 100% of seconds; change per 0.1 s median 8.9 (template: 12.1) | `W3.camPath` |
| Sound | 77 sounds a minute: pops 278-291 Hz, 20-40 ms rise, 7-10 dB under the voice; swells 182-202 Hz; hits 232-296 Hz | `build_film.py` |

## Camera grammar (one take, keyed to words)

Each key is `{t, p: [x,y,z], l: [x,y,z], f: fov}` and `t` is a spoken word: `Wd("modal", "juta") + 0.2`.
The camera slows near each key and never stops (`hold: 0.6`). The template's shots, in order:
low along the road -> crane up over traffic -> swoop to the building -> top view of the land -> dive to the truck ->
dollhouse inside -> push in to the counter -> map (600 m up) -> down to the lunch queue -> orbit the bars ->
fly high over the parked truck -> night, low on the road -> pull up (grey "on paper") -> rise to the end.
- Put the subject in y 520-1180 px: the header covers the top, captions sit at 1190-1350.
- To steer a long move around something, add a fly-through key `{pass: true, p, l}` between two timed keys.
  It gets no slow-down and its time is set so the speed stays even. A timed key there makes the camera slow down,
  then rush (it hit 72 m/s here). `hold: 0.3` on any key slows it less.
- Keep a clear path: add a `keep()` rule in `W3.forest` for every low camera move (tree-free tube of ~13 m).
- Trucks: pick start points so none crosses between the camera and the subject (z(t) = z0 -/+ v t). `gem check` names
  the truck and the second.

## View check (`gem check`, also the first step of `gem render`)

The film's last line `W3.check(renderAt, DUR)` does nothing in a normal render. With `?gemcheck` in the URL
(`gem check` opens it in headless Edge, no GL) it steps the film every 0.1 s and casts 72 rays a frame below the header.
D is the distance to the look-at point. A frame is BAD on:

| Rule | Test | Usual cause -> fix |
|---|---|---|
| lens | anything closer than 2.5 m to the camera | camera through a tree or roof -> `keep()` rule, move the key |
| cover | >= 30% of the middle rays hit something closer than min(0.72 D, D - 4) | a truck parks in the shot -> move its start point or the key |
| sweep | >= 25% of the middle rays hit something in front of the subject that moves faster than 2 frames a second on screen (camera move + turn + its own motion) | a close fly-by or a fast whip -> `{pass: true}` key further out, or retime the moving part |

It prints each bad span with the object's name (`truck`, `parked truck`, `trees`, `shop`, `sign`, `bushes`...;
name your own parts with `.name`). Every frame goes to `renders\_view.json` as `[t, cover, sweep, max speed, lens, D, what]`.
Tune a rule from the URL: `index.html?gemcheck&cover=0.4`.
Tested against the old v2 film: it found the traffic truck at 22.8 s and the parked-truck whip at 26.2 s. It missed
the roof flying past at 16.0 s (only 14% of the middle), which was seen by eye. It does not judge colour, text or
framing either: still watch `_watch.jpg`.

## Style kolam (lele Short): the story file

Measured on the lele Short (1080x1920): sky `#a8c8af`, dirt `#c7b287`, grass `#94bb6c`, tarp `#2a63a6`, water `#38736b`
(cut `#30708e`), mud `#51624f`, rail `#ea8638`, roof `#cd6441`; soft light + shadows, no outline; 76 sounds a minute.
Bubble title x 60, y 252-360, 56 px; card x 70-640, header 64 px, rows 54 px; captions y 1232, 66 px, two words a line.

Everything the viewer reads, and the camera, sits in `story.json`, timed by **cues** on the voice:
`"c2"` segment start, `"c2:panennya"` that word, `"c2:kilo#2"` its 2nd time, `"c2:$"` segment end, `"end"`, plus `"+0.3"`.
`build_film.py` turns cues into seconds (`assets\story.js`), prints any CUE MISS, and makes the sounds from the story
(pop per bubble, card, row, tag and boxed number; hit per total, sticker, big text; swell per camera move > 8 m).

| Key | Holds |
|---|---|
| `cam` | `{at, p, l, f}` timed keys and `{pass: true, p, l}` fly-through keys |
| `bubbles` | `{on, text, small}`: one title at a time (`<b>` = red word) |
| `pill` | the `SIMULASI · ANGKA CONTOH` line under the title |
| `cards` | `{head, badge, color, on, off, rows}`; rows `kv`, `total`, `check` (ok/warn/no), `note`, `bar`, `donut`, `line`, `dots`, `box`, `arrow`, `big`, `list` |
| `stickers` / `big` | tilted red-border stamps; big sky text |
| `tags` | `{t, at, on, off, cls, lift, dx}`; `at` = an anchor name from `ANCHOR` in `film.html` (moving things are functions) |
| `keys` | caption words that get the soft orange box |
| `sfx` | extra sounds `{at, kind}` |

World states (fish jump, net, aerator off, dead fish, cutaway, green water, night, healthy farm, roof off) are short
`R(t, cue, cue)` lines in `film.html`; change their cues there. Camera follows the pickup with the `aim` hook while it drives.

Kolam pitfalls (each one happened):
- edge-tts says "4 meter", "85 persen" as ONE word: cues and captions use `W3.align` (script tokens), so `"c2:85"` still works.
- Fish under a see-through water disk vanished: fish materials are transparent with a higher `renderOrder`, so they draw after the water.
- Faceted fish read as rocks: smooth body, eyes, forked tail.
- Empty pale frames (camera on a bare plaza, pickup off-screen) at 4 s, 65 s, 110 s: `aim` onto the pickup, small plaza, grass patches.
- Tags were pinned to the screen edge when their point left the frame: tags now fade out.
- Camera through trees, palms, a lamp and a sign: no trees in the farm/town box, palms and lamps moved off the camera's road moves.
- The roof and pillars blocked the crowd: the restaurant `roof` group (with pillars) lifts off for the dollhouse shots.

## Make it yours, style warung (what to change in src\film.html)

1. `KEYS`: one key per beat, `t` from the words of YOUR script.
2. The tag list: `{cls, t, s, at, on, off}`; `at` is a 3D point (or a function of t for moving things), `on` a word.
3. The 7 `.ttl` titles and their segment ids in `TB`.
4. The card rows and `ROWS_ON` words; the bars `values` and `line`.
5. The world: road / river curves, `W3.shop({...})` colours, trucks and people.
Change `build_film.py` cues to the same words (swell before each camera move, pop on each tag/title/row, hit on big numbers).

## Pitfalls (each one happened)

- A page rule `.num` hid every number in the captions: caption numbers use class `nb`.
- `shop.at()` / `BARS.top()` before the first frame give local coordinates: call `scene.updateMatrixWorld(true)` first.
- A passing truck filled 3 shots, then a 4th at 22.8 s: `gem check` finds them, then move truck start points.
- The night move swung past the parked truck at 134 degrees a second (v2, 26.2 s): a `{pass: true}` key high and wide fixed it.
- The roof flew back past the lens when the dollhouse closed during the pull-up: close it once the camera is high (`S("far") + 0.1` to `+ 0.7`).
- A title roll put two titles on top of each other for 0.2 s: the reference cuts, so the template cuts.
- The camera flew through a tree twice: clear its path in `keep()`.
- edge-tts adds ~0.7 s of silence per line: `"trim": true` in script.json.
- Night too dark to read: sky `#2b3d60`, sky light >= 0.4, lit windows (`shop.glass.emissiveIntensity`).
- `read_file` on a sheet written seconds ago can say "not found": read it again. On a sheet rewritten under the same
  name it can show the old picture: copy it to a new name first.

## Not built yet

- Presenter face (lele Short): left out on purpose (Ahmad, 2026-10-31: no face needed). The title bubble stands alone.
- Real-footage insert above the 3D model (Kopdes 62-72 s): needs footage you have rights to.
- Gemini voice: the templates use edge-tts `id-ID-ArdiNeural`; swap in a better voice before publishing.
- Kolam camera is busier than the reference: 7.0 change per 0.1 s against 2.1. Fewer, closer keys would slow it.
