---
name: map-video
description: Make a map video (travel guide, "top spots in a city", route, globe-to-street dive) on REAL satellite imagery with live pins, a drawn route, info cards and generated music + SFX. Covers research (facts + verified coordinates), planning (spot order, timing, camera keys), baking the map flight, building the HyperFrames film, testing and render. Tested on this Windows machine.
---

# Map video: research -> plan -> bake -> build -> test -> render

Tested 2026-10-31 with a 60 s "8 spots in Yogyakarta" film (`C:\Users\Ahmad\.kiro\crew\workspace\videos\yogyakarta-spots\`).

## How it fits together

```
research.md (facts + coords) -> shots.json (camera keys) -> bake-map.mjs -> <map>.mp4 + <map>-track.json
                                film.json (spots, text, times) ----------> build-map-film.mjs -> index.html
make_audio.py (3d-motion-video skill) -> assets/*.wav  -----------------------^
index.html -> hyperframes check -> snapshot -> render -> audio measure
```

| File | Job |
|---|---|
| `scripts/bake-map.mjs` | Flies MapLibre over satellite tiles in headless Chrome, writes MP4 + where every place is on screen each frame |
| `scripts/build-map-film.mjs` | Writes `index.html`: map video, pins, route, cards, intro/outro, all sound clips |
| `scripts/package.json` | `puppeteer-core` (already installed in `scripts/node_modules`) |
| `..\3d-motion-video\scripts\make_audio.py` | Music bed + whoosh/pop/riser/impact |

Why bake: renders must be offline and the same every time. Live tiles are not. The map is baked once to MP4; pins/route/cards stay live HTML, so text is editable.

## 1. Research

- Pick 5-8 spots. More than 8 in 60 s feels rushed (6 s each works).
- For each spot: name, one short true fact (<= 8 words), one "do this" tag (2-3 words). Use facts you can check; avoid exact prices, hours, dates you are unsure of.
- Get coordinates from Nominatim, 1 request per second, with a User-Agent:
  ```powershell
  Invoke-RestMethod -Uri ("https://nominatim.openstreetmap.org/search?format=json&limit=3&q=" + [uri]::EscapeDataString("Tamansari Water Castle, Kraton, Yogyakarta")) -Headers @{ 'User-Agent' = 'kirocrew-map-video/1.0' }
  ```
  CHECK the `display_name`. Short names match wrong places ("Jalan Malioboro" hit Jakarta, "Taman Sari Yogyakarta" hit a park in Sleman). Add the district/city to the query and pick the right row.
- Write `research.md` in the project: spot, fact, tag, lat/lng, source.

## 1b. Get the area border (draw the line first)

The usual opener: dive to the area, HOLD, a line travels around the border, the area fills, the title lands. Get a real border:

```powershell
cd C:\Users\Ahmad\.kiro\crew\skills\map-video\scripts
# a) one OSM area (city, regency, country):
node get-area.mjs "Kota Yogyakarta, Daerah Istimewa Yogyakarta" <project>\map\area.geojson
# b) coastal PROVINCE: OSM includes a sea zone (a big box over the ocean). Merge its land
#    regencies instead; shared inner edges are dropped, outline simplified to ~90 m:
node get-area.mjs --union <project>\map\diy.geojson "Kabupaten Sleman, Daerah Istimewa Yogyakarta" "Kota Yogyakarta, Daerah Istimewa Yogyakarta" "Kabupaten Bantul, Daerah Istimewa Yogyakarta" "Kabupaten Kulon Progo, Daerah Istimewa Yogyakarta" "Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta"
# c) fallback, land-only but rough (straight-ish edges): Natural Earth 10m
node get-area.mjs --ne "Yogyakarta" <project>\map\diy.geojson
```
Expect `rings found: 1` from `--union`. More rings = the parts don't touch, or a name hit the wrong place.
Then add `"areas": [{ "id": "diy", "file": "diy.geojson" }]` to `shots.json`. `--stills` draws the border and pins on the stills so you can check the fit before the long bake.
In `film.json`: `"area": { "id": "diy", "drawAt": 5.2, "drawDur": 2.0 }`. The camera must already be holding still when the draw starts. Riser + impact land with the title when the line closes (`introAt` = drawAt + drawDur).
Fit zoom: the whole area plus every pin on screen (Yogyakarta: centre -7.86, 110.37, zoom 9.85).

## 2. Plan

- Order spots as a route (by geography, not fame), so flights are short and the route line reads well.
- Timing for 60 s with a border opener (tested): 0-3.2 globe -> island, 3.2-5.6 dive to area, 5.2-7.2 border draws, 7.2 title, hold to 10, then 8 spots x 5.5 s (2 s flight + 3.5 s hold), 54-56.2 back to the area view, 56.4 closing line, end 60. Any text holds >= 2 s (`check` craft rule: ~0.5 s + 0.3 s per word).
- Without a border: intro 0-6, spots 6 s each, outro last ~6 s.
- Camera keys in `shots.json` (see `scripts/bake-map.mjs` header). Per spot: an arrive key and a hold key (same place, +0.3 zoom, +6-8 deg bearing, +2 pitch = slow living push). `arc` on the arrive key pulls the camera up mid-flight: 2.5-3 for 10-30 km hops, ~1 for hops under 2 km, 0 when only zooming in.
- Zoom guide on Esri satellite: temple/landmark 16.5-17.5, street 17, volcano 12.5, beach 14.5, city 9.7, country 5.5, globe 1.85.
- Pitch: 40-55 is nice. Above ~50 at zoom 14+ the far tiles load at mixed detail (blocky patches on water). Keep beaches/coast <= 40.
- Zoom >= 18 looks blurry in many cities. Stay <= 17.5.
- `film.json` times (`flight`, `arrive`, `leave`) MUST match the shots keys.

## 3. Bake the map

Camera check first (fast, ~3 s a still), then look at the stills:
```powershell
cd C:\Users\Ahmad\.kiro\crew\skills\map-video\scripts
node bake-map.mjs <project>\map\shots.json --stills 0,3.2,6,10,16,22
```
Tile stills into one sheet with ffmpeg `xstack` and read it. Fix keys, repeat.

Full bake (60 s = 1800 frames took ~14 min at ~0.47 s/frame on this PC). Background `execute_pwsh` with `*>` redirect did NOT start the process here; use `Start-Process`:
```powershell
$d = "<project>\map"
Start-Process -FilePath node -ArgumentList @("bake-map.mjs", "`"$d\shots.json`"") -WorkingDirectory "C:\Users\Ahmad\.kiro\crew\skills\map-video\scripts" -RedirectStandardOutput "$d\bake.log" -RedirectStandardError "$d\bake.err" -WindowStyle Hidden
```
Watch `bake.log`. Exit code 2 = some frames had unloaded tiles (listed in bake.err): re-bake that part or slow that flight.
Then copy `yogya.mp4` + `yogya-track.json` into `<project>\assets\`. `--range 6-12` bakes a part for a quick test.

## 4. Sound

```
python C:\Users\Ahmad\.kiro\crew\skills\3d-motion-video\scripts\make_audio.py --out <project>\assets --duration 60 --bpm 120 --mood bright --riser 2
```
120 bpm = 2 s bars, so 6 s spots land on bar lines. 60 s takes ~16 s to generate.
The builder places: whoosh on every flight (alternating takes), pop on every pin landing, riser + impact into the intro title and the outro line.

## 5. Build + test + render

```powershell
cd <project>
node C:\Users\Ahmad\.kiro\crew\skills\map-video\scripts\build-map-film.mjs .
npx.cmd -y hyperframes@0.8.222 check --json        # parse with ConvertFrom-Json, print findings only
npx.cmd -y hyperframes@0.8.222 snapshot --at 4.5,10,22,34,46,52,58
npx.cmd -y hyperframes@0.8.222 render -o renders/<name>.mp4
npx.cmd -y hyperframes@0.8.222 audio renders/<name>.mp4 --json
```
Look at the contact sheet: pin sits ON the place, card readable, route joins the right pins, no blocky tiles, credit visible.

Share copy (HyperFrames output was 448 MB for 60 s of satellite detail):
```powershell
ffmpeg -y -i renders/<name>.mp4 -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/<name>-share.mp4
```
60 s -> 86 MB. Render took ~3 min; the baked map MP4 is ~480 MB (all-intra, kept for seeking).

## What the Yogyakarta test taught (fixed in the scripts)

| Found | Fix |
|---|---|
| Cards 3.0-3.2 s on screen, `check` wants ~3.3 s+ for 13 words | Card stays into the next flight: fades out at leave+0.45 (next card only comes at next arrive) |
| OSM province border had a sea box over the ocean | `get-area.mjs --union` of the land regencies (they stop at the coast) |
| Natural Earth border too rough | Only a fallback (`--ne`) |
| Border draw started at a random point mid-east | Builder starts the draw at the top-most point on screen (Merapi peak) |
| Closed ring simplified to 2 points | Split the ring at its far point, simplify each half |
| `.pos-*` corner classes lost to `#intro {}` id rule | Selectors are `#intro.pos-bl, #outro.pos-bl` |
| `read_file` on a just-written PNG said "not found" | Read it again a moment later |
| End title covered pins (centre, then top, then bottom-left) | `film.json` `"outroPos"`: `bl`/`br`/`tl`/`tr`/`top`, outro title 84 px. Snapshot the last second and pick the empty corner |
| Music at 0.7 measured -19.4 LUFS | `"musicVolume": 1.0` gave -17.9 LUFS, peak -1.5 dB, no clipping |
| Pins too small at 28 px | 40 px pin with white ring |
| Satellite cloud patch at Parangtritis zoom 14.7 | Real imagery seam; move the centre or zoom a bit if it shows |
| `nested_structure_needs_subcomposition` lint warnings | Only a Studio-timeline hint; render is fine. Split scenes into sub-compositions only if the user wants to edit in Studio |

## Rules

- Credit the imagery on screen: "Imagery: Esri, Maxar, Earthstar Geographics" (Carto: "© CARTO, © OpenStreetMap"). Builder adds it with `data-layout-ignore`.
- No network at render: track data loads as a local `<script src="assets/<map>-track.js">` (builder writes it). No `fetch`.
- Pins/route are positioned in an `hf-seek` listener from the track (frame = round((t - start) * fps)). The pin wrapper gets the position; GSAP animates only the inner element (never both on one element).
- Map `<video>` is `muted`; all sound is separate `<audio>` with ids.
- Cards on a dark plate (`rgba(8,10,16,0.78)`) so contrast passes over bright imagery.
- Windows: `npx.cmd`, `npm.cmd`; write files UTF-8 without BOM.

## Also see

`3d-motion-video` (sound script, HyperFrames rules), `hyperframes-motion-designer`. Registry: `heygen-com/hyperframes` (`references/film.md` "Maps and real places", `scripts/bake-basemap.mjs`), `iart-ai/map-animation-skills/map-animation` (Vox-style 12 fps stutter, D3 vector maps).
