/* 46 Motion Skill: the seek(F) HTML engine core.
   A film is one web page. window.seekFrame(F) draws frame F as a PURE function of F:
     - no timers, no Date, no Math.random (use hash(i)), no CSS transitions or @keyframes, no requestAnimationFrame logic
     - no state carried from one frame to the next (frame 900 rendered alone must equal frame 900 inside a full render)
     - every value continuous in F (no Math.floor on motion): subframes (F + 0.25) and 60p masters depend on it
   Shots register with SHOT({id, f0, f1, render(lf, F)}) and return an HTML string; lf = F - f0.
   Film-specific code lives in shots/*.js (wrap each file in an IIFE: all shot files share one global scope, and a second
   top-level `const x` stops the page, window.ready never comes, and the render times out).
   Numbers marked MEASURED come from 4K reference frames measured with numpy; RULE OF THUMB marks taste defaults. */

window.FPS = window.FPS || 30;              // set in index.html before this file; for a remake, the reference's fps
window.LAST_FRAME = window.LAST_FRAME ?? 0;
window.STAGE_W = window.STAGE_W || 1920;
window.STAGE_H = window.STAGE_H || 1080;

// ---------- brand tokens: the only place colours live (one change = whole brand swap) ----------
window.BRAND = window.BRAND || {
  page: '#FFFFFF', ink: '#131315', dim: '#737373', line: 'rgba(0,0,0,0.10)', accent: '#D3602C',
  font: "'Inter',system-ui,sans-serif", mono: "ui-monospace,'SF Mono',Menlo,monospace",
};

// ---------- math ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => cl((x - a) / (b - a));
const E = {
  lin: t => t, inQ: t => t * t, outQ: t => 1 - (1 - t) * (1 - t), inC: t => t * t * t, outC: t => 1 - Math.pow(1 - t, 3),
  ioC: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, ioS: t => .5 - .5 * Math.cos(Math.PI * t),
  outX: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t), inX: t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  s5: t => t * t * t * (t * (6 * t - 15) + 10),
};
const hash = (i, seed = 0) => { const x = Math.sin(i * 127.1 + seed * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const mixHex = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], cl(t))).toString(16).padStart(2, '0')).join(''); };
// film frames <-> 30 fps "grammar frames" (the measured curves are in 30 fps frames)
const n30 = (F, f0) => (F - f0) * 30 / FPS;

// ---------- THE curve: snap-settle (MEASURED, every entrance in a premium launch ad) ----------
// p(n) = 1 - 0.61 * 0.78^(n-1), n = 30 fps frames since start: 0.39, 0.52, 0.63, 0.71, 0.77, 0.82, 0.86 ... within
// 1 px after ~14 frames. The 39 % first frame is the "snap", the long 0.78 tail is the "soft landing".
// Never replace it with easeInOut or an overshooting spring, and never smooth measured keys afterwards.
const SS = n => n <= 0 ? 0 : n < 1 ? .39 * n : 1 - .61 * Math.pow(.78, n - 1);
const SSd = n => n <= 0 ? 0 : n < 1 ? .39 : -.61 * Math.log(.78) * Math.pow(.78, n - 1);   // its speed (per 30 fps frame)
const ss = (F, f0) => SS(n30(F, f0));                                                         // in film frames
// same curve, but lands EXACTLY on N (a hard stop on the frame you choose; duration law: <= 400 ms = 12 n)
const SSN = (n, N) => n <= 0 ? 0 : n >= N ? 1 : SS(n) / SS(N);
// same curve with the last `eps` of the move dropped, so a settled thing is EXACTLY still (no sub-pixel creep that
// keeps a "hold" from being byte-identical, and no shimmer from re-rasterising text 0.01 px apart)
const snapE = (n, eps = .002) => { const p = SS(n); return 1 - p < eps ? 1 : p; };

// ---------- exits and whips (MEASURED) ----------
// The last 6-10 frames of a shot accelerate ~1.5x per frame (measured tail: 3, 4, 5, 8, 12, 18, 32 px). Cut on the
// fastest frame; the next shot starts already moving the same way and snap-settles.
const EX = (n, N, g = 1.5) => n <= 0 ? 0 : n >= N ? 1 : (Math.pow(g, n) - 1) / (Math.pow(g, N) - 1);
// leave rest: accelerate (EX) for N1 frames, then a 0.78 geometric tail. The hand-over fraction is solved so speed is
// continuous (handing over at a fixed 54 % straight into SS dropped speed ~3x in one frame: a visible jolt).
const LS = (n, N1 = 11) => { const vT = -Math.log(.78), vEX = Math.log(1.5) * Math.pow(1.5, N1) / (Math.pow(1.5, N1) - 1), a = vT / (vEX + vT);
  return n <= 0 ? 0 : n < N1 ? a * EX(n, N1) : a + (1 - a) * (1 - Math.pow(.78, n - N1)); };
// slam into a beat: accelerate into the beat reaching a (0.9-0.94), hard stop = the snap, short snap-settle tail
const SL = (n, N = 10, a = .92) => n <= 0 ? 0 : n < N ? a * EX(n, N) : a + (1 - a) * SS(n - N);
// whip between two holds, built as a velocity table: speed grows ~1.5x per frame for `na` frames, peaks, then decays
// geometrically (dec per frame) into the next hold. u(0)=0, u(N)=1 exactly. .peak = the fastest frame (cut / swap there).
function whip(N, na = 7, g = 1.5, dec = .8) {
  const R = 100, n = Math.round(N * R), v = new Float64Array(n + 1), c = new Float64Array(n + 1);
  const sst = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  for (let i = 0; i <= n; i++) { const x = i / R; let vv = x < na ? (Math.pow(g, x) - 1) / (Math.pow(g, na) - 1) : Math.pow(dec, x - na);
    v[i] = vv * (1 - sst(na + .55 * (N - na), N, x)); }
  for (let i = 1; i <= n; i++) c[i] = c[i - 1] + (v[i] + v[i - 1]) / 2;
  for (let i = 0; i <= n; i++) c[i] /= c[n];
  let pk = 0; for (let i = 0; i <= n; i++) if (v[i] > v[pk]) pk = i;
  return { N, peak: pk / R, u: x => x <= 0 ? 0 : x >= N ? 1 : (f => lerp(c[Math.floor(f)], c[Math.min(n, Math.floor(f) + 1)], f - Math.floor(f)))(x * R) };
}
// arrive fast, land soft (course kit): share k of the remaining distance per frame, k .12-.19. 0 at f0 -> 1.
const app = (F, f0, k = .16) => F <= f0 ? 0 : 1 - Math.pow(1 - k, F - f0);
// geometric fade: each frame's change ~r x the previous. Use for fades into black from a bright frame (an eased cubic
// starts too steep there and reads as a jump: MEASURED diffs 1.3 -> 4.9 -> 12 in two frames).
const geo = (n, N, r = 1.9) => EX(n, N, r);

// ---------- keyframes ----------
// kf: piecewise. Fine for on/off values. For MOTION use sk(): piecewise-linear tables and kf(..., ioS) stop at every key,
// which reads as choppy holds and velocity kinks (one remake went from 51 jerky steps to 17 after switching to sk()).
function kf(F, keys, ease = E.lin) {
  if (F <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [f0, v0] = keys[i], [f1, v1] = keys[i + 1]; if (F <= f1) return lerp(v0, v1, ease((F - f0) / (f1 - f0))); }
  return keys[keys.length - 1][1];
}
// sk: monotone cubic spline (Fritsch-Carlson) through [[F, v], ...]: passes every key, never overshoots, never stops
// at a key unless the values say so. Cache the table: sk.make(keys) returns a function of F.
function skMake(keys) {
  const x = keys.map(k => k[0]), y = keys.map(k => k[1]), n = x.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  return F => {
    if (F <= x[0]) return y[0]; if (F >= x[n - 1]) return y[n - 1];
    let i = 0; while (F > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (F - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const _sk = new Map();
const sk = (F, keys) => { const k = JSON.stringify(keys); if (!_sk.has(k)) _sk.set(k, skMake(keys)); return _sk.get(k)(F); };
// measured per-frame array (one value per frame from f0), interpolated between integer frames
function samples(F, f0, arr) { const x = cl(F - f0, 0, arr.length - 1), a = Math.floor(x), b = Math.min(arr.length - 1, a + 1); return lerp(arr[a], arr[b], x - a); }
// measured reference track: window.TR = {"<frame>": {key: [x, y, ...]}}; nearest non-null sample within k frames.
// Run tools/validate_tracks.py before every render: one bad read = one visible glitch.
function tr(F, key, k = 6) {
  const T = window.TR || {}, get = f => (T[String(f)] || {})[key] || null;
  const a = Math.floor(F); let va = get(a), vb = get(a + 1);
  for (let i = 1; va === null && i <= k; i++) va = get(a - i) || get(a + i);
  if (va === null) return null; if (vb === null) vb = va;
  return va.map((v, i) => lerp(v, vb[i], F - a));
}

// ---------- layout helpers ----------
// Moving things go in transform: translate() with FRACTIONAL px. left/top snap to whole pixels, and a slow drift then
// steps 1 px every other frame (MEASURED: a whole phone stepped 0.8 / 2.9 px alternately on a slow camera drift).
// Pass extra transforms in tf, never as `transform:` inside st (the second one wins and the position is lost).
const A = (x, y, w, h, st = '', inner = '', tf = '') =>
  `<div class="a" style="left:0;top:0;${w != null ? `width:${w}px;` : ''}${h != null ? `height:${h}px;` : ''}transform:translate(${(+x).toFixed(3)}px,${(+y).toFixed(3)}px)${tf ? ' ' + tf : ''};${st}">${inner}</div>`;
// camera: everything inside moves together. s = scale, (tx, ty) = translate, origin top-left of the stage.
const camera = (inner, s = 1, tx = 0, ty = 0, o = {}) =>
  `<div class="a" style="left:0;top:0;width:${STAGE_W}px;height:${STAGE_H}px;transform-origin:0 0;transform:translate(${tx.toFixed(3)}px,${ty.toFixed(3)}px) scale(${s.toFixed(5)})${o.rot ? ` rotate(${o.rot}deg)` : ''};${o.blur > .15 ? `filter:blur(${o.blur.toFixed(2)}px);` : ''}${o.opacity != null ? `opacity:${o.opacity};` : ''}">${inner}</div>`;
// push about a focus point: scale z, and with k = 1 the world point (fx, fy) lands at the frame centre
const push = (z, fx, fy, k = 1) => [z, lerp(0, STAGE_W / 2 - fx * z, k), lerp(0, STAGE_H / 2 - fy * z, k)];
// Zoom with a morph: zoom = on-screen width / world width, on the SAME curve as the size (separate curves "pump").
// Radius springs in SCREEN space (r_world = r_screen / zoom) or a card-to-pill morph reads as a dialog box.
const zoomFor = (screenW, worldW) => screenW / worldW;

// ---------- blur, texture ----------
let _blurId = 0;
function dirBlur(sx, sy) {   // directional smear (SVG filter): follow the direction of the move
  const id = 'db' + (_blurId++);
  return { id, svg: `<svg width="0" height="0" style="position:absolute"><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.max(0, sx).toFixed(2)} ${Math.max(0, sy).toFixed(2)}"/></filter></svg>`, css: `filter:url(#${id});` };
}
const blurCss = b => b > .15 ? `filter:blur(${b.toFixed(2)}px);` : '';
const GRAIN = (op = .10, seed = 7) => `url('data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${op * 4} -${op * 1.2}'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`).replace(/'/g, '%27')}')`;

// ---------- text measurement (valid only after fonts load; index.html waits for them) ----------
// ls = CSS letter-spacing of the text ('-0.035em' or '-2.9px'): a measurement without it is too wide for tight headlines
function textW(t, font, ls = '0px') { const c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = font;
  const px = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]); c.letterSpacing = /em$/.test(ls) ? (parseFloat(ls) * px) + 'px' : ls;
  return c.measureText(t).width; }
function fitPx(lines, px, maxW, weight = 400, fam = BRAND.font, ls = 0) {
  const w = Math.max(...lines.map(l => textW(l, `${weight} ${px}px ${fam}`) + ls * px * l.length));
  return w > maxW ? px * maxW / w : px;
}

// ---------- text engines (MEASURED from a premium launch ad; frames are 30 fps grammar frames) ----------
// Headline build: the line is laid out at its FINAL positions; words pop on at their offsets, each fading in over
// 2 frames. Measured offsets: +0, +3, +7, +10, +13, +17, +20. Move the whole line with ONE camera; never re-centre per word.
const HEADLINE_OFFSETS = [0, 3, 7, 10, 13, 17, 20];
function headline(F, f0, words, o = {}) {
  const offs = o.offsets || HEADLINE_OFFSETS;
  return words.map((w, i) => { const n = n30(F, f0) - (offs[i] ?? offs[offs.length - 1] + 3.5 * (i - offs.length + 1));
    const a = cl(n / 2); return `<span style="display:inline-block;opacity:${a.toFixed(3)};${o.accent && o.accent.includes(i) ? `color:${BRAND.accent};` : ''}">${w}</span>`; })
    .join(o.space ?? ' ');
}
// Slot roll (word swap): old word -1, -4, -8, -16, -32 px over 5 frames, fading; new word +44 -> +20 -> 0. Blur |offset|/14.
const SLOT_OUT = [0, -1, -4, -8, -16, -32], SLOT_IN = [44, 20, 0];
// Pass o.font (the CSS font of the line) and the slot's width eases from the old word to the new one on SS; without it
// the slot is sized to one word and the rest of the line jumps on the swap frame (a one-frame kink, TESTED).
function slotRoll(F, f0, oldW, newW, o = {}) {
  const n = n30(F, f0), lh = o.lineH || '1.1em';
  const wid = o.font ? `width:${lerp(textW(oldW, o.font, o.ls), textW(newW, o.font, o.ls), SS(n - (o.inDelay ?? 3) + 1)).toFixed(2)}px;` : '';
  const yo = n <= 0 ? 0 : n >= 5 ? null : lerp(SLOT_OUT[Math.floor(n)], SLOT_OUT[Math.floor(n) + 1], n - Math.floor(n));
  const ni = n - (o.inDelay ?? 3), yi = ni <= 0 ? null : ni >= 2 ? 0 : lerp(SLOT_IN[Math.floor(ni)], SLOT_IN[Math.floor(ni) + 1], ni - Math.floor(ni));
  const span = (w, y, a) => `<span style="position:absolute;left:0;top:0;white-space:nowrap;transform:translateY(${y.toFixed(2)}px);opacity:${a.toFixed(3)};${blurCss(Math.abs(y) / 14)}">${w}</span>`;
  // baseline-aligned: the slot sits on the line exactly like the word it replaces (a fixed-height bottom-aligned box
  // shifted the whole line 4 px on the swap frame, TESTED)
  return `<span style="position:relative;display:inline-block;vertical-align:baseline;white-space:nowrap;overflow:visible;${wid || `min-height:${lh};`}">` +
    (yo !== null ? span(oldW, yo, 1 - cl(n / 5)) : '') + (yi !== null ? span(newW, yi, cl(ni / 1.5)) : '') +
    (wid ? '&nbsp;' : `<span style="visibility:hidden;white-space:nowrap">${o.sizeTo === 'old' ? oldW : newW}</span>`) + '</span>';
}
// Typing: ~1.4 characters per 30 fps frame, with a caret (pair a tick sound with ~70 % of the frames that add a char).
function typed(F, f0, text, o = {}) {
  const n = Math.max(0, n30(F, f0)), k = Math.min(text.length, Math.floor(n * (o.cps ?? 1.4)));
  const on = o.caret === false ? 0 : (k < text.length || Math.floor(n / 8) % 2 === 0 ? 1 : 0);   // blink only when done
  return text.slice(0, k) + `<span style="display:inline-block;width:.08em;height:1em;margin-left:.04em;vertical-align:-.12em;background:${o.caretColor || BRAND.accent};opacity:${on}"></span>`;
}
// Letter reveal with colour flash: about 1 letter per frame; the newest 1-3 letters are the accent, white (inherit) on the
// next frame; the first letter flashes too. MEASURED (a 4K desktop ad, 88 px line): the line rises 205 px on an
// exponential arrival of ~15 % of the remaining distance per frame (cap top 700, 668, 644, 624, 606, 588, 571 ... 495 by
// frame 24). An older version of this skill said 76 px on snap-settle; the frames say otherwise. o.rise, o.k override.
function letterFlash(F, f0, text, o = {}) {
  const n = n30(F, f0), per = o.per ?? 1.2, k = Math.min(text.length, Math.floor(Math.max(0, n) * per)), hot = o.hot ?? 3;
  const y = (o.rise ?? 205) * Math.pow(1 - (o.k ?? 0.15), Math.max(0, n));
  return `<span style="display:inline-block;transform:translateY(${y.toFixed(2)}px)">` + [...text.slice(0, k)].map((c, i) =>
    `<span style="color:${i >= k - hot && k < text.length ? BRAND.accent : 'inherit'}">${c}</span>`).join('') + '</span>';
}
// Colour wash on a wordmark: the whole word appears at once; a colour band crosses left -> right over ~8 frames per
// 5 letters, ending on ink. Returns a background-clip:text style for the word's span.
function washStyle(F, f0, letters, col = BRAND.accent, ink = BRAND.ink) {
  const dur = 8 * letters / 5, u = cl(n30(F, f0) / dur), x = lerp(-30, 130, u);
  return `background:linear-gradient(90deg,${ink} ${x - 30}%,${col} ${x - 10}%,${col} ${x}%,${ink} ${x + 20}%);-webkit-background-clip:text;background-clip:text;color:transparent;`;
}
// Logo spin-in: starts at -90 deg, on frame 2 jumps 26 deg toward upright, then decays to 0 by ~frame 20, while scaling
// 1.96 -> 1 on the same decay. MEASURED rotation table:
const SPIN_TABLE = [-90, -90, -64, -52, -43, -36, -30, -25, -21, -18, -15, -12.5, -10.3, -8.4, -6.8, -5.4, -4.2, -3.1, -2.1, -1.2, 0];
function spinIn(F, f0) {
  const n = cl(n30(F, f0), 0, SPIN_TABLE.length - 1), i = Math.floor(n), rot = lerp(SPIN_TABLE[i], SPIN_TABLE[Math.min(i + 1, SPIN_TABLE.length - 1)], n - i);
  return { rot, scale: 1 + .96 * (rot / -90) };
}
// Window fly-in: start pose CLOSE (+150 px x, +300 px y, rotateX 58, rotateY -28, scale .82, perspective 1600);
// progress by frame 0, .3, .7, .9, .97, 1; stagger windows 3-4 frames. A far start pose reads as popping in late.
const FLYIN = [0, .3, .7, .9, .97, 1];
function flyIn(F, f0) {
  const n = cl(n30(F, f0), 0, 5), i = Math.floor(n), p = lerp(FLYIN[i], FLYIN[Math.min(5, i + 1)], n - i);
  return `perspective(1600px) translate(${lerp(150, 0, p).toFixed(2)}px,${lerp(300, 0, p).toFixed(2)}px) rotateX(${lerp(58, 0, p).toFixed(2)}deg) rotateY(${lerp(-28, 0, p).toFixed(2)}deg) scale(${lerp(.82, 1, p).toFixed(4)})`;
}
// Click: the icon squashes 17 % (origin 50 % 80 %) over 4 frames down and 5 up. Pair a click sound with the press frame.
const clickScale = (F, f0) => { const n = n30(F, f0); return n <= 0 || n >= 9 ? 1 : n < 4 ? 1 - .17 * E.outQ(n / 4) : 1 - .17 * (1 - E.ioS((n - 4) / 5)); };
// Chat bubble arrival: scale .47 -> .86 -> 1 over 4 frames, from its own corner, while the thread scrolls up on SS.
const bubbleScale = (F, f0) => { const n = n30(F, f0); return n <= 0 ? .47 : n >= 4 ? 1 : n < 1 ? lerp(.47, .86, n) : lerp(.86, 1, SS((n - 1) * 1.6)); };

// ---------- audio-driven data (tools: engines/html/audio_data.py -> data/audio.js, tools/transcribe.py -> data/words.js)
const rms = F => { const R = window.RMS || []; return R.length ? R[cl(Math.round(F), 0, R.length - 1)] : 0; };
const bands = F => { const B = window.BANDS || []; return B.length ? B[cl(Math.round(F), 0, B.length - 1)] : [0, 0, 0]; };
const words = (a, b) => (window.WORDS || []).filter(x => x[1] >= a && x[1] <= b).map(([w, s, e]) => ({ w, s, e }));
// word-synced line: each word appears on its spoken frame, newest word blurred 8 px -> 0 over 2 frames
function syncLine(F, ws, o = {}) {
  return ws.map(({ w, s }) => { if (F < s) return ''; const age = F - s, b = age < 2 ? 8 * (1 - age / 2) : 0, op = age < 2 ? .6 + .2 * age : 1;
    const acc = o.accent && o.accent.includes(w.replace(/[^\w']/g, '').toLowerCase());
    return `<span style="${blurCss(b)}opacity:${op};${acc ? `color:${BRAND.accent}` : ''}">${w}</span>`; }).join(' ');
}
// live waveform: n bars driven by the real audio, history scrolls left one slot per half frame
function liveWave(F, x, y, w, h, o = {}) {
  const n = o.n || 64, col = o.col || BRAND.accent, gain = o.gain || 1; let s = '';
  for (let i = 0; i < n; i++) { const f = F - (n - 1 - i) * .5, env = rms(f) * gain;
    const shape = .55 + .45 * Math.abs(Math.sin(i * 1.7 + Math.floor(f / 2) * .9 + hash(i) * 3)), bh = h * cl(env * shape, .05, 1);
    s += `<rect x="${(i * w / n).toFixed(1)}" y="${(h / 2 - bh / 2).toFixed(1)}" width="${(w / n * .46).toFixed(1)}" height="${bh.toFixed(1)}" rx="${(w / n * .23).toFixed(1)}" fill="${col}" opacity="${(.35 + .65 * i / n).toFixed(2)}"/>`; }
  return `<svg class="a" style="left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}">${s}</svg>`;
}

// ---------- brand pieces ----------
// logo as a CSS mask so any fill or gradient works (use the brand's OFFICIAL mark, bundled in assets/)
const mark = (px, src, fill = '#fff', extra = '') =>
  `<div style="width:${px}px;height:${px}px;background:${fill};-webkit-mask:url(${src}) center/contain no-repeat;mask:url(${src}) center/contain no-repeat;${extra}"></div>`;
// macOS-style arrow cursor. rot (deg) faces the direction of travel; s = 1.5 hover, .85 press. It lives in SCENE space:
// under a camera zoom its size follows the camera.
function cursor(x, y, s = 1, rot = 0, blur = 0) {
  return `<svg class="a" style="left:0;top:0;width:32px;height:39px;overflow:visible;z-index:50;transform-origin:2px 2px;transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot}deg) scale(${s});${blurCss(blur)}" viewBox="0 0 32 39">
  <path d="M2 2 L2 31 L9.5 24.5 L14.5 36 L19.5 34 L14.5 22.5 L24.5 22.5 Z" fill="#000" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" style="filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))"/></svg>`;
}

// ---------- registry + seek ----------
window.SHOTS = [];
function SHOT(s) { if (s.f0 !== Math.round(s.f0)) throw new Error(`shot ${s.id}: f0 must be a whole frame (hard cuts sit on whole frames)`); SHOTS.push(s); SHOTS.sort((a, b) => a.f0 - b.f0); }
window.HOLDS = window.HOLDS || [];   // remakes only: frames the reference itself holds, [[from, to, frameToShow], ...]
const _owner = F => SHOTS.find(s => F >= s.f0 && F <= s.f1 + .999);
window.seekFrame = F => {
  const h = HOLDS.find(([a, b]) => F >= a && F <= b), G = h ? h[2] : F, s = _owner(G);
  document.getElementById('stage').innerHTML = s ? s.render(G - s.f0, G) : (window.MISSING ? MISSING(G) : '');
  return true;
};
// subframe for motion blur: the offset is clamped inside the shot that owns F, so a hard cut never blends two shots
// (a cut inside a frame's shutter window averages into a grey half-and-half frame)
window.seekSub = (F, off) => { const s = _owner(F); return window.seekFrame(s ? Math.min(s.f1 + .999, Math.max(s.f0, F + off)) : F + off); };
window.seek = t => seekFrame(Math.round(t * FPS * 1000) / 1000);
// Motion-blur sample count. If the film defines window.SPEED(F) = the fastest on-screen speed in px per frame (camera,
// every moving layer), render.mjs uses this: 1 sample below 8 px/frame (crisp), else enough that copies sit <= 1.5 px
// apart (MEASURED: 16 samples on a 150 px/frame whip left copies ~9 px apart = stacked duplicates "SSSSaaaa").
window.SHUTTER = window.SHUTTER ?? .5;
window.SUBN = F => { if (typeof window.SPEED !== 'function') return null; const v = window.SPEED(F);
  return v < 8 ? 1 : Math.min(64, Math.max(4, Math.ceil(v * SHUTTER / 1.5))); };
