/* stick.js - SVG stickman rig for HyperFrames. Pure function of film time (seek-safe).
 *
 *   var bob = Stick.make("#g-bob", { color: "#222", scale: 1, hat: "crown", item: "sword" });
 *   bob.keys([
 *     { t: 0,   pose: "stand", x: 200, y: 600, face: "happy" },
 *     { t: 2,   pose: "walk",  x: 600, y: 600 },          // walks there (leg cycle from distance)
 *     { t: 2.5, pose: "point", face: "angry", flip: true },
 *   ]);
 *   HFW.onFrame(function (t) { bob.draw(t); });           // or Stick.drawAll(t)
 *
 *   Stick.army("#g-army", { n: 24, cols: 6, dx: 46, dy: 30, color: "#b33", seed: 3, hat: "helmet", item: "spear" })
 *     .keys([...same key format...])   // every soldier follows, with small seeded offsets
 *
 * (x, y) = feet position in the parent SVG's units. Poses blend over `blend` seconds (default 0.25)
 * after each key time. Faces: happy, sad, angry, shock, smug, dead, none.
 * hats: none, crown, helmet, turban, tophat, cap. items: none, sword, spear, shield, flag, scroll, phone.
 */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var L = { torso: 58, neck: 6, head: 17, upper: 30, fore: 28, thigh: 34, shin: 34 };
  // angles in degrees; 0 = straight down, positive = toward the figure's front (right)
  var P = {
    stand:  { lean: 0,  ua: [-12, 12], fa: [-6, 6],     th: [-6, 6],   sh: [0, 0] },
    point:  { lean: 4,  ua: [-14, 100], fa: [-8, 95],   th: [-6, 8],   sh: [0, 0] },
    cheer:  { lean: 0,  ua: [-155, 155], fa: [-170, 170], th: [-10, 10], sh: [0, 0] },
    think:  { lean: 3,  ua: [-10, 35],  fa: [-6, 155],  th: [-5, 5],   sh: [0, 0] },
    shrug:  { lean: 0,  ua: [-60, 60],  fa: [-140, 140], th: [-6, 6],  sh: [0, 0] },
    sad:    { lean: 14, ua: [-4, 6],    fa: [-2, 4],    th: [-4, 4],   sh: [0, 0] },
    fight:  { lean: 8,  ua: [-30, 140], fa: [20, 175],  th: [-22, 26], sh: [10, 0] },
    block:  { lean: -4, ua: [40, 60],   fa: [120, 130], th: [-20, 20], sh: [6, 0] },
    sit:    { lean: -6, ua: [10, 20],   fa: [60, 70],   th: [88, 92],  sh: [-90, -90], drop: 34 },
    // fall / dead = a body pose rotated as a whole around the feet (body: degrees, lift: px up)
    fall:   { lean: 0, ua: [-120, 150], fa: [-150, 170], th: [-15, 20], sh: [0, -20], body: -70, lift: 6 },
    dead:   { lean: 0, ua: [-100, 100], fa: [-110, 110], th: [-10, 10], sh: [0, 0], body: -90, lift: 8 },
    walk:   { lean: 4,  ua: [0, 0], fa: [0, 0], th: [0, 0], sh: [0, 0], cycle: 0.9 },
    run:    { lean: 16, ua: [0, 0], fa: [0, 0], th: [0, 0], sh: [0, 0], cycle: 1.6 },
    march:  { lean: 0,  ua: [0, 0], fa: [0, 0], th: [0, 0], sh: [0, 0], cycle: 1.1 },
  };
  var all = [];

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function rad(d) { return (d * Math.PI) / 180; }
  function end(x, y, a, len) { return [x + Math.sin(rad(a)) * len, y + Math.cos(rad(a)) * len]; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smooth(u) { return u * u * (3 - 2 * u); }
  function mul(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function poseAngles(name, phase) {
    var p = P[name] || P.stand;
    if (!p.cycle) return { lean: p.lean, ua: p.ua, fa: p.fa, th: p.th, sh: p.sh, body: p.body || 0, lift: p.lift || 0, drop: p.drop || 0 };
    var s = Math.sin(phase * Math.PI * 2), c = Math.cos(phase * Math.PI * 2);
    var amp = name === "run" ? 1.5 : 1, mar = name === "march";
    return {
      lean: p.lean,
      ua: mar ? [-8, 8] : [-30 * s * amp, 30 * s * amp],
      fa: mar ? [-4, 4] : [-30 * s * amp + 25 * amp, 30 * s * amp + 25 * amp], // elbows bend forward
      th: [30 * s * amp, -30 * s * amp],
      sh: [Math.max(0, -40 * c * amp) * -1, Math.max(0, 40 * c * amp) * -1],
      body: 0, lift: 0, drop: 0,
    };
  }
  function blendPose(a, b, u) {
    function arr(x, y) { return [lerp(x[0], y[0], u), lerp(x[1], y[1], u)]; }
    return { lean: lerp(a.lean, b.lean, u), ua: arr(a.ua, b.ua), fa: arr(a.fa, b.fa), th: arr(a.th, b.th), sh: arr(a.sh, b.sh),
             body: lerp(a.body, b.body, u), lift: lerp(a.lift, b.lift, u), drop: lerp(a.drop, b.drop, u) };
  }

  var FACES = {
    happy: { eyes: "dot", mouth: "M-7 4 Q0 11 7 4" },
    sad: { eyes: "dot", mouth: "M-7 9 Q0 2 7 9" },
    angry: { eyes: "angry", mouth: "M-7 8 L7 6" },
    shock: { eyes: "big", mouth: "M-4 6 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0" },
    smug: { eyes: "half", mouth: "M-6 5 Q2 10 8 3" },
    dead: { eyes: "x", mouth: "M-6 7 L6 7" },
    none: null,
  };

  function Fig(parent, o) {
    o = o || {};
    this.o = o;
    this.color = o.color || "#1d1d1f";
    this.g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }, parent);
    var sw = o.stroke || 6, c = this.color;
    this.limbs = {};
    var self = this;
    ["thL", "shL", "thR", "shR", "torso", "uaL", "faL", "uaR", "faR"].forEach(function (k) {
      self.limbs[k] = el("line", { stroke: c, "stroke-width": sw }, self.g);
    });
    this.item = o.item && o.item !== "none" ? el("g", {}, this.g) : null;
    if (this.item) drawItem(this.item, o.item, o.itemColor || "#6b6b6b");
    this.headG = el("g", {}, this.g);
    el("circle", { r: L.head, fill: o.skin || "#fff", stroke: c, "stroke-width": sw }, this.headG);
    if (o.hat && o.hat !== "none") drawHat(this.headG, o.hat, o.hatColor || c);
    this.faceG = el("g", { stroke: c, "stroke-width": 2.6, fill: "none" }, this.headG);
    this.curFace = null;
    this.ks = [{ t: 0, pose: "stand", x: 0, y: 0, face: "happy" }];
    this.jit = { dx: 0, dy: 0, ph: 0, sc: 1 };
    all.push(this);
  }
  function drawHat(g, h, c) {
    var hats = {
      crown: '<path d="M-14 -13 L-14 -27 L-7 -19 L0 -30 L7 -19 L14 -27 L14 -13 Z" fill="#f2c230" stroke="#8a6a00" stroke-width="2"/>',
      helmet: '<path d="M-19 -4 A19 19 0 0 1 19 -4 Z" fill="' + c + '"/><line x1="-22" y1="-4" x2="22" y2="-4" stroke="' + c + '" stroke-width="4"/>',
      turban: '<ellipse cx="0" cy="-13" rx="19" ry="10" fill="#f5f0e6" stroke="#999" stroke-width="2"/>',
      tophat: '<rect x="-12" y="-44" width="24" height="28" fill="#111"/><rect x="-19" y="-18" width="38" height="5" fill="#111"/>',
      cap: '<path d="M-17 -8 A17 15 0 0 1 17 -8 Z" fill="' + c + '"/><path d="M10 -9 L30 -6 L12 -4 Z" fill="' + c + '"/>',
    };
    var w = el("g", {}, g); w.innerHTML = hats[h] || "";
  }
  function drawItem(g, it, c) {
    var items = {
      sword: '<line x1="0" y1="0" x2="0" y2="-62" stroke="' + c + '" stroke-width="5"/><line x1="-10" y1="-8" x2="10" y2="-8" stroke="#6b4a1f" stroke-width="5"/>',
      spear: '<line x1="0" y1="20" x2="0" y2="-80" stroke="#6b4a1f" stroke-width="4"/><path d="M-6 -78 L0 -96 L6 -78 Z" fill="' + c + '"/>',
      shield: '<path d="M-16 -20 L16 -20 L16 4 Q0 24 -16 4 Z" fill="' + c + '" stroke="#222" stroke-width="3"/>',
      flag: '<line x1="0" y1="20" x2="0" y2="-90" stroke="#6b4a1f" stroke-width="4"/><path d="M0 -90 L44 -80 L0 -66 Z" fill="' + c + '"/>',
      scroll: '<rect x="-12" y="-16" width="24" height="30" rx="4" fill="#f3e2b3" stroke="#a17c35" stroke-width="2.5"/>',
      phone: '<rect x="-7" y="-14" width="14" height="24" rx="3" fill="#222"/>',
    };
    g.innerHTML = items[it] || "";
  }

  Fig.prototype.keys = function (ks) {
    var last = { t: 0, pose: "stand", x: 0, y: 0, face: "happy", flip: false, scale: 1, rot: 0 };
    this.ks = ks.map(function (k) { last = Object.assign({}, last, k); return last; });
    return this;
  };
  Fig.prototype.stateAt = function (t) {
    var ks = this.ks, i = 0;
    while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
    var a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
    var prev = ks[Math.max(0, i - 1)];
    // position moves from key a to key b; pose of key a blends in from prev pose
    var u = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
    var moving = (a.x !== b.x || a.y !== b.y) && t < b.t && t >= a.t;
    var mu = a.ease === "linear" || P[a.pose] && P[a.pose].cycle ? u : smooth(u);
    var x = moving ? lerp(a.x, b.x, mu) : (t < a.t ? a.x : (t >= b.t ? b.x : a.x));
    var y = moving ? lerp(a.y, b.y, mu) : (t >= b.t ? b.y : a.y);
    if (i === ks.length - 1) { x = a.x; y = a.y; }
    var bl = a.blend == null ? 0.25 : a.blend;
    var bu = smooth(Math.max(0, Math.min(1, (t - a.t) / Math.max(1e-6, bl))));
    var dist = Math.abs(x - ks[0].x) + Math.abs(y - ks[0].y);
    var phase = (P[a.pose] && P[a.pose].cycle ? (dist / 70 + this.jit.ph) : 0) + (a.pose === "march" ? t * 1.6 : 0);
    var pa = poseAngles(a.pose, phase), pp = poseAngles(prev.pose, phase);
    var pose = i === 0 ? pa : blendPose(pp, pa, bu);
    return { x: x, y: y, pose: pose, face: a.face, flip: a.flip, scale: a.scale || 1, rot: lerp(prev.rot || 0, a.rot || 0, bu), hide: a.hide };
  };
  // Path following: position comes from an SVG path between t0 and t0+dur (pose cycles with distance).
  Fig.prototype.follow = function (t) {
    var P = this.path; if (!P) return null;
    if (P.len == null) P.len = P.el.getTotalLength();
    var u = Math.max(0, Math.min(1, (t - P.t0) / P.dur));
    u = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;   // same ease as HFW.arrow
    var back = (P.back || 0) / P.len;                                    // block trails behind the arrow tip
    u = Math.max(0, u - back * (u > 0 ? 1 : 0));
    var a = P.el.getPointAtLength(P.len * u), b = P.el.getPointAtLength(Math.min(P.len, P.len * u + 3));
    return { x: a.x, y: a.y, moving: t > P.t0 && t < P.t0 + P.dur, flip: b.x < a.x - 0.01, dist: P.len * u };
  };
  Fig.prototype.draw = function (t) {
    var s = this.stateAt(t), j = this.jit, p = s.pose;
    var fo = this.follow(t);
    if (fo) {
      s.x = fo.x; s.y = fo.y; s.flip = fo.flip;
      if (fo.moving) { p = poseAngles(this.path.pose || "march", fo.dist / 40 + j.ph); }
      if (t < this.path.t0 - 0.01 && this.path.hideBefore) { this.g.setAttribute("opacity", 0); return; }
    }
    if (s.hide) { this.g.setAttribute("opacity", 0); return; }
    this.g.setAttribute("opacity", 1);
    var f = s.flip ? -1 : 1, sc = s.scale * (this.o.scale || 1) * j.sc;
    // build in local space: hip at (0, -(thigh+shin)), y down
    var hip = [0, -(L.thigh + L.shin) + (p.drop || 0)];
    var lean = p.lean;
    var neck = [hip[0] + Math.sin(rad(lean)) * L.torso, hip[1] - Math.cos(rad(lean)) * L.torso]; // torso goes UP from hip
    var head = [neck[0] + Math.sin(rad(lean)) * (L.neck + L.head), neck[1] - Math.cos(rad(lean)) * (L.neck + L.head)];
    var sh = [neck[0] - Math.sin(rad(lean)) * 4, neck[1] + Math.cos(rad(lean)) * 4];
    function limb(base, a1, a2, l1, l2, k1, k2) {
      var m = end(base[0], base[1], a1 + lean * 0.3, l1), e = end(m[0], m[1], a2 + lean * 0.3, l2);
      set(k1, base, m); set(k2, m, e); return e;
    }
    var L_ = this.limbs;
    function set(k, a, b) { L_[k].setAttribute("x1", a[0].toFixed(1)); L_[k].setAttribute("y1", a[1].toFixed(1)); L_[k].setAttribute("x2", b[0].toFixed(1)); L_[k].setAttribute("y2", b[1].toFixed(1)); }
    // legs: knee bend = thigh angle + shin offset
    limb(hip, p.th[0], p.th[0] + p.sh[0], L.thigh, L.shin, "thL", "shL");
    limb(hip, p.th[1], p.th[1] + p.sh[1], L.thigh, L.shin, "thR", "shR");
    set("torso", hip, neck);
    limb(sh, p.ua[0], p.fa[0], L.upper, L.fore, "uaL", "faL");
    var hand = limb(sh, p.ua[1], p.fa[1], L.upper, L.fore, "uaR", "faR");
    if (this.item) {
      // items are drawn pointing up from the hand; a sword tilts with the forearm, the rest stay upright
      var rot = this.o.item === "sword" ? Math.max(-60, Math.min(60, (p.fa[1] - 150) * 0.6)) : 0;
      var dx = this.o.item === "shield" ? 8 : 0;
      this.item.setAttribute("transform", "translate(" + (hand[0] + dx).toFixed(1) + "," + hand[1].toFixed(1) + ") rotate(" + rot.toFixed(1) + ")");
    }
    this.headG.setAttribute("transform", "translate(" + head[0].toFixed(1) + "," + head[1].toFixed(1) + ") rotate(" + (lean * 0.6).toFixed(1) + ")");
    if (s.face !== this.curFace) { drawFace(this.faceG, s.face); this.curFace = s.face; }
    var bodyRot = (s.rot || 0) + (p.body || 0) * f;
    this.g.setAttribute("transform", "translate(" + (s.x + j.dx).toFixed(1) + "," + (s.y + j.dy - (p.lift || 0) * sc).toFixed(1) + ") rotate(" + bodyRot.toFixed(1) + ") scale(" + (f * sc).toFixed(3) + "," + sc.toFixed(3) + ")");
  };
  function drawFace(g, name) {
    var F = FACES[name || "happy"];
    if (!F) { g.innerHTML = ""; return; }
    var eyes = {
      dot: '<circle cx="-6" cy="-4" r="1.8" fill="#111" stroke="none"/><circle cx="6" cy="-4" r="1.8" fill="#111" stroke="none"/>',
      angry: '<line x1="-10" y1="-9" x2="-3" y2="-6"/><line x1="10" y1="-9" x2="3" y2="-6"/><circle cx="-6" cy="-3" r="1.8" fill="#111" stroke="none"/><circle cx="6" cy="-3" r="1.8" fill="#111" stroke="none"/>',
      big: '<circle cx="-6" cy="-4" r="4" fill="#fff"/><circle cx="6" cy="-4" r="4" fill="#fff"/><circle cx="-6" cy="-4" r="1.6" fill="#111" stroke="none"/><circle cx="6" cy="-4" r="1.6" fill="#111" stroke="none"/>',
      half: '<line x1="-9" y1="-4" x2="-3" y2="-4"/><line x1="3" y1="-4" x2="9" y2="-4"/>',
      x: '<path d="M-9 -7 L-3 -1 M-3 -7 L-9 -1 M3 -7 L9 -1 M9 -7 L3 -1"/>',
    };
    g.innerHTML = eyes[F.eyes] + '<path d="' + F.mouth + '"/>';
  }

  function army(parent, o) {
    var host = typeof parent === "string" ? document.querySelector(parent) : parent;
    var r = mul(o.seed || 1), figs = [], n = o.n || 12, cols = o.cols || 6;
    // row 0 = front. Rows further back sit higher (dy up), shift half a step, shrink a bit, and are
    // created FIRST so the front rows paint over them.
    var rows = Math.ceil(n / cols);
    for (var row = rows - 1; row >= 0; row--) {
      for (var c = 0; c < cols && row * cols + c < n; c++) {
        var f = new Fig(host, o);
        f.jit = { dx: c * (o.dx || 60) + (row % 2) * (o.dx || 60) / 2 + (r() - 0.5) * 8,
                  dy: -row * (o.dy || 18) + (r() - 0.5) * 4, ph: r(), sc: (0.95 + r() * 0.1) * Math.pow(0.94, row) };
        figs.push(f);
      }
    }
    // back rows first so front rows paint over them
    return {
      figs: figs,
      keys: function (ks) { figs.forEach(function (f) { f.keys(ks); }); return this; },
      // army.along("#route", t0, dur, {pose:"march"|"run", hideBefore:false}) - the whole block marches
      // along an SVG path (map arrows!). Pair with HFW.arrow on the same path for the arrow draw-on.
      along: function (pathSel, t0, dur, o) {
        o = o || {}; var el = typeof pathSel === "string" ? document.querySelector(pathSel) : pathSel;
        // trail distance = block width (+ a gap) so the FRONT rank, not the back, sits at the tip
        var maxdx = Math.max.apply(null, figs.map(function (f) { return f.jit.dx; })) + (o.gap == null ? 40 : o.gap);
        figs.forEach(function (f) { f.path = { el: el, t0: t0, dur: dur, pose: o.pose, hideBefore: o.hideBefore, back: maxdx }; });
        return this;
      },
      draw: function (t) { figs.forEach(function (f) { f.draw(t); }); },
    };
  }

  window.Stick = {
    make: function (parent, o) { var host = typeof parent === "string" ? document.querySelector(parent) : parent; return new Fig(host, o); },
    army: army,
    poses: P,
    drawAll: function (t) { for (var i = 0; i < all.length; i++) all[i].draw(t); },
  };
})();
