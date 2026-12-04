/* Cue sheet for the fly-over's sound, computed from the SAME camera and lift functions as the picture (cam.js,
   lifts.js), never by ear. Run FROM THE FILM FOLDER after capture.mjs:
     node $SKILL/engines/flyover/cues.mjs        -> audio/cues.json  { cues: [...], lifts: [...], timing: {...} }
   cues  = the music-led recipe: at most 8 effects in the whole film, each made for its moment (lift, swoosh, settle,
           rise, overhead, dive, land, title). The landing (9.97 s) must sit on a downbeat and be the loudest moment.
   lifts = every piece's lift start with its pan (-1 left edge .. +1 right edge), for an effect-led mix or a check.
           Do NOT put a click on each one: "a click or tick on every element that moves" is banned. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const FILM = process.cwd();
const require = createRequire(import.meta.url);
const pick = f => fs.existsSync(path.join(FILM, f)) ? path.join(FILM, f) : path.join(ENGINE, f);
require(pick('cam.js')); require(pick('lifts.js'));
const cfg = JSON.parse(fs.readFileSync(path.join(FILM, process.env.CONFIG || 'flyover.config.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(FILM, 'cap', 'layers.json'), 'utf8'));
const C = globalThis.makeFlyCam({ PH: meta.H, Y0: (cfg.camera || {}).y0 ?? 420, YFOOT: (cfg.camera || {}).yfoot ?? meta.YFOOT, LANDW: (cfg.camera || {}).landW ?? meta.LANDW });
const LF = globalThis.makeLifts(meta, cfg, C);
const out = { ...LF.cues(), timing: { dur: 14.5, fps: 60, cruise_px_s: Math.round(C.CRUISE), land: 9.97, overhead: [9.25, 9.47], dive: [9.47, 9.97], rise: [7.75, 9.25] } };
fs.mkdirSync(path.join(FILM, 'audio'), { recursive: true });
fs.writeFileSync(path.join(FILM, 'audio', 'cues.json'), JSON.stringify(out, null, 1));
console.log(`cruise ${Math.round(C.CRUISE)} page px/s (a 9,160 px page came to ~1,090)`);
for (const c of out.cues) console.log(`${c.t.toFixed(2).padStart(6)} s  ${c.kind.padEnd(9)} pan ${(c.pan || 0).toFixed(2)}  ${c.note || ''}`);
console.log(`${out.lifts.length} piece lifts (not cues) -> audio/cues.json`);
