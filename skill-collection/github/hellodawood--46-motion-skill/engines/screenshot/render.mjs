/* Render a screenshot-to-motion film. Run FROM THE FILM FOLDER (pieces/ + scene.js, from cut.mjs or unmatte.py):

     node $SKILL/engines/screenshot/render.mjs ui2d frames 0,20,33,150,342,479     stills -> out/stills/
     node $SKILL/engines/screenshot/render.mjs ui2d full [F0] [F1]                 every frame -> frames/
     node $SKILL/engines/screenshot/render.mjs ui2d determinism 33,200,341          sequence vs solo: must be identical
   Templates: ui2d (Canvas 2D: count-ups, chart draws, rows dropping in, whip cameras), glide (WebGL2: the screen as a
   3D page with a drifting camera, lifted cards, depth of field, ONE strike to a flat end pose), explode (WebGL2: the
   screen splits into floating layers and slams back flat on a beat).
   The page does its own motion blur (subframes inside seekFrame); this script only steps frames and captures.
   Env: WORKERS (1; one browser process each), GPU (cpu for ui2d; gpu for glide/explode, swiftshader as a fallback),
        OUT, FRAMES, PAD (4), REF=1 (draw the real screenshot under the same camera), CAM='{"s":1,"cx":720,"cy":450}'
        (pin the camera: rest-frame pixel checks), PLAYWRIGHT_DIR. Run unsandboxed (Chromium). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launch, wirePage, serve, grabber, frameList, chunks, pad, checkDisk, rendererName } from '../../lib/pw.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), FILM = process.cwd();
const [tpl, mode = 'frames', a3, a4] = process.argv.slice(2);
if (!tpl || !fs.existsSync(path.join(HERE, tpl, 'index.html'))) { console.error('usage: node render.mjs ui2d|glide|explode frames|full|determinism ...'); process.exit(1); }
for (const need of ['pieces/pieces.json', 'scene.js']) if (!fs.existsSync(path.join(FILM, need))) { console.error(`${need} missing in ${FILM}`); process.exit(1); }
const gpu = process.env.GPU || (tpl === 'ui2d' ? 'cpu' : 'gpu');
const { chromium } = loadPlaywright([FILM]);
const srv = await serve([FILM, path.join(HERE, tpl), HERE]);
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }); wirePage(p);
  await p.goto(srv.url + 'index.html');
  await p.waitForFunction(() => window.ready === true || !!window.initError, null, { timeout: 180000 });
  const err = await p.evaluate(() => window.initError); if (err) { console.error('init failed:', err); process.exit(1); }
  if (process.env.REF) await p.evaluate(() => { window.REF = 1; });
  if (process.env.CAM) await p.evaluate(c => { window.CAM = JSON.parse(c); }, process.env.CAM);
  return p;
}
const b0 = await launch(chromium, gpu), p0 = await open(b0);
const meta = await p0.evaluate(() => ({ fps: window.FPS, last: window.LAST_FRAME }));
if (gpu !== 'cpu') console.log('WebGL renderer:', await rendererName(p0));
let list = mode === 'full' ? Array.from({ length: (+(a4 ?? meta.last)) - (+(a3 ?? 0)) + 1 }, (_, i) => +(a3 ?? 0) + i) : frameList(a3);
const dir = mode === 'full' ? path.resolve(FILM, process.env.FRAMES || 'frames') : path.join(FILM, 'out', process.env.OUT || '', mode === 'determinism' ? 'determinism' : 'stills');
fs.mkdirSync(dir, { recursive: true }); if (mode === 'full') checkDisk(dir, 3);
const T0 = Date.now();
const seek = (p, F) => p.evaluate(F => window.seekFrame(F), F);
if (mode === 'determinism') {
  const g0 = await grabber(p0); let bad = 0;
  for (const F of list) { for (const f of [F - 2, F - 1, F]) await seek(p0, f); const A_ = path.join(dir, `f${pad(F)}_seq.png`); await g0(A_);
    const p1 = await open(b0), g1 = await grabber(p1); await seek(p1, F); const B_ = path.join(dir, `f${pad(F)}_solo.png`); await g1(B_); await p1.close();
    const same = fs.readFileSync(A_).equals(fs.readFileSync(B_)); console.log(`f${F}: ${same ? 'identical' : 'DIFFERENT'}`); if (same) { fs.rmSync(A_); fs.rmSync(B_); } else bad++; }
  await b0.close(); srv.close(); console.log(bad ? `${bad} differ (pairs kept in ${path.relative(FILM, dir)})` : 'determinism: PASS'); process.exit(bad ? 1 : 0);
}
const Ns = {};
const parts = chunks(list, Math.max(1, +(process.env.WORKERS || 1)));
await Promise.all(parts.map(async (part, wi) => {
  const [b, p] = wi === 0 ? [b0, p0] : await (async () => { const b = await launch(chromium, gpu); return [b, await open(b)]; })();
  const grab = await grabber(p);
  for (const F of part) { Ns[F] = await seek(p, F); await grab(path.join(dir, `f${pad(F)}.png`));
    if (mode === 'full' && F % 60 === 0) console.log(`[w${wi}] f${F} N ${Ns[F]} ${((Date.now() - T0) / 1000).toFixed(0)} s`); }
  if (wi !== 0) await b.close();
}));
await b0.close(); srv.close();
if (mode === 'full') fs.writeFileSync(path.join(dir, '_meta.json'), JSON.stringify({ fps: meta.fps, last: meta.last, w: 1920, h: 1080, page: tpl }, null, 1));
const tot = Object.values(Ns).reduce((x, y) => x + (+y || 1), 0);
console.log(`rendered ${list.length} frames (${tot} samples, max N ${Math.max(...Object.values(Ns).map(v => +v || 1))}) in ${((Date.now() - T0) / 1000).toFixed(1)} s -> ${path.relative(FILM, dir)}`);
