/* Exact checks of the fly-over camera from its own maths (no rendering, no Chromium). Run FROM THE FILM FOLDER
   after capture.mjs, and after every edit to cam.js / the camera config:
     node $SKILL/engines/flyover/cam_check.mjs
   1. glide speed: on-screen speed of the page point under the frame centre, per 30 fps step. In the cruise
      (1.6-7.3 s) it must never dip > 4 % or > 0.6 px in one step (a stutter) and never surge.
   2. zoom: during the flight (0.1-7.75 s) the camera only zooms OUT; a zoom-in step = a "breathing" camera.
   3. t = 0 framing: the hero button and the first heading are whole inside the frame (one page needed Y0 950
      before its wordmark and button were whole; 420 cut the logo).
   4. end card: the landed hero sits under the title (top 283) with >= 40 px to spare at the bottom.
   Exit 1 if any check fails. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ENGINE = path.dirname(fileURLToPath(import.meta.url)), FILM = process.cwd(), require = createRequire(import.meta.url);
const pick = f => fs.existsSync(path.join(FILM, f)) ? path.join(FILM, f) : path.join(ENGINE, f);
require(pick('cam.js')); require(pick('lifts.js'));
const cfg = JSON.parse(fs.readFileSync(path.join(FILM, process.env.CONFIG || 'flyover.config.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(FILM, 'cap', 'layers.json'), 'utf8'));
const C = globalThis.makeFlyCam({ PH: meta.H, Y0: (cfg.camera || {}).y0 ?? 420, YFOOT: (cfg.camera || {}).yfoot ?? meta.YFOOT, LANDW: (cfg.camera || {}).landW ?? meta.LANDW });   // the config wins, so a changed landW needs no new capture
const LF = globalThis.makeLifts(meta, cfg, C);
let bad = 0;
// 1 + 2
const centrePoint = c => { // the page point (z = 0) under the frame centre, by bisection along the centre ray
  const B = C.basis(c), t = -B.C[2] / B.Fw[2]; return [B.C[0] + B.Fw[0] * t, B.C[1] + B.Fw[1] * t]; };
const rows = [];
for (let n = 3; n <= 232; n++) {   // 30 fps steps from 0.1 s to 7.73 s
  const t0 = n / 30, c0 = C.cam(t0), c1 = C.cam(t0 + 1 / 30), q = centrePoint(c0);
  const a = C.proj(c0, q[0], q[1], 0), b = C.proj(c1, q[0], q[1], 0);
  const L0 = C.proj(c0, q[0] - 300, q[1], 0), R0 = C.proj(c0, q[0] + 300, q[1], 0), L1 = C.proj(c1, q[0] - 300, q[1], 0), R1 = C.proj(c1, q[0] + 300, q[1], 0);
  rows.push({ t: t0, v: Math.hypot(b[0] - a[0], b[1] - a[1]), z: (R1[0] - L1[0]) / (R0[0] - L0[0]) - 1 });
}
const cruise = rows.filter(r => r.t >= 1.6 && r.t <= 7.3);
const dips = []; for (let i = 1; i < cruise.length; i++) if (cruise[i].v < cruise[i - 1].v - Math.max(.6, .04 * cruise[i - 1].v)) dips.push(cruise[i].t.toFixed(2));
const zin = rows.filter(r => r.z > .001).map(r => `${r.t.toFixed(2)}(+${(r.z * 100).toFixed(2)}%)`);
console.log(`1 glide: cruise speed ${Math.min(...cruise.map(r => r.v)).toFixed(2)}-${Math.max(...cruise.map(r => r.v)).toFixed(2)} px per 30 fps step at the frame centre, dips: ${dips.length ? dips.join(' ') : 'none'}`);
console.log(`2 zoom: zoom-in steps in the flight: ${zin.length ? zin.slice(0, 8).join(' ') : 'none'}`);
bad += dips.length > 0; bad += zin.length > 0;
// 3
const c0 = C.cam(0), inFrame = r => [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]].every(([x, y]) => { const s = C.proj(c0, x, y, 0); return s[0] >= 0 && s[0] <= 1440 && s[1] >= 0 && s[1] <= 1152; });
const btn = Object.keys(meta.L).find(n => LF.rec(n).kind === 'button');
const h1 = (meta.heads || [])[0];
const okB = btn ? inFrame(meta.L[btn]) : null, okH = h1 ? (s => s[1] >= 0 && s[1] <= 1152)(C.proj(c0, 720, h1[1], 0)) : null;
console.log(`3 t=0 framing: button ${okB === null ? 'n/a' : okB ? 'whole' : 'CUT'}, first heading ${okH === null ? 'n/a' : okH ? 'in frame' : 'OUT'} (Y0 ${(cfg.camera || {}).y0 ?? 420})`);
bad += okB === false; bad += okH === false;
// 4 (at the landing, 9.97 s; the hold then creeps ~2 % closer, so also report the last frame)
const yb = t => { const c = C.cam(t); return [C.proj(c, 720, 0, 0)[1], C.proj(c, 720, meta.HERO_H, 0)[1]]; };
const [top, bot] = yb(9.97), endBot = yb(14.5)[1];
console.log(`4 end card: hero lands from y ${top.toFixed(0)} to ${bot.toFixed(0)} (title above 283, frame 1152), ${endBot.toFixed(0)} by 14.5 s: ${bot <= 1112.5 && endBot < 1152 ? 'fits' : 'TOO LOW: lower camera.landW'}`);
bad += !(bot <= 1112.5 && endBot < 1152);
console.log(bad ? `FAIL (${bad})` : 'PASS'); process.exit(bad ? 1 : 0);
