/* Screenshot-to-motion shared library. Pure functions; works in the browser and in node (checks).
   Coordinates: "base" = layout px of the captured screen (pieces.json boxes). Time: film frames F at the scene's fps.
   The measured curves are in 30 fps "grammar frames" n: n = (F - f0) * 30 / fps.
   Everything here was used on a real dashboard film; numbers marked MEASURED come from that work. */
(function (G) {
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const s5 = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
// snap-settle (MEASURED): 39 % on the first frame, then 0.78 geometric decay
const SS = n => n <= 0 ? 0 : n < 1 ? .39 * n : 1 - .61 * Math.pow(.78, n - 1);
// the same curve forced to land exactly at N (a hard stop on a chosen frame)
const SSN = (n, N) => n <= 0 ? 0 : n >= N ? 1 : SS(n) + (1 - SS(n)) * sst(0, N, n);
// the same curve with the last eps of the move dropped: a settled thing is EXACTLY still (holds are byte-identical)
const snapE = (n, eps = .002) => { const p = SS(n); return 1 - p < eps ? 1 : p; };
const EX = (n, N, g = 1.5) => n <= 0 ? 0 : n >= N ? 1 : (Math.pow(g, n) - 1) / (Math.pow(g, N) - 1);
// leave rest with continuous speed (accelerate N1 frames, then a 0.78 tail); handing over at a fixed 54 % jolted ~3x
const LS = (n, N1 = 11) => { const vT = -Math.log(.78), vEX = Math.log(1.5) * Math.pow(1.5, N1) / (Math.pow(1.5, N1) - 1), a = vT / (vEX + vT);
  return n <= 0 ? 0 : n < N1 ? a * EX(n, N1) : a + (1 - a) * (1 - Math.pow(.78, n - N1)); };
// slam into a beat: accelerate to `a` ON the beat (the hard deceleration is the snap), short snap-settle tail
const SL = (n, N = 10, a = .94) => n <= 0 ? 0 : n < N ? a * EX(n, N) : a + (1 - a) * SS(n - N);

// ---- whip pair as a velocity table: speed grows ~1.5x per frame for `na` frames out of a hold (accelerating exit),
// peaks, decays geometrically (`dec` per frame) into the next hold. u(0)=0, u(N)=1 exactly; .peak = the fastest frame:
// swap content there (the page "goes back 30 days" on the whip's fastest frame, so no subframe mixes two states)
function whip(N, na = 7, g = 1.5, dec = .8) {
  const R = 100, n = Math.round(N * R), v = new Float64Array(n + 1), c = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) { const x = i / R; v[i] = (x < na ? (Math.pow(g, x) - 1) / (Math.pow(g, na) - 1) : Math.pow(dec, x - na)) * (1 - sst(na + .55 * (N - na), N, x)); }
  for (let i = 1; i <= n; i++) c[i] = c[i - 1] + (v[i] + v[i - 1]) / 2;
  for (let i = 0; i <= n; i++) c[i] /= c[n];
  let pk = 0; for (let i = 0; i <= n; i++) if (v[i] > v[pk]) pk = i;
  return { N, peak: pk / R, u: x => { if (x <= 0) return 0; if (x >= N) return 1; const f = x * R, i = Math.floor(f); return lerp(c[i], c[Math.min(n, i + 1)], f - i); } };
}
// ---- 2D camera: a framing = { s (screen px per base px), cx, cy (base point at the screen centre), rate, anchor }.
// During a hold the camera creeps in slowly (0.4-1 % per second) so no two frames 10 apart are identical, and the creep
// is anchored on one base point (the number, say) so nothing important drifts out of frame.
function hold(f, tau, W = 1920, H = 1080) {
  const s = f.s * (1 + (f.rate || 0) * Math.max(0, tau)), [ax, ay] = f.anchor || [f.cx, f.cy];
  const sx = W / 2 + (ax - f.cx) * f.s, sy = H / 2 + (ay - f.cy) * f.s;     // the anchor keeps its screen position
  return { s, cx: ax - (sx - W / 2) / s, cy: ay - (sy - H / 2) / s };
}
// whip between two framings: scale in log space; position weighted so a point at the same relative spot in A and B
// stays put on screen (no swing out and back)
function whipCam(P, n, A, B, W = 1920, H = 1080) {
  const u = P.u(n), s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), u));
  const wa = W / A.s, wb = W / B.s, w = Math.abs(wb - wa) < 1e-9 ? u : (W / s - wa) / (wb - wa);
  const LA = A.cx - W / 2 / A.s, TA = A.cy - H / 2 / A.s, LB = B.cx - W / 2 / B.s, TB = B.cy - H / 2 / B.s;
  const L = lerp(LA, LB, w), T = lerp(TA, TB, w);
  return { s, cx: L + W / 2 / s, cy: T + H / 2 / s };
}
// a camera track: [['hold', name, F0], ['whip', from, to, F0, N], ...] -> F => {s, cx, cy}. Holds creep from their
// own start; a whip starts from the previous hold's CURRENT pose (no jump).
function track(framings, steps, fps, W = 1920, H = 1080) {
  const segs = steps.map(s => s[0] === 'whip' ? { kind: 'whip', from: s[1], to: s[2], F0: s[3], N: s[4], P: whip(s[4]) } : { kind: 'hold', name: s[1], F0: s[2] });
  for (let i = 0; i < segs.length; i++) segs[i].F1 = i + 1 < segs.length ? segs[i + 1].F0 : Infinity;
  const holdAt = (name, F, F0) => hold(framings[name], (F - F0) / fps, W, H);
  function at(F) {
    let i = segs.findIndex(s => F >= s.F0 && F < s.F1); if (i < 0) i = F < segs[0].F0 ? 0 : segs.length - 1;
    const s = segs[i];
    if (s.kind === 'hold') return holdAt(s.name, F, s.F0);
    const prev = segs[i - 1], next = segs[i + 1];
    const A = prev ? holdAt(prev.name, s.F0, prev.F0) : holdAt(s.from, s.F0, s.F0), B = next ? holdAt(s.to, s.F0 + s.N, next.F0) : holdAt(s.to, 0, 0);
    return whipCam(s.P, F - s.F0, { ...framings[s.from], ...A }, { ...framings[s.to], ...B }, W, H);
  }
  return { at, segs, peaks: segs.filter(s => s.kind === 'whip').map(s => s.F0 + s.P.peak) };
}

// ---- chart: the line's head moves on a velocity profile you design (a fast run, bursts, a crawl into the big step),
// integrated and normalised so it lands exactly; the line, fill and end dot are revealed up to the head.
function makeChart(path, o) {
  const P = path.slice();
  const yAt = x => { if (x <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) { const [x0, y0] = P[i], [x1, y1] = P[i + 1]; return x1 === x0 ? y1 : lerp(y0, y1, (x - x0) / (x1 - x0)); } return P[P.length - 1][1]; };
  // vertical jumps in the path = the steps the story is told with
  const steps = []; for (let i = 1; i < P.length; i++) { const dy = P[i][1] - P[i - 1][1], dx = P[i][0] - P[i - 1][0];
    if (Math.abs(dy) > .5 && Math.abs(dx) < .01) { const last = steps[steps.length - 1]; if (last && Math.abs(last.x - P[i][0]) < .6) last.y1 = P[i][1]; else steps.push({ x: P[i][0], y0: P[i - 1][1], y1: P[i][1] }); } }
  const X0 = o.x0 ?? P[0][0], X1 = o.x1 ?? P[P.length - 1][0], F0 = o.F0, F1 = o.F1, fps = o.fps || 60;
  const K = o.keys || [[0, 0], [.08, 1], [.75, 1], [.92, .45], [1, 0]];            // speed share over the run (0..1 time)
  const vAt = u => { for (let i = 0; i < K.length - 1; i++) if (u <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (u - K[i][0]) / (K[i + 1][0] - K[i][0])); return 0; };
  const n = Math.max(1, Math.round((F1 - F0) * 10)), xs = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) xs[i] = xs[i - 1] + (vAt(i / n) + vAt((i - 1) / n)) / 2;
  for (let i = 0; i <= n; i++) xs[i] = X0 + (X1 - X0) * xs[i] / xs[n];
  const headX = F => { if (F <= F0) return X0; if (F >= F1) return X1; const f = (F - F0) * 10, i = Math.floor(f); return lerp(xs[i], xs[Math.min(n, i + 1)], f - i); };
  const frameAt = x => { for (let i = 0; i <= n; i++) if (xs[i] >= x) return F0 + i / 10; return F1; };
  return { path: P, yAt, steps, headX, frameAt, X0, X1, F0, F1 };
}

// ---- odometer on a number piece (pieces.json "number": chars with x/w, baseline, glyph sprites)
// steps: [{F, v, flip?}] in time order. Each step: the leftmost changing column and every column right of it roll
// forward (a column whose digit does not change turns a full 10), all start on the step's frame and LAND LEFT TO RIGHT
// `stag` frames apart with a hard stop (exponential ease ending exactly on its frame). flip: the value changes on ONE
// frame with zero tween (the climax).
// MEASURED defaults at 60 fps: settle 12 frames, stagger 2 frames, ease strength 4; pitch ~1.1 x the glyph height.
function makeOdometer(num, v0, steps, o = {}) {
  const fin = num.text, dec = fin.includes('.') ? fin.length - fin.indexOf('.') - 1 : 0;
  const cols = num.chars.map((c, i) => ({ ...c, i })).filter(c => /\d/.test(c.c));
  const nC = cols.length, P10 = i => Math.pow(10, nC - 1 - i);
  const units = nC - 1 - dec;                                         // the ones column (never blank)
  const V = v => Math.round(v * Math.pow(10, dec));
  const digit = (v, i) => Math.floor(V(v) / P10(i)) % 10;
  const blank = (v, i) => i < units && V(v) < P10(i);                  // leading zero
  const N0 = o.settle ?? 12, STAG = o.stag ?? 2, A_ = o.ease ?? 4, pitch = o.pitch ?? 60;
  const rollQ = (f, A, S) => f <= A ? 0 : f >= S ? 1 : (1 - Math.exp(-A_ * (f - A) / (S - A))) / (1 - Math.exp(-A_));
  const ev = []; let prev = v0;
  for (const s of steps) {
    let L0 = 0; while (L0 < nC && digit(s.v, L0) === digit(prev, L0) && blank(s.v, L0) === blank(prev, L0)) L0++;
    const cs = []; for (let i = L0; i < nC; i++) { const a = digit(prev, i), b = digit(s.v, i); let D = ((b - a) % 10 + 10) % 10; if (D === 0 && !s.flip) D = 10;
      cs.push({ i, D, A: s.F, S: s.flip ? s.F : s.F + N0 + STAG * (i - L0), flip: !!s.flip, bOn: !blank(s.v, i), aOn: !blank(prev, i) }); }
    ev.push({ ...s, from: prev, cols: cs }); prev = s.v;
  }
  const lastLand = ev.length ? Math.max(...ev.flatMap(e => e.cols.map(c => c.S))) : -Infinity;
  function state(F) {
    const p = [], on = [];
    for (let i = 0; i < nC; i++) { p[i] = digit(v0, i); on[i] = blank(v0, i) ? 0 : 1; }
    for (const e of ev) for (const c of e.cols) { const q = c.flip ? (F >= c.A ? 1 : 0) : rollQ(F, c.A, c.S); if (q <= 0) continue;
      p[c.i] += c.D * q; if (c.aOn !== c.bOn) on[c.i] = c.bOn ? Math.min(1, q * 1.5) : 1 - q; }
    return { p, on };
  }
  // value a viewer reads off frame F (null while any column is between digits)
  function read(F) { const { p, on } = state(F); let s = '';
    for (let i = 0; i < nC; i++) { const k = Math.round(p[i]); if (Math.abs(k - p[i]) > .25) return null; s += on[i] < .5 ? '0' : String(((k % 10) + 10) % 10); }
    return +s / Math.pow(10, dec); }
  // draw into a 2D context in BASE coords. img(c) -> glyph sprite image for character c (or null: typeset with o.font)
  function draw(ctx, F, img, box) {
    const { p, on } = state(F), G = num.glyphs || {}, base = num.baseline ?? (box[1] + (box[3] - box[1]) * .8);
    // the prefix slides left as a new leading column fades in (no jump when the number gains a digit)
    const k1 = (() => { for (let i = 0; i < nC; i++) if (on[i] > .002) return i; return units; })();
    const firstX = k1 + 1 < nC ? lerp(cols[k1 + 1].x, cols[k1].x, on[k1]) : cols[k1].x;
    const glyph = (c, x, w, y, a) => { if (a <= .002) return; const g = G[c], im = g && img(c);
      ctx.globalAlpha = a;
      if (im) { const bl = g.baseline ?? (g.h * .8); ctx.drawImage(im, x + (w - g.adv) / 2 - g.origin, y + base - bl, g.w, g.h); }
      else { ctx.font = num.font || o.font || '600 40px system-ui'; ctx.fillStyle = num.color || o.color || '#131315'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(c, x + w / 2, y + base); }
      ctx.globalAlpha = 1; };
    ctx.save(); ctx.beginPath(); ctx.rect(box[0] - 4, box[1], box[2] - box[0] + 8, box[3] - box[1]); ctx.clip();
    // static characters: separators only once the column to their left is visible; a prefix ($, +) rides left of the
    // first visible column
    const colOfChar = new Map(cols.map((c, k) => [c.i, k]));
    num.chars.forEach((ch, ci) => {
      if (colOfChar.has(ci)) return;
      const left = cols.filter(c => c.i < ci), isPrefix = !left.length;
      if (isPrefix) glyph(ch.c, firstX - (cols[0].x - ch.x), ch.w, 0, 1);
      else { const k = colOfChar.get(left[left.length - 1].i); glyph(ch.c, ch.x, ch.w, 0, on[k]); }
    });
    cols.forEach((col, k) => { if (on[k] <= .002) return; const P = p[k], k0 = Math.floor(P);
      for (let d = k0 - 1; d <= k0 + 2; d++) { const off = (d - P) * pitch, a = cl(1 - Math.abs(off) / (.72 * pitch)) * on[k]; if (a <= 0) continue;
        glyph(String(((d % 10) + 10) % 10), col.x, col.w, off, a); } });
    ctx.restore();
  }
  // fastest column speed in base px per frame (for motion blur: spinning digits must be blurred, or they strobe)
  const speed = F => { const a = state(F - .5).p, b = state(F + .5).p; let m = 0; for (let i = 0; i < nC; i++) m = Math.max(m, Math.abs(b[i] - a[i])); return m * pitch; };
  return { state, read, draw, speed, events: ev, lastLand, digit, cols };
}

// ---- motion-blur sample count from on-screen speed: copies at most `step` px apart (1.5 px RULE OF THUMB; 0.5 px for a
// smooth smear). MEASURED: 16 samples on a ~150 px/frame whip left copies ~9 px apart = visible stacked duplicates.
const samplesFor = (px, shutter = .5, step = 1.5, max = 64) => px < 1 ? 1 : Math.max(2, Math.min(max, Math.ceil(px * shutter / step)));

// ---- out-and-back spike finder for any per-frame point track (checks): frame f is beyond BOTH f-k and f+k on one
// axis, the smaller side >= 30 % of the larger and > 1.5 px = a one- or two-frame bob (a visible glitch)
function bobs(track, k = 4) { const out = [];
  for (let f = k; f < track.length - k; f++) for (const ax of [0, 1]) { const a = track[f][ax] - track[f - k][ax], b = track[f][ax] - track[f + k][ax];
    if (a * b <= 0) continue; const lo = Math.min(Math.abs(a), Math.abs(b)), hi = Math.max(Math.abs(a), Math.abs(b));
    if (lo > 1.5 && lo >= .3 * hi) out.push({ f, axis: ax ? 'y' : 'x', a: +a.toFixed(1), b: +b.toFixed(1) }); }
  return out; }

G.SSLIB = { cl, lerp, sst, s5, SS, SSN, snapE, EX, LS, SL, whip, hold, whipCam, track, makeChart, makeOdometer, samplesFor, bobs };
})(typeof window !== 'undefined' ? window : globalThis);
