/* Demo scene for ui2d: "number go up" on the invented Northwind dashboard (copy it into your film folder as scene.js).
   ONE idea: the total counts up with its own chart, and one sale tips it onto the real number.
   60 fps, 480 frames (8 s). Every value at rest is the real captured pixels; digits are typeset sprites only while they
   move. Story (frames):
     0-19     the total, pushed in to 2.6x, at rest (= the real screen)
     20-45    whip out to the chart. The line rewinds right to left on the camera's own curve, and on the whip's
              FASTEST frame the total goes back to the month's low (no subframe ever mixes the two states)
     50-280   the line draws left to right; each step of the line rolls the total up (columns land left to right)
     300-325  whip out to the whole dashboard
     332-342  the new sale drops into Activity (the rows below slide down to make room), landing ON frame 342;
              341 is the press frame (the total dips 3.5 %)
     342      THE CLIMAX, a 0 ms flip on one frame: the total jumps to its real value, the chart's last step and end dot
              appear, the sale row lands. Sound: the loudest moment of the film goes here.
     372-397  push back in to the total; at rest to the end. */
SCENE({
  fps: 60, frames: 480, shutter: .5,
  setup(api) {
    const L = api.lib, b = api.box;
    const T = this.T = { W1: 20, W1N: 26, HEAD0: 50, HEAD1: 280, W2: 300, W2N: 26, ROW: 332, FLIP: 342, W3: 372, W3N: 26 };
    // hold creep rates: at 60 fps a creep under ~1 %/s renders IDENTICAL consecutive frames after encoding (TESTED on this
    // demo at 0.4-0.8 %/s: frozen runs), so holds creep 1.5-2 %/s; the anchor keeps the number's screen spot fixed
    this.fr = {
      TOT: { s: 2.7, cx: 610, cy: 150, rate: .02, anchor: [425, 149] },       // the total on the left third, sidebar out of frame
      CH: { s: 1.55, cx: 836, cy: 300, rate: .015 },                           // total + whole chart + tabs
      ALL: { s: 1.12, cx: 720, cy: 450, rate: .018, anchor: [425, 149] },     // the whole dashboard: total AND the sale row
    };
    this.cam = L.track(this.fr, [['hold', 'TOT', 0], ['whip', 'TOT', 'CH', T.W1, T.W1N], ['hold', 'CH', T.W1 + T.W1N],
      ['whip', 'CH', 'ALL', T.W2, T.W2N], ['hold', 'ALL', T.W2 + T.W2N], ['whip', 'ALL', 'TOT', T.W3, T.W3N], ['hold', 'TOT', T.W3 + T.W3N]], this.fps);
    this.reset = Math.round(this.cam.peaks[0]);                              // whip 1's fastest frame
    const ch = api.P('chart').chart, path = ch.path;
    const steps0 = L.makeChart(path, { F0: 0, F1: 1 }).steps;                  // the drop to the low, the climbs, the last step
    const drop = steps0[0], last = steps0[steps0.length - 1];
    // the head draws from right after the drop to right before the last step, on a designed speed profile
    this.chart = L.makeChart(path, { F0: T.HEAD0, F1: T.HEAD1, x0: drop.x + 1, x1: last.x - 1.5, fps: this.fps,
      keys: [[0, 0], [.06, 1], [.35, 1], [.5, .55], [.8, .7], [.95, .3], [1, 0]] });
    // value scale from the chart itself: the last step IS the sale shown in Activity (+$1,240.00), the end level is the
    // real total. Linear in between (an assumption: say so if you use it on a real chart).
    const FINAL = 48210.75, SALE = 1240.00, k = SALE / (last.y0 - last.y1), val = y => Math.round((FINAL - (y - last.y1) * k) * 100) / 100;
    this.V0 = val(drop.y1);
    const steps = this.chart.steps.slice(1, -1).map(s => ({ F: Math.round(this.chart.frameAt(s.x)), v: val(s.y1) }));
    steps.push({ F: T.FLIP, v: FINAL, flip: true });
    this.steps = steps;
    this.odo = L.makeOdometer(api.P('total').number, this.V0, steps, { pitch: 64, settle: 12, stag: 2 });
    this.stroke = ch.stroke; this.lineW = ch.width || 2.5;
  },
  camera(F) { return this.cam.at(F); },
  layers(F, api) {
    const L = api.lib, T = this.T, ops = [api.floor()];
    for (const n of ['top', 'side', 'label', 'delta', 'tabs', 'accounts', 'accTitle', 'acc1', 'acc2', 'acc3', 'acc4', 'activity', 'actTitle']) ops.push(api.piece(n));
    // ---- chart: rewinds during whip 1, draws with the count, complete from the flip on
    const cb = api.box('chart'), final = F < T.W1 || F >= T.FLIP - .5;
    let hx;
    if (final) { ops.push(api.piece('chart')); hx = null; }
    else {
      if (F < T.W1 + T.W1N) { const u = this.cam.segs[1].P.u(F - T.W1); hx = L.lerp(cb[2], this.chart.X0, u); }
      else hx = this.chart.headX(F);
      ops.push(api.piece('chart', { clip: [cb[0] - 2, cb[1] - 2, hx + .5, cb[3] + 2], id: 'chart' }));
      // the head dot rides the line; it pops a little on every step (the step's 30 fps grammar frames)
      let pop = 0; for (const s of this.steps) { const n = (F - s.F) / 2; if (n > 0) pop = Math.max(pop, .5 * Math.min(1, n / .6) * (1 - L.SS(n))); }
      const hy = this.chart.yAt(hx), col = this.stroke;
      ops.push({ id: 'dot', mx: hx, my: hy, draw: ctx => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, 5 * (1 + pop), 0, 7); ctx.fill(); } });
    }
    // ---- total: real pixels at rest, the odometer between the reset and the flip; press frame right before the flip
    if (F < this.reset - .5 || F >= T.FLIP - .5) ops.push(api.piece('total'));
    else { const press = F >= T.FLIP - 1.5 ? .965 : 1, box = api.box('total'), odo = this.odo, img = c => api.glyph('total', c);
      ops.push({ id: 'total', mx: box[0], my: box[1], speed: odo.speed(F), draw: ctx => { if (press !== 1) { ctx.translate(box[0], box[3]); ctx.scale(press, press); ctx.translate(-box[0], -box[3]); }
        odo.draw(ctx, F, img, box); } });
    }
    // ---- activity: the sale drops in and the older rows slide down to make room, all landing ON the flip frame
    const q = F >= T.FLIP ? 1 : F < T.ROW ? 0 : L.SSN((F - T.ROW) * 30 / this.fps, (T.FLIP - T.ROW) * 30 / this.fps);
    const pitch = api.box('act2')[1] - api.box('actNew')[1];
    for (const n of ['act2', 'act3', 'act4']) ops.push(api.piece(n, { dy: -pitch * (1 - q), id: n, clip: api.box('activity') }));
    if (q > 0) ops.push(api.piece('actNew', { dy: -16 * (1 - q), a: Math.min(1, q * 2) }));
    return ops;
  },
  debug(F) { return { read: this.odo.read(F), head: this.chart.headX(F) }; },
});
