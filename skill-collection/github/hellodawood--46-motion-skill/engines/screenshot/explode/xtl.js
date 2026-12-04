/* explode: the whole timeline as pure functions of t (seconds). Shared by explode.js (picture), check.mjs and cue
   export (sound). The screen splits into floating layers (slabs: the top bar, the sidebar, each card), their contents
   lift off them, everything drifts slowly, then the stack slams back flat ON a beat.
   makeExplode(sc, PJ) -> { pose(t), project(t, x, y, z), layerH, layerZ, subH, subZ, stateKey, cues, ... }
   Camera: two REAL projections (rest = flat, exploded = tilted + drifting) blended IN CLIP SPACE (before the divide),
   clip = mix(clipRest, clipExploded, w). Every point then travels on a straight, one-way screen line, and each flat piece
   stays a true perspective image. Interpolating pitch/scale instead bent the paths: lower points dipped 20-45 px and
   snapped back up during the slam (MEASURED by the reversals check).
   The landing is carried by the camera blend alone (w -> 0 slides every lifted point straight to its rest spot);
   dropping the heights separately made lower points sink and snap back. Heights fade only for shadows, walls and rims.
   Heights fall toward the camera (the back of the screen highest), so a lifted piece never slides over the one behind. */
(function (G) {
G.makeExplode = function (sc, PJ) {
  const FPS = sc.fps || 60, D2R = Math.PI / 180, PW = PJ.W, PH = PJ.H, W = 1920, H = 1080;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const s5 = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
  const SS = n => n <= 0 ? 0 : n < 1 ? .39 * n : 1 - .61 * Math.pow(.78, n - 1);
  const EX = (n, N) => n <= 0 ? 0 : n >= N ? 1 : (Math.pow(1.5, n) - 1) / (Math.pow(1.5, N) - 1);
  const R_T = .78, V_T = -Math.log(R_T), V_EX = N => Math.log(1.5) * Math.pow(1.5, N) / (Math.pow(1.5, N) - 1);
  const LS = (n, N1 = 11) => { const a = V_T / (V_EX(N1) + V_T); return n <= 0 ? 0 : n < N1 ? a * EX(n, N1) : a + (1 - a) * (1 - Math.pow(R_T, n - N1)); };
  const SL = (n, N = 10, a = .9) => n <= 0 ? 0 : n < N ? a * EX(n, N) : a + (1 - a) * SS(n - N);
  const b = sc.beats || {};
  const T_TILT = b.tilt ?? .25, T_LIFT0 = b.lift0 ?? 1.05, LIFT_DT = b.liftDt ?? .10, T_SUB0 = b.sub0 ?? 2.30, SUB_DT = b.subDt ?? .10;
  const BEAT = b.beat ?? 3.60, N_SLAM = b.slamN ?? 10, T_SLAM = BEAT - N_SLAM / 30, T_REST = BEAT + .62;
  const NF = sc.frames || Math.round((BEAT + 1.0) * FPS);
  const FOC = sc.foc || 3600;
  const S_REST = sc.restScale ?? Math.min(W * .9 / PW, H * .9 / PH);
  const REST = { pitch: 0, yaw: 0, scale: S_REST, px: PW / 2, py: PH / 2, pz: 0, sx: W / 2, sy: H / 2 };
  const EXP = Object.assign({ pitch: 44, yaw: .8, scale: S_REST * 1.11, px: PW / 2, py: PH / 2, pz: 100, sx: W / 2, sy: H / 2 + 115 }, sc.exploded || {});
  const DRIFT = Object.assign({ yaw: -.6, pitch: -.45, zoom: .010 }, sc.drift || {});   // per second at full speed
  function driftAmt(t) { const a = T_TILT, bb = T_TILT + 1.2; if (t <= a) return 0;
    if (t < bb) { const u = (t - a) / (bb - a); return (bb - a) * (u * u * u * (1 - u / 2)); } return (bb - a) * .5 + (t - bb); }
  function slamU(t) { if (t <= T_SLAM) return 0; let u = SL((t - T_SLAM) * 30, N_SLAM, .94); if (t > BEAT) u = 1 - (1 - u) * (1 - s5(BEAT + .30, T_REST, t)); return u; }
  const camW = t => t < T_SLAM ? LS((t - T_TILT) * 30) : 1 - slamU(t);
  function proj0(p, x, y, z) { const yw = p.yaw * D2R, q = p.pitch * D2R, D = FOC / p.scale, qx = x - p.px, qy = y - p.py, qz = z - p.pz;
    const x1 = qx * Math.cos(yw) - qy * Math.sin(yw), y1 = qx * Math.sin(yw) + qy * Math.cos(yw), y2 = y1 * Math.cos(q) - qz * Math.sin(q), z2 = y1 * Math.sin(q) + qz * Math.cos(q), d = D - z2;
    return [FOC * x1 / d, FOC * y2 / d]; }
  function expPose(t) { const d = driftAmt(Math.min(t, BEAT + 1)); return Object.assign({}, EXP, { yaw: EXP.yaw + DRIFT.yaw * d, pitch: EXP.pitch + DRIFT.pitch * d, scale: EXP.scale * (1 + DRIFT.zoom * d) }); }
  function clip(p, x, y, z) { const a = proj0(p, x, y, z), yw = p.yaw * D2R, q = p.pitch * D2R, qx = x - p.px, qy = y - p.py, qz = z - p.pz;
    const y1 = qx * Math.sin(yw) + qy * Math.cos(yw), d = FOC / p.scale - (y1 * Math.sin(q) + qz * Math.cos(q)); return [(p.sx + a[0]) * d, (p.sy + a[1]) * d, d]; }
  const pose = t => ({ R: REST, E: expPose(t), w: camW(t) });
  const LAYERS = sc.slabs.map(s => ({ id: s.id, z: s.z }));
  const SUBZ = sc.subZ || {}, SUBORDER = sc.subOrder || Object.keys(SUBZ), SUB_WITH = sc.subWith || {};
  const liftT = id => T_LIFT0 + LIFT_DT * LAYERS.findIndex(l => l.id === id);
  const subT = id => T_SUB0 + SUB_DT * SUBORDER.indexOf(SUB_WITH[id] || id);
  const slamK = t => 1 - slamU(t);
  const layerH = (id, t) => LAYERS.find(l => l.id === id).z * SS((t - liftT(id)) * 30);
  const subH = (id, t) => (SUBZ[id] || 0) * SS((t - subT(id)) * 30);
  const layerZ = (id, t) => layerH(id, t) * slamK(t), subZ = (id, t) => subH(id, t) * slamK(t);
  function stateKey(t) { const p = pose(t); let s = [p.w, p.E.pitch, p.E.yaw, p.E.scale].map(v => v.toFixed(6)).join(',');
    for (const L of LAYERS) s += ',' + layerH(L.id, t).toFixed(4) + ',' + layerZ(L.id, t).toFixed(4);
    for (const k in SUBZ) s += ',' + subH(k, t).toFixed(4) + ',' + subZ(k, t).toFixed(4); return s; }
  function project(t, x, y, z) { const p = pose(t), a = clip(p.R, x, y, 0), bb = clip(p.E, x, y, z), m = [0, 1, 2].map(i => lerp(a[i], bb[i], p.w)); return [m[0] / m[2], m[1] / m[2]]; }
  function cues() { const c = [{ kind: 'lift', t: T_TILT + 11 / 30, note: 'swoosh peak where the tilt is fastest' }];
    LAYERS.forEach((L, i) => c.push({ kind: 'click', id: L.id, t: liftT(L.id) + 1 / 30, i }));
    SUBORDER.forEach((k, i) => c.push({ kind: 'tick', id: k, t: subT(k) + 1 / 30, i }));
    c.push({ kind: 'rush', t: BEAT - .02, note: 'air rushing into the beat' }); c.push({ kind: 'snap', t: BEAT, note: 'the slam: on the music downbeat' }); return c; }
  return { FPS, NF, FOC, W, H, PW, PH, D2R, SS, s5, cl, lerp, pose, camW, project, layerH, layerZ, subH, subZ, LAYERS, SUBZ, SUBORDER, liftT, subT, stateKey, cues, BEAT, T_TILT, T_SLAM, T_REST, REST, EXP };
};
})(typeof window !== 'undefined' ? window : globalThis);
