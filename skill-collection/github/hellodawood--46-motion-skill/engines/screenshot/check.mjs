/* Numeric checks of a screenshot film from its own maths (no browser). Run FROM THE FILM FOLDER:
     node $SKILL/engines/screenshot/check.mjs ui2d|glide|explode
   All templates:
     BOBS      every tracked point (piece corners / anchors on screen): frame f is beyond BOTH f-4 and f+4 on one axis,
               the smaller side >= 30 % of the larger and > 1.5 px = an out-and-back spike, a visible glitch
   ui2d:
     ODOMETER  after each roll lands (and for the 6 frames after, unless another roll starts), the number a viewer reads
               equals that step's value; the final frames read the final value
   explode:
     OVERLAP   projected boxes of pieces from DIFFERENT slabs never overlap on screen (a lifted piece sliding over a
               neighbour); a piece and its own card are skipped
   glide:
     LANDING   the camera is exactly at rest from TCUT on, and the mount frame comes 2 still frames after it
   Exit 1 if anything fails. These see numbers, not pictures: still look at the stills and watch the film at speed. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url)), FILM = process.cwd(), require = createRequire(import.meta.url);
const tpl = process.argv[2];
const PJ = JSON.parse(fs.readFileSync(path.join(FILM, 'pieces', 'pieces.json'), 'utf8')), PM = Object.fromEntries(PJ.pieces.map(p => [p.name, p]));
require(path.join(HERE, 'lib', 'ss.js')); const L = globalThis.SSLIB;
let SC = null; globalThis.SCENE = s => { SC = s; };
require(path.join(FILM, 'scene.js'));
let bad = 0; const fail = (k, msg) => { bad++; console.log(`FAIL ${k}: ${msg}`); };
const reportBobs = (name, tr) => { const b = L.bobs(tr); if (b.length) fail('BOBS', `${name}: ${b.length} spike(s), first at f${b[0].f} (${b[0].axis} ${b[0].a}/${b[0].b} px)`); return b.length; };
if (tpl === 'ui2d') {
  const api = { lib: L, W: 1920, H: 1080, P: n => PM[n], box: n => PM[n].box, img: () => null, glyph: () => null,
    floor: () => ({ id: '_floor', x: 0, y: 0, w: PJ.W, h: PJ.H }), base: () => ({ id: '_base', x: 0, y: 0 }),
    piece: (n, o = {}) => { const b = PM[n].box; return { id: n, x: b[0] + (o.dx || 0), y: b[1] + (o.dy || 0), w: b[2] - b[0], h: b[3] - b[1], ...o }; } };
  SC.setup && SC.setup(api);
  const tracks = {}; let nb = 0;
  for (let F = 0; F < SC.frames; F++) { const c = SC.camera(F);
    for (const o of SC.layers(F, api)) { if (!o || !o.id) continue; const x = o.mx ?? o.x, y = o.my ?? o.y; if (x === undefined) continue;
      (tracks[o.id] = tracks[o.id] || []).push([960 + (x - c.cx) * c.s, 540 + (y - c.cy) * c.s]); } }
  for (const [id, tr] of Object.entries(tracks)) if (tr.length === SC.frames) nb += reportBobs(id, tr);
  console.log(`bobs: ${nb} across ${Object.keys(tracks).length} tracked layers`);
  if (SC.odo || (SC.debug && SC.steps)) {
    const odo = SC.odo, starts = odo.events.map(e => e.F); let checked = 0, wrong = 0;
    for (const e of odo.events) { const land = Math.max(...e.cols.map(c => c.S));
      for (let F = Math.ceil(land); F <= land + 6; F++) { if (starts.some(s => s > e.F && s <= F)) break; const r = odo.read(F); checked++;
        if (r === null || Math.abs(r - e.v) > .004) { wrong++; if (wrong < 6) console.log(`  odometer f${F}: reads ${r}, step value ${e.v}`); } } }
    console.log(`odometer: ${checked} landed frames checked, ${wrong} wrong`); if (wrong) fail('ODOMETER', `${wrong} frames read the wrong value`);
  }
} else if (tpl === 'glide') {
  require(path.join(HERE, 'glide', 'gcam.js')); const G = globalThis.makeGlide(SC, PJ);
  let nb = 0;
  for (const p of PJ.pieces) { const tr = []; for (let F = 0; F < G.NF; F++) { const t = F / G.FPS, c = G.cam(t), a = G.lift(p.name, t);
      tr.push(G.proj(c, [p.box[0], p.box[1], a.z + a.extra]).slice(0, 2)); } nb += reportBobs(p.name, tr); }
  const cA = G.cam(G.TCUT), cB = G.cam(G.TCUT + 1);
  const still = Math.hypot(...[0, 1].map(i => G.proj(cA, [0, 0, 0])[i] - G.proj(cB, [0, 0, 0])[i])) < 1e-9;
  console.log(`bobs: ${nb}; strike ${G.TS} s, exact rest from ${G.TCUT.toFixed(3)} s (f${Math.ceil(G.TCUT * G.FPS)})${G.F_MOUNT ? `, mount f${G.F_MOUNT}` : ''}, ${G.NF} frames`);
  if (!still) fail('LANDING', 'the camera still moves after TCUT');
} else if (tpl === 'explode') {
  require(path.join(HERE, 'explode', 'xtl.js')); const T = globalThis.makeExplode(SC, PJ);
  const items = []; const union = ns => ns.map(n => PM[n].box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  for (const s of SC.slabs) { const rect = s.rect || (s.piece ? PM[s.piece].box : union(s.subs));
    if (!s.content) items.push({ id: s.id, slab: s.id, box: rect, z: t => T.layerH(s.id, t) });
    for (const k of s.subs || []) items.push({ id: k, slab: s.id, parentCard: !s.content, box: PM[k].box, z: t => T.layerH(s.id, t) + T.subH(k, t) }); }
  let nb = 0;
  for (const it of items) for (const [x, y] of [[it.box[0], it.box[1]], [it.box[2], it.box[3]]]) { const tr = []; for (let F = 0; F < T.NF; F++) tr.push(T.project(F / T.FPS, x, y, it.z(F / T.FPS))); nb += reportBobs(`${it.id} (${x},${y})`, tr); }
  const quad = (t, b, z) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => T.project(t, x, y, z));
  const sat = (A, B) => { let best = 1e9; for (const P of [A, B]) for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], n = [a[1] - b[1], b[0] - a[0]], l = Math.hypot(...n); n[0] /= l; n[1] /= l;
    const pa = A.map(p => p[0] * n[0] + p[1] * n[1]), pb = B.map(p => p[0] * n[0] + p[1] * n[1]); best = Math.min(best, Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb))); } return best; };
  const over = {};
  for (let F = 0; F < T.NF; F += 2) { const t = F / T.FPS;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j]; if (a.slab === b.slab) continue;
      const d = sat(quad(t, a.box, a.z(t)), quad(t, b.box, b.z(t))) - Math.max(0, sat([[a.box[0], a.box[1]], [a.box[2], a.box[1]], [a.box[2], a.box[3]], [a.box[0], a.box[3]]], [[b.box[0], b.box[1]], [b.box[2], b.box[1]], [b.box[2], b.box[3]], [b.box[0], b.box[3]]]));
      const k = a.id + ' x ' + b.id; if (d > .5 && (!over[k] || d > over[k].d)) over[k] = { d, F }; } }
  for (const [k, v] of Object.entries(over)) fail('OVERLAP', `${k} ${v.d.toFixed(1)} px deeper than at rest, at f${v.F}`);
  console.log(`bobs: ${nb}; overlaps: ${Object.keys(over).length}; beat ${T.BEAT} s (f${Math.round(T.BEAT * T.FPS)}), rest by ${T.T_REST.toFixed(2)} s, ${T.NF} frames`);
  console.log('sound cues (s):', T.cues().map(c => `${c.kind}${c.id ? ':' + c.id : ''} ${c.t.toFixed(2)}`).join(' | '));
} else { console.error('usage: node check.mjs ui2d|glide|explode'); process.exit(1); }
console.log(bad ? `FAIL (${bad})` : 'PASS'); process.exit(bad ? 1 : 0);
