/* world.js - continuous-camera runtime for HyperFrames 2D videos (stickman, news, motion graphics).
 *
 * Idea: every scene lives on ONE big canvas (#world). The camera never cuts: it holds on a scene
 * (with a slow push), then zooms out / pans / zooms in to the next one. Everything is a pure
 * function of film time t, drawn from one hf-seek listener, so any frame renders the same.
 *
 * Load after GSAP:  <script src="lib/world.js"></script>  and  <script src="assets/timing.js"></script>
 *
 *   HFW.scene("hook")          -> world rect of <div class="scene" id="hook" data-x data-y data-w data-h>
 *   HFW.cue("hook", 3)         -> film time of word #3 of segment "hook" (or a word string: "walls")
 *   HFW.seg("hook")            -> {start, end} of that voice segment
 *   HFW.camera([ {t:0, at:"hook"}, {t:6, at:"hook"}, {t:7.2, at:"map", via:"out"}, ... ])
 *   HFW.captions("#cap")       -> word-by-word captions from timing.json
 *   HFW.onFrame(fn)            -> fn(t) every frame (counters, custom drawings)
 *   HFW.arrow("#path", t0, dur, "#head")   -> draw-on path (pathLength=1) with a head riding the tip (army arrows, routes)
 *   HFW.count("#num", t0, dur, 80000, {suffix:"+"})  -> count-up number
 *   HFW.highlight("#line", t0, 0.5)        -> highlighter sweep behind a text span (news / documents)
 *   HFW.start()                -> register the hf-seek listener (call once, at the end)
 *
 * Camera key fields:
 *   at     scene id, or {x,y,w,h} world rect, or "sceneId@sub" for a child element with data-x.. inside
 *   via    "out" (zoom out to show both, then in: default when scenes are far), "direct" (pan/zoom
 *          straight), "cut" (only if you really must)
 *   ease   "inOut" (default) | "out" | "in" | "linear"
 *   push   0.04 = slow push-in while holding on this key until the next one (default 0.03)
 *   rot    camera rotation in degrees at this key (default 0); small values (+-3) add energy
 *   pad    extra zoom-out around the rect (default 1.0 = rect fills the frame)
 */
(function () {
  // Frame size comes from the composition root (data-width / data-height), so the same code
  // makes 1920x1080 and vertical 1080x1920 shorts. Scene rects should match the frame aspect.
  var W = 1920, H = 1080;
  function readDims() {
    var r = document.querySelector("[data-composition-id]");
    if (r) { W = +r.getAttribute("data-width") || W; H = +r.getAttribute("data-height") || H; }
  }
  var T = window.__TIMING || { segments: [], duration: 0 };
  var frameFns = [];
  var worldEl = null, keys = null;

  function rectOf(el) {
    return { x: +el.dataset.x, y: +el.dataset.y, w: +el.dataset.w, h: +(el.dataset.h || (+el.dataset.w * 9) / 16) };
  }
  function scene(id) {
    if (typeof id === "object") return id;
    var parts = String(id).split("@");
    var el = document.getElementById(parts[0]);
    if (!el) throw new Error("HFW: no scene #" + parts[0]);
    var r = rectOf(el);
    if (parts[1]) {
      var sub = document.getElementById(parts[1]);
      if (!sub) throw new Error("HFW: no sub #" + parts[1]);
      var s = rectOf(sub);
      return { x: r.x + s.x, y: r.y + s.y, w: s.w, h: s.h };
    }
    return r;
  }
  function seg(id) {
    for (var i = 0; i < T.segments.length; i++) if (T.segments[i].id === id) return T.segments[i];
    throw new Error("HFW: no voice segment " + id);
  }
  function cue(id, word, which) {
    var s = seg(id);
    if (word == null) return s.start;
    var w;
    if (typeof word === "number") w = s.words[Math.max(0, Math.min(s.words.length - 1, word))];
    else {
      var low = String(word).toLowerCase();
      for (var i = 0; i < s.words.length && !w; i++) if (s.words[i].w.toLowerCase().replace(/[^a-z0-9']/g, "").indexOf(low) === 0) w = s.words[i];
      if (!w) throw new Error("HFW: word '" + word + "' not in segment " + id);
    }
    return which === "end" ? w.end : w.start;
  }

  // view = {cx, cy, s, r}: world point at screen centre, scale, rotation
  function viewOf(rect, pad) {
    var s = Math.min(W / rect.w, H / rect.h) / (pad || 1);
    return { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2, s: s };
  }
  var EASE = {
    inOut: function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
    out: function (u) { return 1 - Math.pow(1 - u, 3); },
    in: function (u) { return u * u * u; },
    linear: function (u) { return u; },
  };
  function lerp(a, b, u) { return a + (b - a) * u; }

  function camera(list) {
    readDims();
    keys = list.map(function (k) {
      var r = scene(k.at);
      var v = viewOf(r, k.pad);
      v.r = k.rot || 0;
      return { t: k.t, v: v, rect: r, via: k.via, ease: k.ease || "inOut", push: k.push == null ? 0.03 : k.push };
    });
    for (var i = 1; i < keys.length; i++) {
      var a = keys[i - 1], b = keys[i];
      if (!b.via) {
        // far apart (not overlapping) -> zoom out; else direct
        var far = Math.abs(a.v.cx - b.v.cx) > (a.rect.w + b.rect.w) / 2 || Math.abs(a.v.cy - b.v.cy) > (a.rect.h + b.rect.h) / 2;
        b.via = far ? "out" : "direct";
      }
      if (b.via === "out") {
        var x0 = Math.min(a.rect.x, b.rect.x), y0 = Math.min(a.rect.y, b.rect.y);
        var x1 = Math.max(a.rect.x + a.rect.w, b.rect.x + b.rect.w), y1 = Math.max(a.rect.y + a.rect.h, b.rect.y + b.rect.h);
        b.midS = viewOf({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, 1.12).s;
      }
    }
  }

  function camAt(t) {
    if (!keys || !keys.length) return { cx: W / 2, cy: H / 2, s: 1, r: 0 };
    if (t <= keys[0].t) return keys[0].v;
    for (var i = 0; i < keys.length - 1; i++) {
      var a = keys[i], b = keys[i + 1];
      if (t > b.t) continue;
      var u = (t - a.t) / Math.max(1e-6, b.t - a.t);
      var same = a.rect.x === b.rect.x && a.rect.y === b.rect.y && a.rect.w === b.rect.w;
      if (same) { // hold with a slow push-in
        return { cx: a.v.cx, cy: a.v.cy, s: a.v.s * (1 + a.push * EASE.inOut(u)), r: lerp(a.v.r, b.v.r, u) };
      }
      if (b.via === "cut") return u < 1 ? withPush(a) : b.v;
      var e = EASE[b.ease] ? EASE[b.ease](u) : EASE.inOut(u);
      var sa = Math.log(withPush(a).s), sb = Math.log(b.v.s), ls = lerp(sa, sb, e);
      var wc = e;
      if (b.via === "out") {
        var need = Math.max(0, (sa + sb) / 2 - Math.log(b.midS));
        ls -= need * Math.sin(Math.PI * e);
        wc = e * e * (3 - 2 * e); // move the centre mostly while zoomed out
      }
      return { cx: lerp(a.v.cx, b.v.cx, wc), cy: lerp(a.v.cy, b.v.cy, wc), s: Math.exp(ls), r: lerp(a.v.r, b.v.r, e) };
    }
    return keys[keys.length - 1].v;
  }
  function withPush(k) { return { cx: k.v.cx, cy: k.v.cy, s: k.v.s * (1 + k.push), r: k.v.r }; }

  function applyCam(t) {
    if (!worldEl) return;
    var c = camAt(t);
    worldEl.style.transform = "translate(" + (W / 2) + "px," + (H / 2) + "px) rotate(" + (c.r || 0) + "deg) scale(" + c.s +
      ") translate(" + (-c.cx) + "px," + (-c.cy) + "px)";
  }

  // ---- captions: one line at a time, current word highlighted ----
  function captions(sel, opt) {
    opt = opt || {};
    var el = document.querySelector(sel);
    var lines = [];
    T.segments.forEach(function (s) { (s.lines || []).forEach(function (l) { lines.push(l); }); });
    var last = -2;
    frameFns.push(function (t) {
      var k = -1;
      for (var i = 0; i < lines.length; i++) {
        var nextStart = i + 1 < lines.length ? lines[i + 1].start : 1e9;
        if (t >= lines[i].start - 0.08 && t < Math.min(nextStart - 0.04, lines[i].end + (opt.hold || 0.6))) { k = i; break; }
      }
      if (k < 0) { if (last !== -1) { el.innerHTML = ""; el.style.opacity = 0; last = -1; } return; }
      var l = lines[k];
      el.style.opacity = 1;
      el.innerHTML = l.words.map(function (w) {
        var on = t >= w.start - 0.02;
        return '<span class="w' + (on ? " on" : "") + (t >= w.start - 0.02 && t < w.end + 0.05 ? " now" : "") +
          '" style="margin:0 0.13em">' + w.w.replace(/</g, "&lt;") + "</span>";
      }).join("");
      last = k;
    });
  }

  // ---- generic motion helpers (all pure functions of t) ----
  function clamp01(u) { return Math.max(0, Math.min(1, u)); }
  function sel(x) { return typeof x === "string" ? document.querySelector(x) : x; }
  // Draw a path on from t0 over dur, with an optional head element (arrowhead / army / dot) riding the tip.
  // The path needs pathLength="1". head is rotated along the path direction.
  function arrow(pathSel, t0, dur, headSel) {
    var p = sel(pathSel), h = headSel ? sel(headSel) : null, len = null;
    frameFns.push(function (t) {
      var u = EASE.inOut(clamp01((t - t0) / dur));
      p.setAttribute("stroke-dasharray", "1 1.2");
      p.setAttribute("stroke-dashoffset", u <= 0 ? 1.1 : 1 - u);
      if (!h) return;
      if (len == null) len = p.getTotalLength();
      var a = p.getPointAtLength(len * u), b = p.getPointAtLength(Math.min(len, len * u + 2));
      if (u >= 1) b = { x: a.x + (a.x - p.getPointAtLength(len - 2).x), y: a.y + (a.y - p.getPointAtLength(len - 2).y) };
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      h.setAttribute("transform", "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
      h.setAttribute("opacity", u > 0 ? 1 : 0);
    });
  }
  // Count a number up (cubic out). fmt(n) optional; default en-US grouping. opts: {from, decimals, prefix, suffix}
  function count(elSel, t0, dur, target, opts) {
    opts = opts || {};
    var el = sel(elSel), from = opts.from || 0, dec = opts.decimals || 0;
    frameFns.push(function (t) {
      var u = clamp01((t - t0) / dur), v = from + (target - from) * (1 - Math.pow(1 - u, 3));
      el.textContent = (opts.prefix || "") + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (opts.suffix || "");
    });
  }
  // Highlighter sweep behind text: el gets a background band that grows left->right from t0 over dur.
  function highlight(elSel, t0, dur, color) {
    var el = sel(elSel);
    el.style.backgroundImage = "linear-gradient(" + (color || "rgba(255,210,63,0.75)") + "," + (color || "rgba(255,210,63,0.75)") + ")";
    el.style.backgroundRepeat = "no-repeat";
    el.style.backgroundPosition = "0 85%";
    el.style.boxDecorationBreak = "clone";
    el.style.webkitBoxDecorationBreak = "clone";
    frameFns.push(function (t) {
      var u = EASE.out(clamp01((t - t0) / (dur || 0.5)));
      el.style.backgroundSize = (u * 100).toFixed(1) + "% 62%";
    });
  }

  function onFrame(fn) { frameFns.push(fn); }
  function render(t) { applyCam(t); for (var i = 0; i < frameFns.length; i++) frameFns[i](t); }
  function start() {
    readDims();
    worldEl = document.getElementById("world");
    if (worldEl) worldEl.style.transformOrigin = "0 0";
    window.addEventListener("hf-seek", function (e) { render(e.detail.time); });
    render(0);
  }

  window.HFW = { scene: scene, seg: seg, cue: cue, camera: camera, camAt: camAt, captions: captions, onFrame: onFrame, start: start, render: render, timing: T,
                 arrow: arrow, count: count, highlight: highlight };
})();
