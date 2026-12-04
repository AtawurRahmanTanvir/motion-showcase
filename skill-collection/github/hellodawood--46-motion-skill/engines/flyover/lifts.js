/* Fly-over choreography: which piece lifts when, how high, how far it stands up; the logo tiles; the cue sheet.
   Shared by film.html (picture) and cues.mjs (sound), so every sound time comes from the same functions as the picture.
   makeLifts(meta, cfg, CAM) -> { lift(name, t), tilePose(i, t), cues(), KIND }

   A lift is driven by the camera's LOOK POINT P(t) passing the piece, not by the clock: a piece at page height yc starts
   rising when the look point is win[0] px above it and finishes when it is win[1] px above it (negative = below).
   Recipe numbers (page px / degrees) are the approved film's; per piece you can override z0, z1, th, win, time, edge, dx.
   Lessons in the numbers:
   - keep most lifts small (20-40 px): a piece lifted 60-110 px close to the lens blurs into a blob, and a tall lift cut
     through the text above it on a second page (chips 68 -> 18 px, 30 -> 8 deg; button 34 -> 16 px there)
   - a lifted testimonial that stands up hides whatever sits behind it (a stat row's caption on one page: 90 -> 14 px)
   - lock the page before timing anything: a section that changes height shifts every lift after it
   - pieces that fly off the frame are hidden once gone, or they reappear as specks in the overhead view */
(function (G) {
G.makeLifts = function (meta, cfg, C) {
  const { ss, lerp } = C;
  const KIND = {
    'hero-card': { z0: 18, z1: 18, th: 0 },                                      // the hero product, floating; its video plays
    'button': { time: [.1, 1.35], z0: 2, z1: 34, th: 0 },                        // the hero button rises as the tiles pop off it
    'hero-chip': { time: [.1, 1.35], z0: 2, z1: 68, th: 30 },
    'fly-left': { win: [550, -850], z0: 2, z1: 198, th: 54, dx: -560, dxPow: 1.4, gone: true },   // passes the left edge ~2.4 s
    'fly-right': { win: [550, -850], z0: 2, z1: 198, th: 54, dx: 560, dxPow: 1.4, gone: true },
    'chip': { win: [1100, 300], z0: 2, z1: 62, th: 30 },
    'card': { win: [1250, 350], z0: 4, z1: 116, th: 46 },                        // each section's main card / photo / video
    'tag': { win: [1100, 300], z0: 2, z1: 32, th: 24 },
    'grid': { win: [1150, 350], z0: 6, z1: 40, th: 20 },                         // grids lift in pairs (same row = same yc)
    'testimonial': { win: [1150, 300], z0: 22, z1: 112, th: 30, edge: 34 },      // shows a white edge as it stands up
    'flat': { z0: 22, z1: 22, th: 0 }, 'float': { z0: 24, z1: 24, th: 0 },
  };
  const PIECES = Object.fromEntries((cfg.pieces || []).map(p => [p.name, p]));
  const L = n => meta.L[n];
  function rec(n) { const p = PIECES[n] || {}, k = KIND[p.kind] || { z0: 10, z1: 10, th: 0 }; return { ...k, ...p }; }
  function lift(n, t) {
    const r = L(n), q = rec(n), yc = r.y + r.h / 2, Pc = C.P(Math.min(t, 8.3));
    let e;
    if (q.time) e = ss(q.time[0], q.time[1], t);
    else if (q.win) e = ss(yc - q.win[0], yc - q.win[1], Pc);
    else e = 1;
    if (q.gone && e >= .999 && Pc > yc + 1000) return { hide: true, z: 0, th: 0, e };
    const out = { z: lerp(q.z0, q.z1, e), th: (q.th || 0) * e, e };
    if (q.edge) out.edge = q.edge * e;
    if (q.dx) out.dx = q.dx * Math.pow(e, q.dxPow || 1);
    return out;
  }
  // ---- the four logo tiles: start beside the hero button (32 px), lift, grow to 88-110 px and hang outside the page's top
  // corners (camera-space keys: screen x/y, distance d, world size s), then three stay pinned to the page around the hero
  // so they return in the overhead and sit on the end card. Opening keys were pulled back ~10 % (d 1150 -> 1260) on a
  // second page: same screen size and path, less defocus. Only these opening tiles may pass soft, and only before 2.6 s.
  const TK = [
    [[1.35, { sx: 150, sy: 96, d: 1260, s: 101 }], [1.7, { sx: 146, sy: 84, d: 1260, s: 101 }], [2.55, { sx: 118, sy: -260, d: 1205, s: 101 }]],
    [[1.35, { sx: -30, sy: 310, d: 1100, s: 88 }], [1.8, { sx: -60, sy: 200, d: 1100, s: 88 }], [2.5, { sx: -120, sy: -200, d: 1056, s: 88 }]],
    [[1.35, { sx: 1292, sy: 92, d: 1260, s: 96 }], [1.7, { sx: 1296, sy: 80, d: 1260, s: 96 }], [2.55, { sx: 1330, sy: -260, d: 1205, s: 96 }]],
    [[1.35, { sx: 1475, sy: 330, d: 1100, s: 88 }], [1.8, { sx: 1500, sy: 210, d: 1100, s: 88 }], [2.5, { sx: 1560, sy: -200, d: 1056, s: 88 }]]];
  const HERO_H = meta.HERO_H;
  // end anchors (page px). Tile 1 leaves after 2.6 s. The two top tiles sit OUTSIDE the header (one page had them
  // covering its own logo and its "Start for free" button, so they moved to x -80 / 1520, y -25).
  const END = cfg.tileEnd || [{ x: 1452, y: Math.round(.58 * HERO_H), z: 46, s: 150 }, null, { x: 1520, y: -25, z: 80, s: 150 }, { x: -80, y: -25, z: 80, s: 150 }];
  const s5i = (a, b, t) => C.s5(a, b, t);
  function kfi(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const [a, A] = keys[i], [b, B] = keys[i + 1];
      if (t <= b) { const u = s5i(a, b, t), o = {}; for (const k in A) o[k] = lerp(A[k], B[k], u); return o; } }
    return keys[keys.length - 1][1];
  }
  function camPt(c, sx, sy, d) { const B = C.basis(c), x = (sx - C.W / 2) * d / C.F, y = (C.HF / 2 - sy) * d / C.F;
    return [0, 1, 2].map(i => B.C[i] + B.Fw[i] * d + B.R[i] * x + B.U[i] * y); }
  const btn = Object.keys(meta.L).find(n => rec(n).kind === 'button');
  function tilePose(i, t) {
    const c = C.cam(t), tilt = c.tilt;
    const b = btn ? L(btn) : { x: 620, y: 400, w: 200, h: 48 };
    const bx = [b.x - 60, b.x - 24, b.x + b.w + 24, b.x + b.w + 60][i], by = b.y + b.h / 2;
    if (i !== 1 && t > 2.7) { const e = END[i], dr = ss(9.97, 10.6, t);
      return { p: [e.x + Math.sin(i * 2 + t * .9) * 7 * dr, e.y + Math.cos(i + t * .8) * 7 * dr, e.z], s: e.s, th: tilt * 180 / Math.PI }; }
    if (i === 1 && t > 2.6) return null;
    const e = ss(.1, 1.35, t), k = kfi(TK[i], Math.max(t, 1.35)), cp = camPt(c, k.sx, k.sy, k.d), sz = lerp(32, k.s, e);
    if (t < 1.35) return { p: [lerp(bx, cp[0], e), lerp(by, cp[1], e), lerp(1, cp[2], e)], s: sz, th: e * tilt * 180 / Math.PI };
    return { p: cp, s: k.s, th: tilt * 180 / Math.PI };
  }
  // ---- cue sheet (seconds): the music-led recipe allows at most 8 effects in the whole film, never one per element
  function cues() {
    const at = (n, f) => { for (let t = 0; t < 9.3; t += 1 / 600) if (f(lift(n, t))) return +t.toFixed(3); return null; };
    const names = Object.keys(meta.L), pan = n => Math.max(-1, Math.min(1, (L(n).x + L(n).w / 2 - 720) / 720));
    const out = [{ t: .15, kind: 'lift', pan: 0, note: 'one soft airy lift under the tiles popping off (not four clicks)' }];
    const fly = names.filter(n => /^fly-/.test(rec(n).kind)).map(n => ({ n, t: at(n, q => q.e >= .75), pan: rec(n).kind === 'fly-left' ? -.85 : .85 })).filter(f => f.t);
    if (fly.length) out.push({ t: +(fly.reduce((s, f) => s + f.t, 0) / fly.length).toFixed(3), kind: 'swoosh', pan: 0, passes: fly.map(f => ({ t: f.t, pan: f.pan, piece: f.n })), note: 'one wide swoosh, panned left then right' });
    const te = names.find(n => rec(n).kind === 'testimonial');
    if (te) { const t = at(te, q => q.e >= .97); if (t) out.push({ t, kind: 'settle', pan: pan(te) * .8, note: 'the testimonial settling: one warm soft tap' }); }
    out.push({ t: 8.66, kind: 'rise', pan: 0, note: 'let the music build carry it; only a quiet air layer' });
    out.push({ t: 9.30, kind: 'overhead', pan: 0, note: 'the one signature sound for the product (a shutter if it captures, a soft click if not)' });
    out.push({ t: 9.84, kind: 'dive', pan: 0, note: 'a short dark whoosh' });
    out.push({ t: 9.97, kind: 'land', pan: 0, note: 'deep soft impact with a long tail, on the music downbeat: the loudest moment' });
    out.push({ t: 10.12, kind: 'title', pan: 0, note: 'one soft chime under line 1, nothing per word' });
    const lifts = names.map(n => ({ piece: n, kind: rec(n).kind, t: at(n, q => q.e > .02 && q.e < 1), pan: +pan(n).toFixed(2) })).filter(l => l.t && l.t > .05);
    return { cues: out.sort((a, b) => a.t - b.t), lifts: lifts.sort((a, b) => a.t - b.t) };
  }
  return { lift, tilePose, cues, KIND, rec };
};
})(typeof window !== 'undefined' ? window : globalThis);
