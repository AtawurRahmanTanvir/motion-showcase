/* Render the fly-over on the REAL graphics chip. Run FROM THE FILM FOLDER (after capture.mjs):

     node $SKILL/engines/flyover/render.mjs 0,96,150,300,390,558,660     stills -> out/stills/ (check these first)
     node $SKILL/engines/flyover/render.mjs 0 869                        the film -> frames/ (870 frames = 14.5 s at 60 fps)

   Every frame is 16 subframes across 0.7 of a frame (motion blur), each with per-pixel depth of field. That is heavy
   GPU work: on the software renderer (SwiftShader) it crawls and can look different, so this prints the renderer
   WebGL got and warns if it is not the real GPU. GPU flags per OS live in lib/pw.mjs (Mac: ANGLE on Metal, TESTED;
   Windows: d3d11, from the course prompt, NOT TESTED here; Linux: vulkan, NOT TESTED; set GPU_ANGLE to change it).
   Env: SUB (16 subframes), SPAN (0.7 of a frame), WORKERS (3-4: one browser process each; "minutes, not an hour"),
        OUT (frames dir for a full render; stills go to out/stills), STEP (every Nth frame: STEP=2 is a quick 30 fps
        preview for tools/flow_check.py), DBG=NODOF,NOSH (switch off depth of field / shadows to debug), PLAYWRIGHT_DIR.
   Chromium cannot start inside the macOS sandbox: run this unsandboxed. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launch, wirePage, serve, grabber, frameList, rendererName, chunks, pad, checkDisk } from '../../lib/pw.mjs';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const FILM = process.cwd();
const a = process.argv[2];
if (!a) { console.error('usage: node render.mjs F0 F1  |  node render.mjs a,b,c'); process.exit(1); }
let list, stills = false;
if (a.includes(',') || process.argv[3] === undefined) { list = frameList(a); stills = true; }
else { list = []; for (let f = +a; f <= +process.argv[3]; f += +(process.env.STEP || 1)) list.push(f); }
// a comma list goes to out/stills, unless OUT is set: OUT=frames node render.mjs 339,340,341 re-renders those frames into
// frames/ (after a crashed worker, render only the missing frames, in batches of 40 to 60, at most 2 processes at once)
const dir = (stills && !process.env.OUT) ? path.join(FILM, 'out', 'stills') : path.resolve(FILM, process.env.OUT || 'frames');
fs.mkdirSync(dir, { recursive: true }); if (!stills) checkDisk(dir, 3);
const SUB = +(process.env.SUB || 16), SPAN = +(process.env.SPAN || .7), NW = Math.max(1, +(process.env.WORKERS || 1));
const { chromium } = loadPlaywright([FILM]);
const srv = await serve([FILM, ENGINE]);
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1152 }, deviceScaleFactor: 1 }); wirePage(p);
  await p.goto(srv.url + 'film.html');
  await p.waitForFunction(() => window.ready === true || !!window.loadError, null, { timeout: 180000 });
  const err = await p.evaluate(() => window.loadError); if (err) { console.error('film.html failed to load:', err); process.exit(1); }
  if (process.env.DBG) await p.evaluate(d => { for (const k of d.split(',')) window[k] = 1; }, process.env.DBG);
  return p;
}
const T0 = Date.now();
const parts = chunks(list, NW);
await Promise.all(parts.map(async (part, wi) => {
  const b = await launch(chromium, process.env.GPU || 'gpu'), p = await open(b), grab = await grabber(p);
  if (wi === 0) { const r = await rendererName(p); console.log('WebGL renderer:', r);
    if (/swiftshader|llvmpipe|software/i.test(r)) console.log('WARNING: software renderer. The real GPU was not used: slow, and soft blur can differ. Check GPU flags (lib/pw.mjs).'); }
  for (const F of part) { await p.evaluate(([F, n, s]) => window.seekFrame(F, n, s), [F, SUB, SPAN]); await grab(path.join(dir, `f${pad(F)}.png`));
    if (!stills && F % 60 === 0) console.log(`[w${wi}] f${F} ${((Date.now() - T0) / 1000).toFixed(0)} s`); }
  await b.close();
}));
srv.close();
// encode.py reads this (60 fps, frames 0..869). A STEP preview is for flow_check.py only, so it writes none.
if (!stills && +(process.env.STEP || 1) === 1) fs.writeFileSync(path.join(dir, '_meta.json'), JSON.stringify({ fps: 60, last: 869, w: 1440, h: 1152, page: 'film.html' }, null, 1));
console.log('rendered', list.length, 'frames in', ((Date.now() - T0) / 1000).toFixed(1), 's ->', path.relative(FILM, dir));
