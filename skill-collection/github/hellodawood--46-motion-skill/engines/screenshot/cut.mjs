/* Cut a product screen into animatable pieces, from its own HTML (a local file or a URL you are allowed to capture).
   Run FROM THE FILM FOLDER (the one holding cut.json):   node $SKILL/engines/screenshot/cut.mjs
   For a static PNG screenshot instead, use unmatte.py.

   Writes pieces/:
     base.png         the whole screen at `scale` (2 = sharp up to a ~2.5x camera push)
     base_empty.png   the screen with EVERY piece hidden: the floor the pieces sit on
     <name>.png       each piece alone on a transparent background; a piece's child pieces are hidden in it, so a card
                      image is its frame and its rows are separate pieces
     glyphs/<name>/   for "number" pieces: every glyph ($ , . + - 0-9) rendered in the piece's OWN font, size and colour,
                      captured as sprites, so a rolling odometer matches the real pixels without shipping the font
     pieces.json      { W, H, scale, bg, pieces: [{ name, file, box: [x0, y0, x1, y1] (CSS px), parent, number?, chart? }] }
   "number": true  -> also records each character's box and the text baseline (a zero-size inline-block probe sits on
                      the baseline exactly), so typeset digits land on the real glyphs' positions
   "chart": "<svg path selector>" -> the line sampled every 1 px of its length, in page coordinates (for draw-on)
   Rule: at rest, always show the real pixels. Typeset digits only while they move, and cut back to the real piece
   on the frame the value lands.
   Privacy: hide or replace anything private before cutting (cfg.hide: selectors removed; cfg.replace: [[selector, text]]).
   Chromium cannot start inside the macOS sandbox: run this unsandboxed. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, chromiumArgs, serve, wirePage } from '../../lib/pw.mjs';

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const FILM = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(FILM, process.env.CONFIG || 'cut.json'), 'utf8'));
const [VW, VH] = cfg.viewport || [1440, 900], S = cfg.scale || 2, OUT = path.join(FILM, 'pieces');
fs.mkdirSync(path.join(OUT, 'glyphs'), { recursive: true });
let url = cfg.url, srv = null;
if (!/^https?:/.test(url)) { const f = [path.resolve(FILM, url), path.resolve(ENGINE, url)].find(p => fs.existsSync(p)); if (!f) { console.error('not found:', url); process.exit(1); }
  srv = await serve([path.dirname(f)]); url = srv.url + path.basename(f); }
const { chromium } = loadPlaywright([FILM]);
const b = await chromium.launch({ args: chromiumArgs('cpu') });
const p = await b.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: S }); wirePage(p);
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
await p.evaluate(c => { for (const s of c.hide || []) document.querySelectorAll(s).forEach(e => e.remove());
  for (const [s, t] of c.replace || []) document.querySelectorAll(s).forEach(e => { e.textContent = t; });
  document.documentElement.style.overflow = 'hidden'; }, cfg);
const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
const setCSS = css => p.evaluate(css => { let s = document.getElementById('cutcss'); if (!s) { s = document.createElement('style'); s.id = 'cutcss'; document.head.appendChild(s); } s.textContent = css; }, css);
const missing = await p.evaluate(P => { const m = []; for (const q of P) { const e = document.querySelector(q.select); if (e) e.setAttribute('data-piece', q.name); else m.push(q.name); } return m; }, cfg.pieces);
if (missing.length) console.log('NOT FOUND:', missing);
await p.screenshot({ path: path.join(OUT, 'base.png') });
await setCSS('[data-piece],[data-piece] *{visibility:hidden!important}');
await p.screenshot({ path: path.join(OUT, 'base_empty.png') });
const ISO = 'html,body{background:transparent!important}body *{visibility:hidden!important}[data-cur],[data-cur] *{visibility:visible!important}[data-cur] [data-piece],[data-cur] [data-piece] *{visibility:hidden!important}';
const meta = { W: VW, H: VH, scale: S, bg, pieces: [] };
for (const q of cfg.pieces) {
  if (missing.includes(q.name)) continue;
  const info = await p.evaluate(([q]) => {
    document.querySelectorAll('[data-cur]').forEach(e => e.removeAttribute('data-cur'));
    const e = document.querySelector(`[data-piece="${q.name}"]`); e.setAttribute('data-cur', '1');
    const r = e.getBoundingClientRect(), pad = q.pad || 0, o = { box: [r.x - pad, r.y - pad, r.x + r.width + pad, r.y + r.height + pad] };
    if (q.number) {
      const t = typeof q.number === 'string' ? e.querySelector(q.number) : e, cs = getComputedStyle(t), txt = t.textContent.trim();
      const node = [...t.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()) || t.firstChild, chars = [];
      const off = node.textContent.indexOf(txt[0]);
      for (let i = 0; i < txt.length; i++) { const rg = document.createRange(); rg.setStart(node, off + i); rg.setEnd(node, off + i + 1); const b = rg.getBoundingClientRect(); chars.push({ c: txt[i], x: b.x, w: b.width }); }
      const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; t.appendChild(probe);
      const baseline = probe.getBoundingClientRect().top; probe.remove();
      // longhands: the computed 'font' shorthand comes back EMPTY when font-variant-numeric is set, and the sprites then
      // render in the default 16 px font (that happened)
      o.number = { text: txt, chars, baseline, style: { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle,
        fontStretch: cs.fontStretch, letterSpacing: cs.letterSpacing, color: cs.color, fontVariantNumeric: cs.fontVariantNumeric, fontFeatureSettings: cs.fontFeatureSettings } };
    }
    if (q.chart) {
      const pth = document.querySelector(q.chart), L = pth.getTotalLength(), M = pth.getScreenCTM(), pts = [];
      for (let s = 0; s <= L; s += 1) { const a = pth.getPointAtLength(s), w = new DOMPoint(a.x, a.y).matrixTransform(M); pts.push([+w.x.toFixed(2), +w.y.toFixed(2)]); }
      const cs = getComputedStyle(pth); o.chart = { path: pts, stroke: cs.stroke, width: parseFloat(cs.strokeWidth) * (M.a || 1) };
    }
    return o;
  }, [q]);
  await setCSS(ISO);
  const [x0, y0, x1, y1] = info.box;
  await p.screenshot({ path: path.join(OUT, `${q.name}.png`), omitBackground: true, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
  const rec = { name: q.name, file: `${q.name}.png`, box: info.box.map(v => +v.toFixed(2)), parent: q.parent || null };
  if (info.chart) rec.chart = info.chart;
  if (info.number) {   // glyph sprites in the piece's own style
    const g = info.number, set = [...new Set([...'0123456789', ...g.text])];
    const sprites = await p.evaluate(([st, set]) => {
      document.querySelectorAll('[data-cur]').forEach(e => e.removeAttribute('data-cur'));   // only the glyphs may show
      const host = document.createElement('div'); host.id = 'glyphhost'; host.setAttribute('data-cur', '1');
      host.style.cssText = 'position:fixed;left:0;top:0;display:flex;gap:40px;padding:20px;visibility:visible';
      const out = [];
      for (const c of set) { const s = document.createElement('span'); s.style.cssText = 'display:inline-block;padding:.25em .2em;line-height:1.6;white-space:pre'; for (const k in st) s.style[k] = st[k];
        s.textContent = c; const pr = document.createElement('span'); pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; s.appendChild(pr); host.appendChild(s); out.push([c, s, pr]); }
      document.body.appendChild(host);
      return out.map(([c, s, pr]) => { const r = s.getBoundingClientRect(), cs = getComputedStyle(s), pl = parseFloat(cs.paddingLeft), pr2 = parseFloat(cs.paddingRight);
        return { c, x: r.x, y: r.y, w: r.width, h: r.height, origin: pl, adv: r.width - pl - pr2, baseline: pr.getBoundingClientRect().top - r.y }; });
    }, [g.style, set]);
    fs.mkdirSync(path.join(OUT, 'glyphs', q.name), { recursive: true });
    rec.number = { text: g.text, chars: g.chars.map(c => ({ c: c.c, x: +c.x.toFixed(2), w: +c.w.toFixed(2) })), baseline: +g.baseline.toFixed(2), glyphs: {} };
    for (const sp of sprites) { const f = `glyphs/${q.name}/g${sp.c.charCodeAt(0)}.png`;
      await p.screenshot({ path: path.join(OUT, f), omitBackground: true, clip: { x: sp.x, y: sp.y, width: sp.w, height: sp.h } });
      rec.number.glyphs[sp.c] = { file: f, w: +sp.w.toFixed(2), h: +sp.h.toFixed(2), origin: +sp.origin.toFixed(2), adv: +sp.adv.toFixed(2), baseline: +sp.baseline.toFixed(2) }; }
    await p.evaluate(() => document.getElementById('glyphhost').remove());
  }
  meta.pieces.push(rec);
  await setCSS('');
}
fs.writeFileSync(path.join(OUT, 'pieces.json'), JSON.stringify(meta, null, 1));
await b.close(); srv && srv.close();
console.log(`pieces/: base.png, base_empty.png, ${meta.pieces.length} pieces (scale ${S}, background ${bg})`);
