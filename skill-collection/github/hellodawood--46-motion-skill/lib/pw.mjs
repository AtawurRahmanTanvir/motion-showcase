/* Shared browser helpers for every engine: find Playwright, launch Chromium with the right flags, serve a folder over
   http, capture frames fast, check the disk.

   Env:
     PLAYWRIGHT_DIR   folder whose node_modules holds playwright (or playwright-core). Searched first.
     GPU              'cpu' (default for DOM films), 'gpu' (real graphics chip, for WebGL films), 'swiftshader'
                      (Chrome's software GPU: slow, but WebGL works anywhere)
     GPU_ANGLE        override the ANGLE backend in gpu mode (metal | d3d11 | vulkan | gl)
     CHROMIUM_ARGS    extra flags, space separated
   Chromium cannot start inside the macOS sandbox Claude Code runs Bash in: run render commands unsandboxed. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

export const LIB = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.dirname(LIB);   // the skill's code root (package.json + node_modules live here after `npm i`)

export function loadPlaywright(extra = []) {
  const bases = [process.env.PLAYWRIGHT_DIR, process.cwd(), ...extra, ROOT, LIB].filter(Boolean);
  for (const b of bases) for (const name of ['playwright', 'playwright-core']) {
    try { return createRequire(path.join(path.resolve(b), 'noop.js'))(name); } catch { /* try the next one */ }
  }
  console.error('playwright not found. Fix: in the skill folder run `npm i && npx playwright install chromium`,\n' +
    'or set PLAYWRIGHT_DIR to a folder whose node_modules holds playwright.');
  process.exit(1);
}

// Flags. --font-render-hinting=none: glyph shapes match the design tools. --force-color-profile=srgb: no display profile
// leaks into the pixels. GPU mode: ANGLE on the platform's own graphics API (Metal on a Mac was the TESTED path).
export function chromiumArgs(mode = process.env.GPU || 'cpu') {
  const a = ['--allow-file-access-from-files', '--font-render-hinting=none', '--force-color-profile=srgb', '--hide-scrollbars'];
  if (mode === 'gpu') {
    const angle = process.env.GPU_ANGLE || ({ darwin: 'metal', win32: 'd3d11' })[process.platform] || 'vulkan';
    a.push('--enable-gpu', '--ignore-gpu-blocklist', `--use-angle=${angle}`, '--enable-unsafe-swiftshader');
    if (angle === 'vulkan') a.push('--enable-features=Vulkan');
  } else if (mode === 'swiftshader') {
    a.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist');
  }
  // never add --disable-gpu: WebGL then draws nothing and the render still exits without an error
  if (process.env.CHROMIUM_ARGS) a.push(...process.env.CHROMIUM_ARGS.split(/\s+/).filter(Boolean));
  return a;
}

export async function launch(chromium, mode) {
  try { return await chromium.launch({ args: chromiumArgs(mode), timeout: 60000 }); }
  catch (e) {
    const m = String(e.message || e);
    if (/bootstrap_check_in|Permission denied|sandbox/i.test(m)) console.error('Chromium was blocked by the OS sandbox. Run this command outside the sandbox.');
    else if (/Executable doesn't exist|browserType\.launch/i.test(m)) console.error('Chromium is missing: run `npx playwright install chromium`.');
    throw e;
  }
}

// Which renderer WebGL really got. 'SwiftShader' in gpu mode means the real GPU was not used (slow, sometimes wrong).
export async function rendererName(page) {
  return page.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!g) return 'no WebGL';
    const e = g.getExtension('WEBGL_debug_renderer_info');
    return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER);
  });
}

// Log page errors: a script error stops the page, window.ready never comes, and the render waits until its timeout.
export function wirePage(page, tag = '') {
  page.on('pageerror', e => console.log(`${tag}PAGE ERROR`, e.message));
  page.on('console', m => { if (m.type() === 'error' || /^(LOAD ERR|INIT)/.test(m.text())) console.log(`${tag}CONSOLE`, m.text()); });
}

// Static server over several roots (the film folder first, then the engine folder), no caching: a cached linked script
// is how a browser check reads OLD code while the file on disk is new.
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', css: 'text/css',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif',
  woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm',
  wav: 'audio/wav', mp3: 'audio/mpeg', wasm: 'application/wasm', txt: 'text/plain' };
export function serve(roots) {
  roots = roots.filter(Boolean).map(r => path.resolve(r));
  const srv = http.createServer((q, r) => {
    const rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '');
    for (const root of roots) {
      const f = path.join(root, rel);
      if (!f.startsWith(root)) break;                               // no escaping the roots
      if (fs.existsSync(f) && fs.statSync(f).isFile()) {
        const size = fs.statSync(f).size, type = MIME[f.split('.').pop().toLowerCase()] || 'application/octet-stream';
        const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
        // video seeking needs byte ranges, or currentTime stays 0 and every captured video frame is the first one
        if (m) {
          const s = m[1] === '' ? Math.max(0, size - +m[2]) : +m[1];
          const e = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], size - 1) : size - 1;
          r.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${e}/${size}`, 'Content-Length': e - s + 1,
            'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
          fs.createReadStream(f, { start: s, end: e }).pipe(r); return;
        }
        r.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
        fs.createReadStream(f).pipe(r); return;
      }
    }
    r.writeHead(404); r.end();
  });
  return new Promise(res => {
    srv.on('error', e => {
      console.error(e.code === 'EPERM'
        ? 'Cannot open a local web server (EPERM): run this command outside the Claude Code sandbox, or set ' +
          'sandbox.network.allowLocalBinding: true (setup.md, Running inside Claude Code).'
        : 'local server failed: ' + e.message);
      process.exit(1);
    });
    srv.listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() }));
  });
}

// CDP capture with optimizeForSpeed: MEASURED about 3x faster than page.screenshot on a heavy frame (198 vs 644 ms).
// Lossless PNG either way. Captures the viewport at the page's device scale factor.
// At a device scale factor other than 1 (DSF=2 for 4K stills) the CDP capture still returned 1920x1080 (TESTED), so
// those captures go through page.screenshot, which honours the device scale.
export async function grabber(page) {
  const dsf = await page.evaluate(() => window.devicePixelRatio);
  if (dsf !== 1) return async file => { await page.screenshot({ path: file }); };
  const cdp = await page.context().newCDPSession(page);
  return async file => {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  };
}

// Waits for images to decode and two animation frames, so the screenshot shows the frame that was drawn last.
export async function settle(page) {
  await page.evaluate(async () => {
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

// "1-5,9,12-14" -> [1,2,3,4,5,9,12,13,14]
export function frameList(spec) {
  return String(spec || '').split(',').filter(Boolean).flatMap(t => {
    const m = t.match(/^(\d+)-(\d+)$/);
    if (m) { const a = +m[1], z = +m[2]; return Array.from({ length: z - a + 1 }, (_, i) => a + i); }
    return [+t];
  });
}

// Free disk check. A full disk once made iCloud evict node_modules to "dataless" placeholders, and every Playwright
// launch after that hung forever. Subframe renders write gigabytes; check before starting.
export function checkDisk(dir, needGB = 5) {
  try {
    const s = fs.statfsSync(dir), free = s.bavail * s.bsize / 1e9;
    if (free < needGB) console.log(`WARNING: only ${free.toFixed(1)} GB free in ${dir} (want ${needGB} GB). Free space before a long render.`);
    return free;
  } catch { return null; }
}

export const pad = (F, n = +(process.env.PAD || 4)) => String(F).padStart(n, '0');

// Split a list into n contiguous chunks (one per worker: each worker gets its own browser PROCESS; pages inside one
// browser share its compositor and capture one at a time, MEASURED ~65 vs ~450 subframes/min with 8 workers).
export function chunks(list, n) {
  n = Math.max(1, Math.min(n, list.length)); const out = [], k = Math.ceil(list.length / n);
  for (let i = 0; i < list.length; i += k) out.push(list.slice(i, i + k));
  return out;
}
