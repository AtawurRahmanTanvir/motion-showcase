/* ui2d: the 2D screenshot-to-motion engine (Canvas 2D). A film = pieces/ (cut.mjs or unmatte.py) + scene.js.
   Every frame is a pure function: seekFrame(F). No timers, no randomness, no state carried between frames.
   scene.js calls SCENE({ fps, frames, loop, setup(api), camera(F), layers(F, api) }):
     setup(api)      runs once after pieces load: build tracks, charts, odometers (api.lib = SSLIB)
     camera(F)       -> { s, cx, cy }: s = screen px per base px, (cx, cy) = base point at the screen centre
     layers(F, api)  -> draw ops in base coords, bottom first:
                        api.floor()                     the screen with every piece hidden (base_empty.png)
                        api.piece(name, {dx, dy, a, scale, ox, oy, clip})   a piece at its own box
                        { draw: ctx => ..., id, mx, my }                     custom drawing (odometer, chart reveal)
   Motion blur: the engine measures how far anything moves on screen within the shutter (every op's position and the
   frame corners) and averages enough subframes that copies are <= 1.5 px apart (1 sample when still: a hold is exact).
   Debug: window.REF = 1 draws the real screenshot (base.png) under the same camera (compare rest frames to it);
   window.CAM = {s, cx, cy} pins the camera; window.FORCE_N forces the sample count. */
(function () {
const S = window.SSLIB;
let SC = null; const IMG = {}, GLY = {}; let PJ = null, PM = {};
window.SCENE = sc => { SC = sc; };
const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => i.decode().then(() => res(i), () => res(i)); i.onerror = () => rej(new Error('missing ' + src)); i.src = src; });
const W = 1920, H = 1080;
const api = {
  lib: S, W, H,
  P: n => PM[n], box: n => PM[n].box, img: n => IMG[n],
  glyph: (piece, c) => (GLY[piece] || {})[c] || null,
  floor: () => ({ id: '_floor', img: IMG._empty, x: 0, y: 0, w: PJ.W, h: PJ.H }),
  base: () => ({ id: '_base', img: IMG._base, x: 0, y: 0, w: PJ.W, h: PJ.H }),
  piece: (n, o = {}) => { const b = PM[n].box; return { id: n, img: IMG[n], x: b[0] + (o.dx || 0), y: b[1] + (o.dy || 0), w: b[2] - b[0], h: b[3] - b[1], ...o }; },
};
async function init() {
  while (!SC) await new Promise(r => setTimeout(r, 10));   // scene.js loads after this file
  PJ = await (await fetch('pieces/pieces.json')).json();
  for (const p of PJ.pieces) PM[p.name] = p;
  const jobs = [load('pieces/base_empty.png').then(i => IMG._empty = i), load('pieces/base.png').then(i => IMG._base = i)];
  for (const p of PJ.pieces) { jobs.push(load('pieces/' + p.file).then(i => IMG[p.name] = i));
    if (p.number && p.number.glyphs) { GLY[p.name] = {}; for (const [c, g] of Object.entries(p.number.glyphs)) jobs.push(load('pieces/' + g.file).then(i => GLY[p.name][c] = i)); } }
  await Promise.all(jobs);
  await document.fonts.ready;
  window.FPS = SC.fps; window.LAST_FRAME = SC.frames - 1; window.BG = SC.bg || PJ.bg;
  SC.setup && SC.setup(api);
  window.ready = true;
}
const wrap = F => SC.loop ? ((F % SC.frames) + SC.frames) % SC.frames : F;
function draw(ctx, F, cam) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = window.BG; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(cam.s, 0, 0, cam.s, W / 2 - cam.cx * cam.s, H / 2 - cam.cy * cam.s);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (window.REF) { ctx.drawImage(IMG._base, 0, 0, PJ.W, PJ.H); return; }
  for (const op of SC.layers(F, api)) {
    if (!op || (op.a !== undefined && op.a <= .001)) continue;
    ctx.save(); ctx.globalAlpha = S.cl(op.a ?? 1);
    if (op.clip) { ctx.beginPath(); ctx.rect(op.clip[0], op.clip[1], op.clip[2] - op.clip[0], op.clip[3] - op.clip[1]); ctx.clip(); }
    if (op.scale !== undefined && op.scale !== 1) { const ox = op.ox ?? op.x + op.w / 2, oy = op.oy ?? op.y + op.h / 2; ctx.translate(ox, oy); ctx.scale(op.scale, op.scale); ctx.translate(-ox, -oy); }
    if (op.draw) op.draw(ctx); else ctx.drawImage(op.img, op.x, op.y, op.w, op.h);
    ctx.restore();
  }
}
const camAt = F => window.CAM || SC.camera(wrap(F));
// fastest on-screen speed (px per FRAME) inside the shutter: every op's anchor point, the 4 frame corners, and any op's
// own internal speed (op.speed(F) in base px per frame: a spinning odometer column moves while its box stands still)
function motion(F, shutter) {
  const a = F - shutter / 2, b = F + shutter / 2, ca = camAt(a), cb = camAt(b);
  const sx = (c, x) => W / 2 + (x - c.cx) * c.s, sy = (c, y) => H / 2 + (y - c.cy) * c.s;
  let m = 0;
  for (const [x, y] of [[ca.cx - W / 2 / ca.s, ca.cy - H / 2 / ca.s], [ca.cx + W / 2 / ca.s, ca.cy + H / 2 / ca.s]]) m = Math.max(m, Math.hypot(sx(cb, x) - sx(ca, x), sy(cb, y) - sy(ca, y)));
  const la = SC.layers(wrap(a), api), lb = new Map(SC.layers(wrap(b), api).filter(Boolean).map(o => [o.id, o]));
  for (const o of la) { if (!o || !o.id) continue; const q = lb.get(o.id); if (!q) continue;
    const pa = [o.mx ?? o.x, o.my ?? o.y], pb = [q.mx ?? q.x, q.my ?? q.y];
    if (pa[0] === undefined || pb[0] === undefined) continue;
    m = Math.max(m, Math.hypot(sx(cb, pb[0]) - sx(ca, pa[0]), sy(cb, pb[1]) - sy(ca, pa[1])));
    if ((o.scale ?? 1) !== (q.scale ?? 1)) m = Math.max(m, Math.abs(q.scale - o.scale) * (o.w || 100) * cb.s); }
  let own = 0; for (const o of la) if (o && o.speed) own = Math.max(own, o.speed * ca.s);
  return Math.max(m / shutter, own);
}
const canvas = document.getElementById('c'), vctx = canvas.getContext('2d', { willReadFrequently: true });
const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d', { willReadFrequently: true });
let ACC = null;
window.SHUTTER = .5;
window.seekFrame = F => {
  const sh = SC.shutter ?? window.SHUTTER;
  const N = window.FORCE_N || (window.CAM ? 1 : S.samplesFor(motion(F, sh), sh, SC.blurStep ?? 1.5));
  if (N === 1) { draw(vctx, wrap(F), camAt(F)); return 1; }
  if (!ACC) ACC = new Float32Array(W * H * 4); ACC.fill(0);
  for (let i = 0; i < N; i++) { const t = F + ((i + .5) / N - .5) * sh; draw(octx, wrap(t), camAt(t));
    const d = octx.getImageData(0, 0, W, H).data; for (let j = 0; j < d.length; j++) ACC[j] += d[j]; }
  const img = vctx.createImageData(W, H), o = img.data; for (let j = 0; j < o.length; j++) o[j] = ACC[j] / N + .5;
  vctx.putImageData(img, 0, 0); return N;
};
window.SUBN = F => S.samplesFor(motion(F, SC.shutter ?? window.SHUTTER), SC.shutter ?? window.SHUTTER, SC.blurStep ?? 1.5);
window.debugInfo = F => ({ cam: camAt(F), N: window.SUBN(F), extra: SC.debug ? SC.debug(F) : null });
init().catch(e => { console.error('INIT ' + e.stack); window.initError = String(e); });
})();
