/* Capture a landing page for the fly-over. Run FROM THE FILM FOLDER (the one holding flyover.config.json):

     node $SKILL/engines/flyover/capture.mjs probe      list what is on the page (headings, videos, buttons, cards,
                                                         fixed bars) with page coordinates -> cap/probe.json + cap/probe.png
     node $SKILL/engines/flyover/capture.mjs            the real capture -> cap/ (then stitch.py runs by itself)

   What the capture does, and the failure behind each step:
   - Desktop Chrome user agent, 1440x900 viewport at device scale 2 (sharp text when the camera gets close).
   - IntersectionObserver is forced "in view" for every element: in-view animations start at load and never reset on
     scroll (otherwise half the page captures in its "before" state).
   - A fake clock (Playwright clock): the page runs normally while it loads and scrolls, then time is PAUSED, so every
     JavaScript animation stops at one moment and the page chunks match each other. Card animations are then recorded
     frame by frame by stepping the paused clock 1/30 s at a time (cfg.sequences).
   - Scroll to the bottom in 400 px steps and back up: lazy images load and scroll animations finish.
   - Close cookie banners, chat bubbles and pop-ups (cfg.kill selectors + a text heuristic), twice: some arrive late.
   - Pause and seek the page's own videos BEFORE any screenshot, or a capture catches a random frame.
   - Hide sections that do not show the product (cfg.hideSections: heading text that starts each one).
   - Sticky and fixed elements are made static/absolute, so a sticky header appears once, at the top of the page.
   - The page is captured as VIEWPORT chunks while scrolling (not one fullPage shot): some site builders reflow
     100vh sections when Chromium captures beyond the viewport, so a full-page shot came out with stretched sections.
   - Each piece is captured alone on a transparent background with 28 px padding (its shadow and blur need the room).
   - Each product video is stepped 30 frames per second of video and captured inside its card (cfg.videos).
   Env: CONFIG (flyover.config.json), CHANNEL=chrome (use the installed Google Chrome: the bundled Chromium may not decode
   some sites' MP4/H.264 videos; probe shows videos with readyState 0 or width 0 when that happens), PLAYWRIGHT_DIR.
   Chromium cannot start inside the macOS sandbox: run this unsandboxed. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, chromiumArgs, serve, wirePage } from '../../lib/pw.mjs';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const FILM = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(FILM, process.env.CONFIG || 'flyover.config.json'), 'utf8'));
const mode = process.argv[2] || 'capture';
const VW = 1440, VH = 900, DSF = 2, PAD = 28, CAP = path.join(FILM, 'cap');
fs.mkdirSync(CAP, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let url = cfg.url, srv = null;
if (!/^https?:/.test(url)) {
  const f = [path.resolve(FILM, url), path.resolve(ENGINE, url)].find(p => fs.existsSync(p));
  if (!f) { console.error('page not found:', url); process.exit(1); }
  srv = await serve([path.dirname(f)]); url = srv.url + path.basename(f);
}
const { chromium } = loadPlaywright([FILM]);
const b = await chromium.launch({ args: [...chromiumArgs('cpu'), '--disable-blink-features=AutomationControlled', '--autoplay-policy=no-user-gesture-required'], ...(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {}) });
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF, locale: 'en-US', colorScheme: 'light', reducedMotion: 'no-preference',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36' });
await ctx.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  const R = () => Promise.resolve();
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; this.t = new Set(); }
    observe(el) { this.t.add(el); R().then(() => { if (!this.t.has(el)) return; const r = el.getBoundingClientRect();
      this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1, boundingClientRect: r, intersectionRect: r, rootBounds: null, time: performance.now() }], this); }); }
    unobserve(el) { this.t.delete(el); } disconnect() { this.t.clear(); } takeRecords() { return []; }
  };
});
await ctx.clock.install();
const p = await ctx.newPage(); wirePage(p);
try { await p.goto(url, { waitUntil: 'load', timeout: 90000 }); } catch (e) { console.log('goto:', e.message.slice(0, 100), '(continuing)'); }
await sleep(3000);

const kill = () => p.evaluate(sel => {
  const gone = [];
  for (const s of sel) document.querySelectorAll(s).forEach(e => { gone.push(s); e.remove(); });
  for (const e of [...document.querySelectorAll('body *')]) {
    const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const r = e.getBoundingClientRect(), txt = (e.innerText || '').slice(0, 400);
    const small = r.width * r.height < innerWidth * innerHeight * .6;
    if (small && (/cookie|consent|we use|privacy settings|accept all/i.test(txt) || (e.querySelector('iframe') && r.width < 500))) { gone.push((e.className + '').slice(0, 30) || e.tagName); e.remove(); }
  }
  return gone;
}, cfg.kill || []);
console.log('closed:', await kill());
await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'));
for (let y = 0; y < 40000; y += 400) { const h = await p.evaluate(y => { window.scrollTo(0, y); return document.documentElement.scrollHeight; }, y); await sleep(160); if (y > h) break; }
await sleep(2500); await p.evaluate(() => window.scrollTo(0, 0)); await sleep(1500);
const imgs = await p.evaluate(async () => { const L = [...document.images]; await Promise.all(L.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 8000); }))); return [L.length, L.filter(i => i.complete && i.naturalWidth > 0).length]; });
console.log('images loaded', imgs[1], 'of', imgs[0]);
console.log('closed (second pass):', await kill());

// ------------------------------------------------------------------ probe
if (mode === 'probe') {
  const info = await p.evaluate(() => {
    const Y = r => Math.round(r.y + scrollY), box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Y(r), Math.round(r.width), Math.round(r.height)]; };
    const vis = e => { const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05 && e.getBoundingClientRect().width > 0; };
    const sel = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const heads = [...document.querySelectorAll('h1,h2,h3')].filter(vis).map(h => ({ tag: h.tagName, text: h.innerText.trim().slice(0, 60), box: box(h) }));
    const videos = [...document.querySelectorAll('video')].map(v => ({ sel: sel(v), src: (v.currentSrc || '').slice(0, 90), box: box(v), readyState: v.readyState, videoWidth: v.videoWidth, duration: v.duration }));
    const iframes = [...document.querySelectorAll('iframe')].filter(vis).map(f => ({ src: (f.src || '').slice(0, 90), box: box(f) }));
    const buttons = [...document.querySelectorAll('a,button')].filter(vis).filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return r.height >= 30 && r.height <= 72 && r.width <= 420 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)'; }).slice(0, 30).map(e => ({ sel: sel(e), text: e.innerText.trim().slice(0, 30), box: box(e), bg: getComputedStyle(e).backgroundColor }));
    const cards = [...document.querySelectorAll('body *')].filter(vis).filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return parseFloat(cs.borderTopLeftRadius) >= 8 && r.width >= 120 && r.width <= 1240 && r.height >= 60 && r.height <= 1000 && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || cs.borderTopWidth !== '0px' || cs.boxShadow !== 'none' || e.querySelector('video,img')); })
      .map(e => ({ sel: sel(e), box: box(e), text: (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40), media: !!e.querySelector('video,img,canvas') })).slice(0, 80);
    const chips = [...document.querySelectorAll('body *')].filter(vis).filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return parseFloat(cs.borderTopLeftRadius) >= 6 && r.width >= 24 && r.width < 420 && r.height >= 20 && r.height < 120 && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || cs.borderTopWidth !== '0px'); })
      .map(e => ({ sel: sel(e), box: box(e), text: (e.innerText || '').trim().slice(0, 30) })).slice(0, 60);
    const fixed = [...document.querySelectorAll('body *')].filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position)).map(e => ({ sel: sel(e), pos: getComputedStyle(e).position, box: box(e), text: (e.innerText || '').slice(0, 40) }));
    const footer = document.querySelector('footer');
    return { H: document.documentElement.scrollHeight, heads, videos, iframes, buttons, cards, chips, fixed, footerY: footer ? box(footer)[1] : null,
      bg: getComputedStyle(document.body).backgroundColor, font: getComputedStyle(document.body).fontFamily };
  });
  fs.writeFileSync(path.join(CAP, 'probe.json'), JSON.stringify(info, null, 1));
  await p.screenshot({ path: path.join(CAP, 'probe.png'), fullPage: true, scale: 'css' });
  console.log(`page height ${info.H}, footer at ${info.footerY}, background ${info.bg}, font ${info.font}`);
  console.log('headings:'); for (const h of info.heads) console.log(`  ${h.tag} y ${h.box[1]}  "${h.text}"`);
  console.log('videos:'); for (const v of info.videos) console.log(`  ${v.sel} box ${v.box}  readyState ${v.readyState} width ${v.videoWidth} dur ${v.duration}` + (v.readyState === 0 || !v.videoWidth ? '  <- NOT DECODING: try CHANNEL=chrome' : ''));
  if (info.iframes.length) console.log('iframes (embedded players cannot be stepped; capture a screen recording instead):', info.iframes);
  console.log('buttons:'); for (const x of info.buttons) console.log(`  ${x.sel} "${x.text}" box ${x.box}`);
  console.log('card-like boxes (first 80):'); for (const c of info.cards) console.log(`  ${c.sel} box ${c.box}${c.media ? ' [media]' : ''} "${c.text}"`);
  console.log('chips, pills, icons:'); for (const c of info.chips) console.log(`  ${c.sel} box ${c.box} "${c.text}"`);
  console.log('fixed/sticky:'); for (const f of info.fixed) console.log(`  ${f.pos} ${f.sel} box ${f.box} "${f.text}"`);
  console.log('-> cap/probe.json, cap/probe.png. Pick the pieces, write them into flyover.config.json, then run the capture.');
  await b.close(); srv && srv.close(); process.exit(0);
}

// ------------------------------------------------------------------ capture
// videos: stop them on their start frame before anything is captured
await p.evaluate(V => Promise.all((V || []).map(async (v, i) => { const el = document.querySelector(v.select); if (!el) return;
  el.setAttribute('data-vid', String(i)); el.pause(); el.loop = false; el.currentTime = v.start || 0;
  await new Promise(r => { el.onseeked = r; setTimeout(r, 3000); }); })), cfg.videos || []);
// freeze the page's time: every JS animation stops here
const now = await p.evaluate(() => Date.now()); await ctx.clock.pauseAt(now + 400);
const res = await p.evaluate(([cfg]) => {
  const out = { missing: [], removed: [], fixes: [] };
  const H0 = document.documentElement.scrollHeight;
  // headings first, then other text; never inside the header, nav or footer (a nav link called "Pricing" is not the
  // pricing section: the size guard below caught that once, a 73 px "section")
  const all = [...document.querySelectorAll('h1,h2,h3,h4'), ...document.querySelectorAll('p,div,span')].filter(el => !el.closest('header,nav,footer'));
  for (const t of cfg.hideSections || []) {
    const h = all.find(el => el.children.length < 3 && el.getBoundingClientRect().height > 0 && el.innerText && el.innerText.trim().startsWith(t));
    if (!h) { out.removed.push([t, 'NOT FOUND']); continue; }
    // climb to the section: the highest ancestor that is still a real box below the page-height container
    let e = h, sec = h;
    while (e.parentElement) { const pr = e.parentElement.getBoundingClientRect(); if (pr.height >= H0 * .6) break; e = e.parentElement; if (getComputedStyle(e).display !== 'contents' && e.getBoundingClientRect().height > 0) sec = e; }
    const r = sec.getBoundingClientRect();
    if (r.height > 2500 || r.height < 120) { out.removed.push([t, 'SKIPPED: section height ' + Math.round(r.height)]); continue; }
    out.removed.push([t, Math.round(r.y + scrollY), Math.round(r.height)]); sec.style.setProperty('display', 'none', 'important');
  }
  for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e);
    if (cs.position === 'sticky') { e.style.setProperty('position', 'static', 'important'); out.fixes.push('sticky ' + (e.className + '').slice(0, 24)); }
    else if (cs.position === 'fixed' && e.getBoundingClientRect().width > 50) { e.style.setProperty('position', 'absolute', 'important'); out.fixes.push('fixed ' + (e.className + '').slice(0, 24)); } }
  window.scrollTo(0, 0);
  const ALL = [...document.body.querySelectorAll('*')].map(e => { const r = e.getBoundingClientRect(); return [e, r.x, r.y + scrollY, r.width, r.height]; }).filter(q => q[3] > 14 && q[4] > 12);
  const vis = e => { for (let k = e, i = 0; k && i < 8; k = k.parentElement, i++) { const cs = getComputedStyle(k); if (cs.visibility === 'hidden' || +cs.opacity < .98 || cs.display === 'none') return false; } return true; };
  for (const pc of cfg.pieces || []) {
    let best = null;
    if (pc.select) best = document.querySelector(pc.select);
    else if (pc.pick) { const [x, y, maxW, maxH] = pc.pick; let ba = 0;   // the largest visible element under that page point, under maxW
      for (const [e, ex, ey, w, h] of ALL) { if (x < ex || x > ex + w || y < ey || y > ey + h || w > maxW || h > (maxH || maxW * 1.3)) continue;
        if (e.querySelector('[data-layer]') || e.closest('[data-layer]') || !vis(e)) continue; if (w * h > ba) { ba = w * h; best = e; } } }
    if (best) best.setAttribute('data-layer', pc.name); else out.missing.push(pc.name);
  }
  return out;
}, [cfg]);
console.log('hidden sections:', JSON.stringify(res.removed)); console.log('made static:', res.fixes.length);
if (res.missing.length) console.log('PIECES NOT FOUND (fix select/pick in the config):', res.missing);
await sleep(600);
const meta = await p.evaluate(() => {
  const L = {}; for (const e of document.querySelectorAll('[data-layer]')) { const r = e.getBoundingClientRect();
    L[e.dataset.layer] = { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, rad: parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0 }; }
  const heads = [...document.querySelectorAll('h1,h2')].filter(h => h.offsetParent && h.getBoundingClientRect().height > 0).map(h => [h.innerText.slice(0, 44).replace(/\n/g, ' '), Math.round(h.getBoundingClientRect().y + scrollY)]);
  const footer = document.querySelector('footer');
  const vids = [...document.querySelectorAll('[data-vid]')].map(v => { const r = v.getBoundingClientRect(); return { i: +v.dataset.vid, rect: { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }, dur: v.duration }; });
  return { L, heads, footerY: footer ? footer.getBoundingClientRect().y + scrollY : null, H: document.documentElement.scrollHeight, vids };
});
const heroPiece = (cfg.pieces || []).find(x => x.kind === 'hero-card' && meta.L[x.name]);
meta.HERO_H = (cfg.camera || {}).heroH ?? (heroPiece ? Math.round(meta.L[heroPiece.name].y + meta.L[heroPiece.name].h + 30) : 1160);
meta.LANDW = (cfg.camera || {}).landW ?? Math.min(1018, Math.floor(829 * 1440 / meta.HERO_H));
meta.YFOOT = (cfg.camera || {}).yfoot ?? Math.round((meta.footerY || meta.H - 600) - 480);
console.log(`page ${meta.H} px, footer ${meta.footerY}, hero region ${meta.HERO_H} px -> lands ${meta.LANDW} wide, glide target ${meta.YFOOT}, ${Object.keys(meta.L).length} pieces`);
if (process.env.DRY) { await p.screenshot({ path: path.join(CAP, 'dry_top.png') }); fs.writeFileSync(path.join(CAP, 'layers.json'), JSON.stringify(meta, null, 1)); await b.close(); process.exit(0); }

const H = meta.H;
const setCSS = async css => { await p.evaluate(css => { let s = document.getElementById('capcss'); if (!s) { s = document.createElement('style'); s.id = 'capcss'; document.head.appendChild(s); } s.textContent = css; }, css); await sleep(120); };
const scrollTo = async y => { const sy = await p.evaluate(y => { window.scrollTo(0, y); return scrollY; }, y); await sleep(150); return sy; };
const HIDE = '[data-layer],[data-layer] *{visibility:hidden!important}';
// ---- page chunks, pieces hidden ('page', the floor of the film) and visible ('full', for checking)
fs.mkdirSync(path.join(CAP, 'raw'), { recursive: true });
const chunks = []; for (let s = 0; ; s += VH) { const sc = Math.min(s, Math.max(0, H - VH)); chunks.push(sc); if (sc >= H - VH) break; }
for (const [tag, css] of [['page', HIDE], ['full', '']]) { await setCSS(css);
  for (const s of chunks) { const sy = await scrollTo(s); if (Math.abs(sy - s) > 1) console.log('scroll mismatch', s, sy);
    await p.screenshot({ path: path.join(CAP, 'raw', `${tag}_${String(s).padStart(5, '0')}.png`), clip: { x: 0, y: 0, width: VW, height: VH } }); } }
fs.writeFileSync(path.join(CAP, 'raw', 'chunks.json'), JSON.stringify({ H, chunks, VH, S: DSF }));
// ---- pieces alone on transparent
const ISO = 'html,body{background:transparent!important}body *{visibility:hidden!important}[data-cur],[data-cur] *{visibility:visible!important}[data-cur] [data-layer],[data-cur] [data-layer] *{visibility:hidden!important}';
const iso = n => p.evaluate(n => { document.querySelectorAll('[data-cur]').forEach(e => e.removeAttribute('data-cur')); document.querySelector(`[data-layer="${n}"]`).setAttribute('data-cur', '1'); }, n);
async function shotPiece(r, file) {
  if (r.h + 2 * PAD <= VH) { const top = Math.max(0, Math.min(H - VH, Math.round(r.y - PAD - (VH - r.h - 2 * PAD) / 2))), sy = await scrollTo(top);
    await p.screenshot({ path: file, omitBackground: true, clip: { x: r.x - PAD, y: r.y - PAD - sy, width: r.w + 2 * PAD, height: r.h + 2 * PAD } }); }
  else { await scrollTo(0); await p.screenshot({ path: file, omitBackground: true, fullPage: true, clip: { x: r.x - PAD, y: r.y - PAD, width: r.w + 2 * PAD, height: r.h + 2 * PAD } }); }
}
fs.mkdirSync(path.join(CAP, 'L'), { recursive: true });
const BG = Object.fromEntries((cfg.pieces || []).filter(x => x.bg).map(x => [x.name, x]));   // see-through cards get the colour the viewer sees behind them
for (const [n, r] of Object.entries(meta.L)) { await iso(n);
  await setCSS(ISO + (BG[n] ? `[data-cur]{background:${BG[n].bg}!important;border-radius:${BG[n].radius ?? r.rad}px!important}` : ''));
  await shotPiece(r, path.join(CAP, 'L', `${n}.png`)); }
// ---- videos, 30 frames per second of video, inside their piece (transparent) or on the page
meta.vid = [];
for (const [i, v] of (cfg.videos || []).entries()) {
  const mv = meta.vids.find(x => x.i === i); if (!mv) { console.log('video not found:', v.select); continue; }
  const name = v.piece || `v${i}`, piece = v.piece && meta.L[v.piece], dir = path.join(CAP, 'vid', name); fs.mkdirSync(dir, { recursive: true });
  const secs = v.seconds || Math.min(10, mv.dur || 4), n = Math.round(secs * 30), ext = piece ? 'png' : 'jpg';
  if (piece) { await iso(v.piece); await setCSS(ISO); } else await setCSS(HIDE);
  const r = piece || mv.rect;
  for (let k = 0; k < n; k++) {
    // the in-page clock is paused (its setTimeout never fires), so the timeout lives on the node side
    await Promise.race([p.evaluate(([i, t]) => new Promise(res => { const el = document.querySelector(`[data-vid="${i}"]`); el.onseeked = () => res(); el.currentTime = t; }), [i, (v.start || 0) + (k + 0.5) / 30]), sleep(3000)]);   // mid-frame: k / 30 exactly can land on the previous frame
    await sleep(40);
    const file = path.join(dir, `f${String(k).padStart(4, '0')}.${ext}`);
    if (piece) await shotPiece(r, file);
    else { const top = Math.max(0, Math.min(H - VH, Math.round(r.y - (VH - r.h) / 2))), sy = await scrollTo(top);
      await p.screenshot({ path: file, type: 'jpeg', quality: 92, clip: { x: r.x, y: r.y - sy, width: r.w, height: Math.min(r.h, VH) } }); }
  }
  meta.vid.push({ name, mode: piece ? 'piece' : 'page', n, ext, rect: mv.rect }); console.log('video', name, n, 'frames');
}
// ---- the cards' own animations, frame by frame on the paused clock
meta.seq = [];
for (const s of cfg.sequences || []) { const r = meta.L[s.piece]; if (!r) { console.log('sequence piece not found:', s.piece); continue; }
  await iso(s.piece); await setCSS(ISO); const dir = path.join(CAP, 'seq', s.piece); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < s.frames; i++) { if (i) await ctx.clock.runFor(Math.round(1000 / 30)); await shotPiece(r, path.join(dir, `f${String(i).padStart(4, '0')}.png`)); }
  meta.seq.push({ piece: s.piece, n: s.frames }); console.log('sequence', s.piece, s.frames, 'frames'); }
// ---- the official mark from the page itself (cfg.mark.fromPage = a selector), alone on transparent
if (cfg.mark && cfg.mark.fromPage) {
  const ok = await p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; document.querySelectorAll('[data-cur]').forEach(x => x.removeAttribute('data-cur')); e.setAttribute('data-cur', '1'); return true; }, cfg.mark.fromPage);
  if (ok) { await setCSS(ISO); const r = await p.evaluate(sel => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height }; }, cfg.mark.fromPage);
    const sy = await scrollTo(Math.max(0, r.y - 100)); await p.screenshot({ path: path.join(CAP, 'mark.png'), omitBackground: true, clip: { x: r.x, y: r.y - sy, width: r.w, height: r.h } }); meta.mark = 'cap/mark.png'; }
  else console.log('mark selector not found:', cfg.mark.fromPage);
}
delete meta.vids;
fs.writeFileSync(path.join(CAP, 'layers.json'), JSON.stringify(meta, null, 1));
await b.close(); srv && srv.close();
const py = spawnSync(process.env.PYTHON || 'python3', [path.join(ENGINE, 'stitch.py')], { cwd: FILM, stdio: 'inherit' });
console.log(py.status === 0 ? 'capture done. Look at cap/full_small.png and cap/chk_layers.jpg (every piece on magenta) before building anything.' : 'stitch.py failed');
