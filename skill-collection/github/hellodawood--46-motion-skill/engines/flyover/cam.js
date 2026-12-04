/* Fly-over camera: a PURE function of t (seconds). Works in the browser (film.html) and in node (cues.mjs).
   World = page pixels: x right, y down the page, z up off the page toward the lens. The camera looks at (720, Ly, 0).

   makeFlyCam({PH, Y0, YFOOT, LANDW}) -> {cam(t), proj(c, x, y, z), basis(c), P(t), ...}
     PH     page height after hidden sections are removed (cap/layers.json H)
     Y0     look point at t = 0 (page px). 420 put the hero product sharp with the headline at the top on one page; a page
            with a taller hero needed 950 before the wordmark and the main button were whole at t = 0. Check the t=0 still.
     YFOOT  where the glide's look point arrives at 8.0 s: the footer's top minus 480 (same rule on every page so far)
     LANDW  how wide the hero lands as the end card (px of the 1440 frame). 1018 by default; capped so the hero card
            fits under the title with ~40 px to spare: LANDW <= 829 * 1440 / HERO_H.

   The timing is the approved recipe (keep it exactly; move the lifts, not the camera):
     0-0.6 the glide eases in from rest | 0.6-1.25 half speed | 1.25-1.6 doubles to cruise | 1.6-7.3 ONE steady cruise
     7.3-8.3 eases to 0.12 of cruise | 7.75-9.25 rise (log-scale zoom-out, trapezoid speed; tilt flattens 8.15-8.95; the
     page's bottom edge settles 42 px above the frame bottom, handed over 8.0-8.5) | 9.25-9.47 overhead: the whole page
     as one strip, creeping 3.5 % closer | 9.47-9.97 dive (log-scale zoom eased in and out, top edge pinned, the top
     dropping to y 283) | 9.97-14.5 the hero as an end card, creeping 2 % closer.
   The glide is driven by ONE speed curve, summed over time into a position. Position keys (one every half second,
   say) make it stop and surge. Distance eases out 1360 -> 1700 and never back in; no turning, no sideways swing. */
(function (G) {
G.makeFlyCam = function (o = {}) {
  const F = o.F || 1880, W = o.W || 1440, HF = o.HF || 1152, TILT = (o.tiltDeg ?? 56) * Math.PI / 180;
  const PH = o.PH, Y0 = o.Y0 ?? 420, YFOOT = o.YFOOT ?? (PH - 1160), LANDW = o.LANDW || 1018;
  // end-card focus pull (page px toward the lens, eased in 9.8-10.2 s). MEASURED failure: with the focus on the card itself,
  // lifted pieces and the corner tiles sat in front of it and the brand's own header logo read half soft for the whole
  // hold. 150 puts the card 150 px behind the focus, about 0.3 px of blur, under the 0.6 px cut-off. 0 = the first film.
  const ENDFOCUS = o.endFocus ?? 150;
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const s5 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); };
  const lerp = (a, b, u) => a + (b - a) * u;
  // glide speed as a fraction of cruise (1 = full speed)
  function share(t) {
    if (t < 0.6) return 0.5 * ss(0, 0.6, t); if (t < 1.25) return 0.5; if (t < 1.6) return 0.5 + 0.5 * ss(1.25, 1.6, t);
    if (t < 7.3) return 1.0; if (t < 8.3) return 0.12 + 0.88 * (1 + Math.cos(Math.PI * (t - 7.3))) / 2; return 0.12;
  }
  const DT = 1 / 1200, N = Math.ceil(12 / DT), S = new Float64Array(N + 1);
  for (let i = 1; i <= N; i++) { const t = (i - .5) * DT; S[i] = S[i - 1] + share(t) * DT; }
  const Si = t => { const x = Math.max(0, t) / DT, i = Math.min(N - 1, Math.floor(x)); return S[i] + (S[i + 1] - S[i]) * (x - i); };
  const CRUISE = (YFOOT - Y0) / Si(8.0);              // page px per second at full cruise (about 1,090 on a 9,160 px page)
  const P = t => Y0 + CRUISE * Si(t);                  // the look point down the page
  const Dfl = t => 1360 + 340 * s5(0.2, 8.0, t);       // distance eases out, never back in
  function proj(c, x, y, z) {
    const ct = Math.cos(c.tilt), st = Math.sin(c.tilt), cy = c.Ly + c.D * st, cz = c.D * ct;
    const dx = x - 720, dy = y - cy, dz = z - cz, fd = -dy * st - dz * ct, up = -dy * ct + dz * st;
    return [W / 2 + F * dx / fd, HF / 2 - F * up / fd, fd];
  }
  function basis(c) { const ct = Math.cos(c.tilt), st = Math.sin(c.tilt);
    return { C: [720, c.Ly + c.D * st, c.D * ct], R: [1, 0, 0], U: [0, -ct, st], Fw: [0, -st, -ct] }; }
  const DOVER = F * PH / (HF - 84);                    // overhead: the page fits with 42 px margins
  const DEND = F * 1440 / LANDW;                       // the hero lands LANDW wide
  const PIN = HF - 42;
  function solveLy(D, tilt, yEdge, target) {
    const st = Math.sin(tilt), ct = Math.cos(tilt); let hi = 30000, lo = st > 1e-4 ? yEdge - D * st - (D * ct * ct - 50) / st : -30000;
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2, s = proj({ Ly: m, D, tilt }, 720, yEdge, 0)[1]; if (s > target) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // trapezoid speed for the rise, integrated (speeding up 7.75-8.35, even 8.35-8.95, slowing to a stop at 9.25)
  function trap(t) { const a = 7.75, b = 8.35, c = 8.95, d = 9.25, v = x => x < a ? 0 : x < b ? (x - a) / (b - a) : x < c ? 1 : x < d ? 1 - (x - c) / (d - c) : 0;
    let s = 0, tot = 0; const n = 400; for (let i = 0; i < n; i++) { const x = a + (d - a) * (i + .5) / n, w = v(x) * (d - a) / n; tot += w; if (x < t) s += w; } return s / tot; }
  function cam(t) {
    let c;
    if (t < 9.25) {
      const tilt = TILT * (1 - ss(8.15, 8.95, t));
      let D = Dfl(t);
      if (t > 7.75) D = Math.exp(lerp(Math.log(Dfl(7.75)), Math.log(DOVER), trap(t)));
      let Ly = P(t);
      if (t > 8.0) { const pg = proj({ Ly: P(t), D, tilt }, 720, PH, 0), bg = pg[2] > 50 ? Math.min(pg[1], 2600) : 2600;
        Ly = solveLy(D, tilt, PH, lerp(bg, PIN, ss(8.0, 8.5, t))); }
      c = { Ly, D, tilt };
    } else if (t < 9.47) { const u = ss(9.25, 9.47, t); c = { Ly: PH / 2, D: DOVER * (1 - 0.035 * u), tilt: 0 }; }
    else {
      const D0 = DOVER * 0.965; let D;
      if (t < 9.97) { let u = (t - 9.47) / 0.5; u = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; D = Math.exp(lerp(Math.log(D0), Math.log(DEND), u)); }
      else { const u = Math.max(0, t - 9.97), r = u < 0.6 ? u * u / (2 * 0.6) : 0.3 + (u - 0.6); D = DEND / (1 + 0.02 * r / (0.3 + 3.93)); }
      const top0 = HF / 2 - (PH / 2) * F / D0, top = lerp(top0, 283, ss(9.62, 9.97, t));
      const Dl = t <= 9.97 ? D : DEND;
      c = { Ly: (HF / 2 - top) * Dl / F, D, tilt: 0 };
    }
    c.F = c.D - ENDFOCUS * ss(9.8, 10.2, t); c.t = t; return c;   // focus = distance to the look point (end card: pulled in)
  }
  return { cam, proj, basis, P, share, CRUISE, F, W, HF, PH, Y0, YFOOT, LANDW, DEND, DOVER, ss, s5, lerp, DUR: 14.5, FPS: 60 };
};
})(typeof window !== 'undefined' ? window : globalThis);
