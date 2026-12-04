/* Renderer for the seek(F) HTML engine (Playwright + headless Chromium). Run it FROM THE FILM FOLDER:

     node $SKILL/engines/html/render.mjs frames 0,40,80        stills -> out/<OUT>/stills/fNNNN.png (always first)
     node $SKILL/engines/html/render.mjs compare 0,40,80       stills + out/<OUT>/cmp/sheet_<TAG>.jpg (needs ref/full/)
     node $SKILL/engines/html/render.mjs full [F0] [F1]        every frame -> frames/fNNNN.png (default 0..LAST_FRAME)
     node $SKILL/engines/html/render.mjs determinism 10,50,90  each frame rendered in sequence AND alone; must be identical

   Motion blur (MB=1): each output frame = the average of subframes across a shutter (SHUTTER, default 0.5 of a frame).
     N per frame = window.SUBN(F) if the page defines SPEED (best: the page knows its own speed), else a pixel-diff
     guess: NBASE (4), NFAST (16) when the frame moves (mean abs diff > THR 8 at 192x108 grey), NJOIN (32) inside JOIN
     ranges, NHI (64) inside HI ranges ("74-90,528-543": whips >= ~100 px per frame).
     SHUTTER_MODE=trail puts the shutter BEFORE F (a frame shows the motion that led to it; keeps a still press frame
     sharp right before a snap). Subframes are clamped inside the owning shot, so a hard cut never blends two shots.
   Workers (WORKERS=4): the frame list is split in contiguous chunks, ONE BROWSER PROCESS per worker.

   Env: PAGE (index.html), OUT (sub-folder of out/ for parallel builders), FRAMES (frames), PAD (4), W/H (from the page,
        else 1920x1080), DSF (device scale; 2 = 4K stills), GPU (cpu | gpu | swiftshader for WebGL shots), TAG,
        PYTHON (python3), SKIP_EXISTING=1 (resume), NOVALIDATE=1 (skip the measured-track gate), PLAYWRIGHT_DIR.
   Chromium cannot start inside the macOS sandbox: run this unsandboxed. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launch, wirePage, serve, grabber, settle, frameList, checkDisk, pad, chunks, rendererName } from '../../lib/pw.mjs';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const TOOLS = path.join(ENGINE, '..', '..', 'tools');
const FILM = process.cwd();
const PY = process.env.PYTHON || 'python3';
const mode = process.argv[2] || 'frames';
if (!['frames', 'compare', 'full', 'determinism'].includes(mode)) { console.error('usage: node render.mjs frames|compare|full|determinism ...'); process.exit(1); }
const PAGE = process.env.PAGE || 'index.html';
if (!fs.existsSync(path.join(FILM, PAGE))) { console.error(`${PAGE} not found in ${FILM}: run from the film folder, or set PAGE=`); process.exit(1); }
const MB = process.env.MB === '1', DSF = +(process.env.DSF || 1), NW = Math.max(1, +(process.env.WORKERS || 1));

// gate: measured reference tracks must pass the outlier check before a full render (one bad read = one visible glitch)
if (mode === 'full' && fs.existsSync(path.join(FILM, 'data', 'tracks.js')) && process.env.NOVALIDATE !== '1') {
  try { execFileSync(PY, [path.join(TOOLS, 'validate_tracks.py'), 'data/tracks.js'], { cwd: FILM, stdio: 'inherit' }); }
  catch { console.error('ABORT: data/tracks.js has outliers (tools/validate_tracks.py). Fix them, or NOVALIDATE=1 to override.'); process.exit(1); }
}

const { chromium } = loadPlaywright([FILM]);
const srv = await serve([FILM, ENGINE]);
const URL_ = srv.url + PAGE;

async function openPage(browser) {
  const probeW = +(process.env.W || 1920), probeH = +(process.env.H || 1080);
  const p = await browser.newPage({ viewport: { width: probeW, height: probeH }, deviceScaleFactor: DSF });
  wirePage(p);
  await p.goto(URL_, { timeout: 60000 });
  await p.waitForFunction(() => window.ready === true, null, { timeout: 180000 })
    .catch(() => { console.error('window.ready never became true: read the PAGE ERROR lines above (often a duplicate top-level name in a shot file)'); process.exit(1); });
  const dims = await p.evaluate(() => ({ w: window.STAGE_W || 1920, h: window.STAGE_H || 1080 }));
  if (!process.env.W && (dims.w !== probeW || dims.h !== probeH)) await p.setViewportSize({ width: dims.w, height: dims.h });
  return p;
}

const b0 = await launch(chromium, process.env.GPU);
const p0 = await openPage(b0);
const meta = await p0.evaluate(() => ({ fps: window.FPS, last: window.LAST_FRAME, w: window.STAGE_W || 1920, h: window.STAGE_H || 1080, shutter: window.SHUTTER }));
if (process.env.GPU) console.log('WebGL renderer:', await rendererName(p0));

let list;
if (mode === 'full') { const a = +(process.argv[3] ?? 0), z = +(process.argv[4] ?? meta.last); list = Array.from({ length: z - a + 1 }, (_, i) => a + i); }
else list = frameList(process.argv[3]);
if (!list.length) { console.error('no frames given, e.g. node render.mjs frames 0,40,80'); process.exit(1); }

const dir = mode === 'full' ? path.resolve(FILM, process.env.FRAMES || 'frames') : path.join(FILM, 'out', process.env.OUT || '', mode === 'determinism' ? 'determinism' : 'stills');
fs.mkdirSync(dir, { recursive: true });
const name = F => path.join(dir, `f${pad(F)}.png`);
if (mode === 'full') {
  checkDisk(dir, MB ? 10 : 3);
  const stale = fs.readdirSync(dir).filter(f => /^f\d+\.png$/.test(f) && +f.slice(1, -4) > meta.last);
  if (stale.length) console.log(`WARNING: ${stale.length} frames past LAST_FRAME ${meta.last} in ${path.relative(FILM, dir)} (from a longer cut). encode.py ignores them; delete them to be safe.`);
}
const t0 = Date.now();

// ---------------- determinism: frame F rendered after F-2, F-1 in one page vs alone in a fresh page
if (mode === 'determinism') {
  const g0 = await grabber(p0); let bad = 0;
  for (const F of list) {
    for (const f of [F - 2, F - 1, F]) { await p0.evaluate(f => window.seekFrame(f), f); await settle(p0); }
    const a = path.join(dir, `f${pad(F)}_seq.png`); await g0(a);
    const p1 = await openPage(b0), g1 = await grabber(p1);
    await p1.evaluate(F => window.seekFrame(F), F); await settle(p1);
    const b = path.join(dir, `f${pad(F)}_solo.png`); await g1(b); await p1.close();
    const same = fs.readFileSync(a).equals(fs.readFileSync(b));
    console.log(`f${F}: ${same ? 'identical' : 'DIFFERENT (state carried between frames, Math.random, Date, a timer or a CSS transition)'}`);
    if (!same) bad++; else { fs.rmSync(a); fs.rmSync(b); }
  }
  await b0.close(); srv.close();
  console.log(bad ? `${bad} frame(s) differ: the pairs are kept in ${path.relative(FILM, dir)}` : 'determinism: PASS'); process.exit(bad ? 1 : 0);
}

// ---------------- frames / compare / full
const ranges = s => (s || '').split(',').filter(Boolean).map(r => r.split('-').map(Number));
const JOIN = ranges(process.env.JOIN), HI = ranges(process.env.HI);
const inR = (R, F) => R.some(([a, z]) => F >= a && F <= (z ?? a));
const NB = +(process.env.NBASE || 4), NFAST = +(process.env.NFAST || 16), NJ = +(process.env.NJOIN || 32), NH = +(process.env.NHI || 64), THR = +(process.env.THR || 8);
const SHUT = +(process.env.SHUTTER || meta.shutter || .5), TRAIL = process.env.SHUTTER_MODE === 'trail';
const offs = N => Array.from({ length: N }, (_, k) => TRAIL ? -SHUT * (1 - (k + .5) / N) : -SHUT / 2 + SHUT * (k + .5) / N);

async function worker(browser, page, part, wi) {
  const grab = await grabber(page);
  if (!MB) {
    for (const F of part) {
      if (process.env.SKIP_EXISTING === '1' && fs.existsSync(name(F))) continue;
      await page.evaluate(F => window.seekFrame(F), F); await settle(page); await grab(name(F));
      if (mode === 'full' && F % 100 === 0) console.log(`[w${wi}] frame ${F} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    return [];
  }
  const sub = path.join(FILM, 'out', `sub_${process.pid}_${wi}`); fs.mkdirSync(sub, { recursive: true });
  const py = spawn(PY, [path.join(ENGINE, 'mb.py')], { stdio: ['pipe', 'pipe', 'inherit'] });
  let buf = ''; const waiters = [];
  py.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); waiters.shift()(l); } });
  const ask = cmd => new Promise(r => { waiters.push(r); py.stdin.write(cmd + '\n'); });
  const shot = async (F, off, file) => { await page.evaluate(([F, o]) => window.seekSub(F, o), [F, off]); await settle(page); await grab(file); };
  const log = []; let prevF = null;
  const pageN = await page.evaluate(() => typeof window.SPEED === 'function');
  for (const F of part) {
    if (process.env.SKIP_EXISTING === '1' && fs.existsSync(name(F))) { prevF = null; continue; }
    let N, d = -1;
    if (inR(HI, F)) N = NH; else if (inR(JOIN, F)) N = NJ;
    else if (pageN) N = await page.evaluate(F => window.SUBN(F), F);
    else {
      const o0 = offs(NB)[0];
      if (prevF !== F - 1) { const q = path.join(sub, 'pre.png'); await shot(F - 1, o0, q); await ask(`DIFF\tm\t${q}`); fs.rmSync(q, { force: true }); }
      const s0 = path.join(sub, `f${F}_probe.png`); await shot(F, o0, s0);
      d = +(await ask(`DIFF\tm\t${s0}`)); fs.rmSync(s0, { force: true });
      N = d > THR ? NFAST : NB;
    }
    if (N <= 1) { await page.evaluate(F => window.seekFrame(F), F); await settle(page); await grab(name(F)); }
    else {
      const files = [];
      for (const [k, o] of offs(N).entries()) { const f = path.join(sub, `f${F}_${k}.png`); await shot(F, o, f); files.push(f); }
      const r = await ask(`AVG\t${name(F)}\t${files.join('\t')}`); if (r !== 'ok') console.log('AVG failed', F, r);
    }
    log.push(`${F}\t${d.toFixed(2)}\t${N}`); prevF = F;
    if (F % 50 === 0) console.log(`[w${wi}] frame ${F} N ${N} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  py.stdin.end(); fs.rmSync(sub, { recursive: true, force: true });
  return log;
}

const parts = chunks(list, NW);
const pool = [[b0, p0]];
for (let i = 1; i < parts.length; i++) { const b = await launch(chromium, process.env.GPU); pool.push([b, await openPage(b)]); }
const logs = await Promise.all(parts.map((part, i) => worker(pool[i][0], pool[i][1], part, i)));
for (const [b] of pool) await b.close();
srv.close();
if (MB && mode === 'full') { fs.mkdirSync(path.join(FILM, 'out'), { recursive: true });
  fs.writeFileSync(path.join(FILM, 'out', `mb_log_${list[0]}_${list[list.length - 1]}.tsv`), 'frame\tdiff\tN\n' + logs.flat().join('\n') + '\n'); }
if (mode === 'full') {   // encode.py reads this, so the MP4 runs at the page's own fps and only frames 0..LAST
  const mf = path.join(dir, '_meta.json'); const old = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {};
  fs.writeFileSync(mf, JSON.stringify({ ...old, fps: meta.fps, last: meta.last, w: meta.w * DSF, h: meta.h * DSF, page: PAGE }, null, 1));
}
console.log(`rendered ${list.length} frame(s) -> ${path.relative(FILM, dir) || '.'} (page FPS ${meta.fps}, ${MB && mode === 'full' ? 'motion blur' : 'single sample'}, ${NW} worker(s), ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (mode === 'compare') execFileSync(PY, [path.join(ENGINE, 'compare.py'), process.env.TAG || 'x', ...list.map(String)],
  { stdio: 'inherit', cwd: FILM, env: { ...process.env, OUT: process.env.OUT || '', FPS: String(meta.fps) } });
