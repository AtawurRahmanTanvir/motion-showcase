# QUALITY BAR - read this before making any video

A film that breaks a MUST rule is not finished. Fix it before showing the user.
Numbers in brackets are what `vm review <name>` measures. It exits 1 while any MUST fails. LOOK rows need your eyes on `vm snap`.

## 1. The path (do not improvise)

1. Start from a working film, NEVER a blank page: finance / news -> `vm new <name> --from indo-crash`;
   stickman / 3D / AI-news -> `tools\scaffold.ps1 -Format stickman|3d|news -Name <name>` (copies that format's tested film).
2. Write `script.json`: your own words, one beat per segment, every number taken from data you pulled.
3. Fill `project.json`: voice (Gemini), data, photos, footage, map, flags, sound.
4. `vm all <name>` - stops at photos once: open `assets\_hunt_*.jpg`, pick by eye, set `"pick"`.
5. Edit `src\film.html`: reuse the template's helpers (`card`, `bk`, `stamp`, `count`, `bg`, `ft`, `lt`, `flow`,
   charts). Key every change to a spoken word with `W(segment, word)`. Real footage: section 7. Sound: section 8.
6. `vm build`, `vm check`, `vm snap` - READ every contact sheet against this file.
7. `vm review` until it passes, then show the user the snapshots, then `vm render`.

NEVER: plain text scenes, flat edge-tts voice when Gemini is available, made-up numbers,
old archive footage when recent news footage exists, hand-typed seconds in film.html,
skipping the snapshot review, rendering before the user saw the snapshots.

## 2. Must be in every finance / news film (2-3 min)

| Element | Minimum | Tool |
|---|---|---|
| Animated map opener (line drawn around the country) | 1, first 5-15 s | `map` step / map-video |
| Real news footage (recent, about this story) | 2 clips | `footage` step |
| Full-bleed real footage playing behind a scene (drone / street, 1080p+, one continuous shot) | 2-4 scenes | `tools\footage_hunt.py` (section 7) |
| Real document, zoom + highlight on the key line | 1 | ai-news-video `capture.mjs` |
| Charts from real data, drawn with the voice | 3 | `data` step + `fchart.js` |
| Photo cards (people, buildings, places) | 1 per scene without footage or chart | `photos` step |
| Big numbers counting to the spoken value | 4 | `count()` |
| Notes / stamps pointing at what matters | 1-3 per chart | `bk()`, `stamp()` |
| Chapter slate per part, red wipe in | 1 per part | slate + `wipe` |
| Captions, current word highlighted | whole film | `TSCS.captions` |
| Source line on every real asset | always | `SRC` table |
| Voice with feeling (Gemini storyteller) | whole film | `voice` step |
| Sound: music bed + SOFT kit (swell on ~60% of cuts, pop on chips, hit on stamps) | see section 8 | `sound` step (`sfx_kit.py`) |
| Look: paper + contour lines, one red, brand corner | whole film | `TSCS.topo` |
| Ending that points to the next part | 1 | slate |

Target mix (2-3 min): charts ~30%, photos ~35%, footage ~10%, documents ~10%, map ~5%, slates ~10%.

## 3. Every scene

- At least ONE real thing: photo, footage, document, map or chart.
- At least ONE moving text item: number, note, stamp or title.
- Something new every 1-2 s. Nothing still for more than 4 s [vm review: longest still, share of seconds with change].
- Text-only scene only as a punch line, 3 s or less.

## 4. NOT a slideshow

A slideshow = pages that swap: everything leaves, everything arrives, then it sits still.

| Slideshow (BAD) | Film (GOOD) | Check |
|---|---|---|
| Whole page swaps at once | Elements leave and arrive one by one, on spoken words | [no more than 2 elements appear in the same 0.3 s] |
| Picture sits still between beats | The frame never stops: slow push 3-6%, drift, footage moving, dots flowing | [MUST: nothing still > 4 s; SHOULD: change in >= 85% of seconds - the reference scores 81%, 8 s longest still] |
| Every scene starts with a title | Titles only on chart scenes and new sections; most beats have none | [titles on < 50% of scenes] |
| Bullet lists of text | 1 headline + at most 3 short notes; show the number or keyword, never the sentence being spoken | [< 14 words on screen outside chart labels] |
| Same layout every scene (title top, box middle) | Vary: full-bleed photo, close crop, left/right split, chart, dark night scene | [no 3 scenes in a row with the same layout] |
| Same fade between every scene | Mix: push-through, wipe, zoom into a card that becomes the next scene, match cut on a shape | [>= 3 kinds of transition] |
| Every scene the same length | Rhythm: 2-3 s punches between 8-12 s builds | [scene lengths vary, std dev > 2 s] |
| Flat background, objects floating | Depth: background photo or contour paper, cards with shadow in the middle, notes in front | |
| Chart appears finished | Chart draws on with the voice, then gets notes | |
| Photo is a still rectangle | Photo pops in tilted, then pushes in slowly; can overlap other cards | |
| Scenes do not connect | Carry one thing across a cut: the same card, line, colour or map position | [>= 1 carried element per part] |
| On-screen text = narration | Screen shows what the voice cannot: the number, the face, the document, the shape | |

## 5. Good vs bad, measured

| Rule | Good | Bad | Check |
|---|---|---|---|
| Voice | Gemini, varied pace and pitch | edge-tts reading flat | `timing.json` engine; loudness range > 4 LU |
| Transition sound | warm swell, rise ~0.2 s, ~400 Hz, ~17 dB under the voice, on ~60% of cuts | clicks with 0 ms attack, 1.5-2 kHz brightness, a sound on every cut, 1 s hiss | `reva\scripts\sfx_lab.py events` |
| Footage | one continuous 1080p+ shot, recent, the real place, darkened to ~50 mean luma | cuts inside the clip, tickers, old 480p archive, frozen last frame | `footage_hunt.py` sheets + snapshots |
| Loudness | -14 LUFS +-1, peak <= -1 dBTP | quieter than -16 or clipping | `vm render` prints it |
| Facts | every spoken number = the data file | rounded wrong, invented | script vs `assets\*.json` |
| Photos | recent, sharp, the real subject | old, blurry, wrong place, logo cards | `image_hunt.py` sheet, by eye |
| Captions | readable on light and dark scenes, clear of charts | covering axis labels or footage text | snapshots |
| Credits | source line while an asset is on screen | missing | snapshots |

## 6. Look at real examples

- Good: `videos\indo-crash\renders\indo-crash-v3-share.mp4` (4 full-bleed drone scenes, soft kit),
  `videos\technique-lab\linechart\mine\renders\linechart-share.mp4`
- Older: `indo-crash-v2-share.mp4` (photos only behind dark scenes, clicky swish/tick/thud kit)
- Bad (flat, text-heavy, edge voice, loud hiss): `videos\indo-crash\renders\indo-crash-share.mp4` (v1)
- Ear test: `videos\indo-crash\renders\sfx-audition.mp4` plays the old kit, then the soft kit, alone and under the voice.
- v3 passes every MUST and SHOULD measured by `vm review` (longest still 3.5 s, 86% of seconds change, -14.0 LUFS).
  Start from it with `vm new <name> --from indo-crash` - its src/film.html has camPush, zoomThrough, pushThrough,
  `ft()` full-bleed footage, `lt()` name plates, `.loc` location chips, kicker-only beats.

## 7. Real footage that plays (full-bleed b-roll)

Measured on the reference (158-180 s): a 4.6 s full-bleed drone shot over the business district between two
chart scenes, darkened to mean luma ~51 (p95 ~103), location chip top-left, name plates on top, one photo card.

1. Find: `python tools\footage_hunt.py search --out assets --name city --q "Jakarta drone 4K 2026" --q "..." --n 10`.
   Read `_fh_city.jpg`: pick the newest 1080p+ upload of the REAL place (drone channels beat news for b-roll).
2. See the shots: `footage_hunt.py shots --out assets --name city --pick N --section 00:03:00-00:04:40`.
   Read `_fh_city_shots.jpg` (one frame every 6 s inside long drone flights).
3. Cut: `footage_hunt.py cut --out assets --name city --shot 0 --start 24 --dur 5.1 --speed 0.85 --as ft_city_a`.
   One continuous shot, 5-8 s, longer than its scene + 0.6 s (a short clip freezes on its last frame).
   `--speed 0.85` only on 50/60 fps sources; a 30 fps source stays at 1.0 (slowing it judders).
   `--as` names each clip, so one source gives several clips. Credits go to `credits.json` automatically.
4. In `src\film.html`: `<video id="ft_x" class="ft full clip" src="assets/ft_city_a.mp4" data-start="__FT_X__"
   data-duration="__FT_X_D__" muted playsinline style="filter:brightness(0.46) saturate(0.9)">` under the scenes,
   `ft("ft_x", t, S("seg") - 0.25, S("next") + 0.15)` in renderAt, tokens filled by `build_film.py` (FT table).
   Brightness: day footage (~107 luma) 0.45-0.5, night footage (~63) 0.6-0.75: aim for 45-55 mean luma.
5. On top: a `.loc` chip with the real place ("SUDIRMAN, JAKARTA"), big text or `lt()` name plates (name box +
   red role bar), photo cards. Put the scene in the `dark` windows so captions and brand switch to light.
6. Never blur, cover or crop out the owner's watermark. List the clip in the licence list ("needs owner
   permission"); the user writes to the owner and can ask for a clean file.
Bad: footage in a small card only, cuts inside the clip, news tickers, a frozen last frame, 480p archive.

## 8. Sound that does not annoy (soft kit)

Measured with `reva\scripts\sfx_lab.py events` (voice removed by L-R) on the reference's first 3 minutes:

| Sound | Reference | Soft kit in v3 | Old kit (annoying) |
|---|---|---|---|
| Transition swell | rise 160 ms, 332 Hz, -13.8 dB vs voice, 22 in 3 min | rise 220 ms, 478 Hz, -18.1 dB, 19 in 2:16 | 0 ms attack, 1458 Hz, -9.8 dB |
| Chip pop | 20 ms rise, 395 Hz, -22 dB | 20 ms rise, round 440/520 Hz | 2 kHz tick |
| Stamp hit | 40 ms rise, 760 ms tail, 392 Hz, -18 dB | 70 ms rise, 680 ms tail, 535 Hz, -21 dB | thud 4 dB under the voice |

Rules:
- `vm sound` makes the kit (`sfx_kit.py --voice`) and `assets\sfx_gains.json`: each sound's volume measured
  against THIS voice (swell -17 dB, swell_long -15, pop -24, hit -20). The build script reads the gains;
  never type a volume by hand.
- A swell on about 60% of the cuts, not every cut [vm review: 40-75%]. Quiet cuts (same topic, next sentence) stay silent.
- Swell starts 0.35 s before the cut, so it peaks just before the picture changes. `swell_long` into chapter
  slates starts 0.65 s before.
- Pops and hits are panned off-centre with stereo width: beside the voice they are heard while soft;
  in the centre they hide behind the voice and need more level.
- Check by ear with `sfx_lab.py audition` and by numbers with `sfx_lab.py events` on the render.
