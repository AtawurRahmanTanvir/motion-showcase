/* glide: camera, lifts and timeline as pure functions of t (seconds). Browser (glide.js) and node (checks).
   World = base px of the captured screen: x right, y down, z up toward the lens. The screen is a page on a floor.
   Two camera beats, both from the measured grammar:
     1. DRIFT: constant velocity (no easing at all), already moving on frame 0: the look point travels LA -> LB, the
        distance DA -> DB log-linear (a constant zoom rate), tilt and yaw fixed. Long lens (4000 px focal = ~27 deg
        horizontal field): a short lens (2400 / 44 deg) distorted the page.
     2. STRIKE at TS: ONE move to the flat end pose on the snap-settle curve (52 % of the move in 4 frames, 96 % by
        0.4 s); the camera is set EXACTLY to the end pose from the first moment the page is within 0.5 px of it (TCUT),
        so the hold that follows is truly still. Pieces touch down 2-8 frames behind the camera (separate layers).
   Lifts: each piece goes up on the curve at `up`, down at `down` (default: the strike + 1-4 frames), height h (base px),
   stand-up th (degrees). A child (a row) rides on its parent card and adds its own small lift. The remainder of a move
   under 0.15 base px is dropped, so a landed piece is EXACTLY flat.
   Yaw: -1 deg, not -5: at -5 a row's right end sat a whole row pitch higher than its left end (MEASURED by projecting
   one row), so an amount lined up with the row above. */
(function (G) {
G.makeGlide = function (sc, PJ) {
  const W = 1920, H = 1080, FPS = sc.fps || 60, c0 = sc.camera;
  const FOC = c0.foc || 4000, PW = PJ.W, PH = PJ.H;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const P = n => n <= 0 ? 0 : n < 1 ? .39 * n : 1 - .61 * Math.pow(.78, n - 1);
  const snap = (t0, t) => P((t - t0) * 30);
  const snapE = (t0, t, eps) => { const p = snap(t0, t); return 1 - p < eps ? 1 : p; };
  const TS = c0.strike, TILT0 = (c0.tilt ?? 50) * Math.PI / 180, YAW0 = (c0.yaw ?? -1) * Math.PI / 180;
  const LA = c0.from.look, LB = c0.to.look, DA = c0.from.dist, DB = c0.to.dist;
  const S_END = c0.endScale ?? Math.min(W * .9 / PW, H * .86 / PH), D_END = FOC / S_END, L_END = c0.endLook || [PW / 2, PH / 2];
  const drift = t => ({ L: [lerp(LA[0], LB[0], t / TS), lerp(LA[1], LB[1], t / TS)], D: Math.exp(lerp(Math.log(DA), Math.log(DB), t / TS)) });
  let TCUT = 1e9;
  function cam(t) { const d = drift(t); let u = snap(TS, t); if (t >= TCUT) u = 1;
    return { L: [lerp(d.L[0], L_END[0], u), lerp(d.L[1], L_END[1], u)], D: Math.exp(lerp(Math.log(d.D), Math.log(D_END), u)), tilt: TILT0 * (1 - u), yaw: YAW0 * (1 - u), F: FOC, u, t }; }
  function basis(c) { const st = Math.sin(c.tilt), ct = Math.cos(c.tilt), sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), o = [st * sy, st * cy, ct];
    const C = [c.L[0] + c.D * o[0], c.L[1] + c.D * o[1], c.D * o[2]], Fw = [-o[0], -o[1], -o[2]], R = [cy, -sy, 0];
    const U = [Fw[1] * R[2] - Fw[2] * R[1], Fw[2] * R[0] - Fw[0] * R[2], Fw[0] * R[1] - Fw[1] * R[0]]; return { C, Fw, R, U }; }
  function proj(c, p) { const b = basis(c), d = [p[0] - b.C[0], p[1] - b.C[1], p[2] - b.C[2]];
    const x = d[0] * b.R[0] + d[1] * b.R[1] + d[2] * b.R[2], y = d[0] * b.U[0] + d[1] * b.U[1] + d[2] * b.U[2], z = d[0] * b.Fw[0] + d[1] * b.Fw[1] + d[2] * b.Fw[2];
    return [W / 2 + c.F * x / z, H / 2 - c.F * y / z, z]; }
  // focus: the page point under screen y FOCUS_Y (a little below centre, where the next card arrives), pulled toward
  // the lens by half a typical lift so lifted cards and the page both read sharp; flat end pose: no blur at all
  const FOCUS_Y = c0.focusY ?? 700, LIFT_H = c0.focusLift ?? 70;
  function focusDepth(c) { const b = basis(c), k = -(FOCUS_Y - H / 2) / c.F, dir = [b.Fw[0] + k * b.U[0], b.Fw[1] + k * b.U[1], b.Fw[2] + k * b.U[2]];
    return -b.C[2] / dir[2] - .5 * LIFT_H * Math.cos(c.tilt) * (1 - c.u); }
  { const END = { L: L_END, D: D_END, tilt: 0, yaw: 0, F: FOC }, grid = [];
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 10; j++) grid.push([PW * i / 12, PH * j / 10, 0]);
    for (let t = TS; t < TS + 3; t += 1 / 600) { const c = cam(t); let m = 0; for (const p of grid) { const A = proj(c, p), B = proj(END, p); m = Math.max(m, Math.hypot(A[0] - B[0], A[1] - B[1])); }
      if (m < .5) { TCUT = t; break; } } }
  const LIFT = sc.lifts || {};
  function lift(n, t) { const q = LIFT[n]; if (!q) return { z: 0, th: 0, e: 0, extra: 0 };
    const eps = .15 / Math.max(1, q.h), down = q.down ?? TS + (q.lag ?? 2) / 30;
    const e = snapE(q.up, t, eps) * (1 - snapE(down, t, eps));
    if (q.parent) { const p = lift(q.parent, t); return { ...p, extra: q.h * e, e }; }
    return { z: q.h * e, th: (q.th || 0) * e, e, extra: 0 }; }
  const F_MOUNT = sc.mount ? Math.ceil(TCUT * FPS) + (sc.mount.after ?? 3) : null;   // 2 dead-still frames, then the mount
  const NF = sc.frames || (F_MOUNT ?? Math.ceil(TCUT * FPS)) + (sc.hold ?? 48);
  return { W, H, FPS, FOC, PW, PH, TS, TCUT, F_MOUNT, NF, cam, basis, proj, focusDepth, lift, LIFT, snap, snapE, lerp, clamp, P, S_END };
};
})(typeof window !== 'undefined' ? window : globalThis);
