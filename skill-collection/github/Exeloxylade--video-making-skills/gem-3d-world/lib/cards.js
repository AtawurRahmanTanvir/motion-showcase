/* cards.js - GEM overlay kit for the lele-style 3D Shorts: HTML on top of the 3D world.
 * Measured on Davin Azhar's lele Short (1080x1920): title bubble x 60.., y 252-360, 56 px, 5 px dark border, one red word;
 * pill under it; card x 70-640 (570 wide), header 64 px (30 px caps), rows 54 px (label 28 px grey, value 32 px heavy);
 * stickers white with a red border, tilted; big sky text white with a dark edge.
 * Pure function of film time: GC.update(t) sets every element from t alone (HyperFrames seeks out of order).
 *
 *   const ui = GC.create(host);  ui.load(story);  ...  ui.update(t)
 *   story = { bubbles: [{text, on, off, small}], pill: {text, on, off}, cards: [{head, badge, color, on, off, x, y, w, rows: [...]}],
 *             stickers: [{text, x, y, rot, on, off}], big: [{text, y, on, off}] }      (times in seconds)
 *   rows: {kv: [label, value], red, line, bar, barColor} {total: [label, value]} {check: "ok"|"warn"|"no", text}
 *         {note: text} {bar: [label, value], f, color} {donut: pct, text, sub} {line: [[x, y]..], labels, low, lowAt, draw}
 *         {dots: [labels], at: [times]} {box: [title, value], color} {arrow: text} {big: text} {list: n, text}   (each with "on")
 */
(function (G) {
  "use strict";
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ramp = (t, a, b) => { if (b <= a) return t < a ? 0 : 1; const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const back = (x) => { x = clamp(x, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const COL = { orange: "#f26a2e", blue: "#1d4f91", green: "#22945a", red: "#d63a2f", dark: "#1f2730", grey: "#8b95a1" };
  const col = (c) => COL[c] || c || COL.orange;
  const ICON = {
    ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#22a05a"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M12 2.2L22.6 21H1.4z" fill="#e0412b" stroke="#e0412b" stroke-width="1.8" stroke-linejoin="round"/><rect x="10.7" y="8.2" width="2.6" height="7.2" rx="1.2" fill="#fff"/><circle cx="12" cy="18.2" r="1.5" fill="#fff"/></svg>',
    no: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#e0412b"/><path d="M7.6 7.6l8.8 8.8M16.4 7.6l-8.8 8.8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  };
  const CSS = `
.gc-bub{position:absolute;left:60px;top:252px;height:108px;padding:0 40px;border:5px solid #15181c;border-radius:36px;background:#fff;color:#1f2730;
  font:800 56px/98px Inter,"Segoe UI",sans-serif;letter-spacing:-0.02em;white-space:nowrap;box-shadow:8px 10px 0 rgba(20,24,28,.22);transform-origin:0 50%;display:none}
.gc-bub b{color:#e0402a;font-weight:800}
.gc-bub.small{height:auto;padding:18px 34px;font:800 40px/1.18 Inter,"Segoe UI",sans-serif;white-space:normal;width:640px}
.gc-pill{position:absolute;left:64px;top:384px;height:44px;padding:0 20px;border-radius:22px;background:#fff;color:#1f2730;border:3px solid #15181c;
  font:800 21px/38px Inter,"Segoe UI",sans-serif;letter-spacing:.05em;white-space:nowrap;display:none}
.gc-card{position:absolute;border-radius:28px;overflow:hidden;background:#fff;box-shadow:0 16px 34px rgba(20,30,25,.28);transform-origin:0 0;display:none}
.gc-head{height:64px;padding:0 26px;color:#fff;font:850 29px/64px Inter,"Segoe UI",sans-serif;letter-spacing:.01em;text-transform:uppercase;
  display:flex;justify-content:space-between;align-items:center;white-space:nowrap}
.gc-head span{font:800 15px/1 Inter,"Segoe UI",sans-serif;letter-spacing:.08em;background:rgba(255,255,255,.28);border-radius:14px;padding:6px 12px}
.gc-body{padding:8px 0 14px}
.gc-row{overflow:hidden;padding:0 26px;box-sizing:border-box;height:0;opacity:0}
.gc-kv{display:flex;justify-content:space-between;align-items:center}
.gc-kv .k{font:600 27px/54px Inter,"Segoe UI",sans-serif;color:#6b7280;white-space:nowrap}
.gc-kv b{font:850 32px/54px Inter,"Segoe UI",sans-serif;color:#1f2730;white-space:nowrap}
.gc-kv b.red,.gc-total b{color:#e0402a}
.gc-kv.line{border-top:2px solid #e3e6ea}
.gc-kv .kb{display:flex;flex-direction:column;justify-content:center;height:54px}
.gc-kv .kb .k{line-height:34px}
.gc-kv .kb i{display:block;height:7px;border-radius:4px;background:#eef0f2;width:220px;overflow:hidden}
.gc-kv .kb i u{display:block;height:100%;width:0}
.gc-total{display:flex;justify-content:space-between;align-items:center;border-top:2px solid #e3e6ea}
.gc-total .k{font:850 25px/66px Inter,"Segoe UI",sans-serif;color:#1f2730;letter-spacing:.03em;text-transform:uppercase}
.gc-total b{font:900 40px/66px Inter,"Segoe UI",sans-serif;white-space:nowrap}
.gc-chk{display:flex;align-items:flex-start;gap:14px;padding-top:8px}
.gc-chk svg{width:34px;height:34px;flex:none;margin-top:1px}
.gc-chk span{font:800 27px/34px Inter,"Segoe UI",sans-serif;color:#2d3a45}
.gc-chk.warn span,.gc-chk.no span{color:#d8432a}
.gc-note{font:600 20px/34px Inter,"Segoe UI",sans-serif;color:#8a9099;white-space:nowrap}
.gc-bar{display:flex;align-items:center;gap:14px}
.gc-bar .k{font:600 25px/54px Inter,"Segoe UI",sans-serif;color:#6b7280;width:178px;flex:none;white-space:nowrap}
.gc-bar i{flex:1;height:24px;background:#eef0f2;border-radius:12px;overflow:hidden;display:block}
.gc-bar u{display:block;height:100%;width:0;border-radius:12px}
.gc-bar b{font:850 28px/54px Inter,"Segoe UI",sans-serif;width:132px;text-align:right;flex:none;white-space:nowrap}
.gc-donut{display:flex;align-items:center;gap:18px}
.gc-donut svg{width:76px;height:76px;flex:none}
.gc-donut .t{font:850 24px/30px Inter,"Segoe UI",sans-serif;color:#1f2730;text-transform:uppercase}
.gc-donut .s{font:600 19px/26px Inter,"Segoe UI",sans-serif;color:#8a9099}
.gc-line svg{display:block;width:100%;height:178px}
.gc-dots svg{display:block;width:100%;height:88px}
.gc-box{display:flex;flex-direction:column;justify-content:center;align-items:center;border-radius:16px;margin:4px 0;color:#fff}
.gc-box .k{font:850 20px/26px Inter,"Segoe UI",sans-serif;letter-spacing:.06em;text-transform:uppercase}
.gc-box b{font:900 30px/36px Inter,"Segoe UI",sans-serif}
.gc-arrow{text-align:center;font:800 22px/44px Inter,"Segoe UI",sans-serif;color:#e0402a}
.gc-big{display:flex;align-items:center;justify-content:center}
.gc-big b{display:block;border:4px solid #e0402a;border-radius:16px;padding:6px 18px;font:900 34px/1.2 Inter,"Segoe UI",sans-serif;color:#e0402a;text-transform:uppercase;white-space:nowrap}
.gc-list{display:flex;align-items:center;gap:14px}
.gc-list em{font:900 22px/38px Inter,"Segoe UI",sans-serif;font-style:normal;color:#fff;background:#1d4f91;border-radius:19px;width:38px;text-align:center;flex:none}
.gc-list span{font:800 28px/50px Inter,"Segoe UI",sans-serif;color:#1f2730}
.gc-sticker{position:absolute;left:0;top:0;padding:14px 30px;border:6px solid #e0402a;border-radius:18px;background:#fff;color:#e0402a;
  font:900 52px/1.06 Inter,"Segoe UI",sans-serif;text-align:center;text-transform:uppercase;letter-spacing:-.01em;box-shadow:0 10px 0 rgba(150,30,20,.25);
  white-space:nowrap;display:none}
.gc-bigtext{position:absolute;left:0;width:1080px;text-align:center;font:900 82px/1.04 Inter,"Segoe UI",sans-serif;color:#fff;-webkit-text-stroke:11px #15181c;
  paint-order:stroke fill;letter-spacing:-.01em;display:none;transform-origin:50% 50%;text-transform:uppercase}
.gc-bigtext b{color:#ff5a36}`;
  const H = { kv: 54, total: 66, check: 50, check2: 84, note: 34, bar: 54, donut: 100, line: 190, dots: 92, box: 82, arrow: 44, big: 82, list: 52 };

  function create(host) {
    if (!document.getElementById("gc-css")) { const st = document.createElement("style"); st.id = "gc-css"; st.textContent = CSS; document.head.appendChild(st); }
    const items = [];
    const el = (cls, html, parent) => { const d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; (parent || host).appendChild(d); return d; };
    const vis = (t, on, off, a) => ramp(t, on, on + (a || 0.22)) * (off == null ? 1 : 1 - ramp(t, off - 0.22, off));

    function bubble(c) {
      const d = el("gc-bub" + (c.small ? " small" : ""), c.text);
      items.push({ update(t) { const on = t >= c.on && (c.off == null || t < c.off); d.style.display = on ? "block" : "none"; if (!on) return;
        d.style.transform = "scale(" + (0.86 + 0.14 * back((t - c.on) / 0.3)).toFixed(3) + ")"; } });
    }
    function pill(c) {
      const d = el("gc-pill", c.text);
      items.push({ update(t) { const v = vis(t, c.on, c.off); d.style.display = v > 0.001 ? "block" : "none"; d.style.opacity = v.toFixed(3); } });
    }
    function card(c) {
      c = Object.assign({ x: 70, y: 560, w: 570, color: "orange" }, c);
      const d = el("gc-card"); d.style.left = c.x + "px"; d.style.top = c.y + "px"; d.style.width = c.w + "px";
      const hd = el("gc-head", c.head + (c.badge ? "<span>" + c.badge + "</span>" : ""), d); hd.style.background = col(c.color);
      const body = el("gc-body", null, d), rows = [];
      const add = (cls, html, on, h, upd) => { const r = el("gc-row " + cls, html, body); rows.push({ r, on, h, upd }); return r; };
      for (const R of c.rows || []) {
        if (R.kv) {
          const bar = R.bar != null ? '<i><u style="background:' + col(R.barColor || "green") + '"></u></i>' : "";
          const r = add("gc-kv" + (R.line ? " line" : ""), (bar ? '<span class="kb"><span class="k">' + R.kv[0] + "</span>" + bar + "</span>" : '<span class="k">' + R.kv[0] + "</span>") +
            "<b" + (R.red ? ' class="red"' : "") + ">" + R.kv[1] + "</b>", R.on, H.kv);
          if (bar) { const u = r.querySelector("u"); rows[rows.length - 1].upd = (t) => { u.style.width = (100 * R.bar * ramp(t, R.on + 0.1, R.on + 0.7)).toFixed(1) + "%"; }; }
        } else if (R.total) add("gc-total", '<span class="k">' + R.total[0] + "</span><b>" + R.total[1] + "</b>", R.on, H.total);
        else if (R.check) add("gc-chk " + R.check, ICON[R.check] + "<span>" + R.text + "</span>", R.on, /<br>/.test(R.text) ? H.check2 : H.check);
        else if (R.note) add("gc-note", R.note, R.on, H.note);
        else if (R.bar) {
          const r = add("gc-bar", '<span class="k">' + R.bar[0] + '</span><i><u style="background:' + col(R.color) + '"></u></i><b style="color:' + col(R.color) + '">' + R.bar[1] + "</b>", R.on, H.bar);
          const u = r.querySelector("u"); rows[rows.length - 1].upd = (t) => { u.style.width = (100 * Math.abs(R.f) * ramp(t, R.on + 0.1, R.on + 0.75)).toFixed(1) + "%"; };
        } else if (R.donut != null) {
          const C = 2 * Math.PI * 30;
          const r = add("gc-donut", '<svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="30" fill="none" stroke="#eef0f2" stroke-width="11"/><circle cx="38" cy="38" r="30" fill="none" stroke="' +
            col(R.color || "orange") + '" stroke-width="11" stroke-linecap="round" transform="rotate(-90 38 38)" stroke-dasharray="0 999"/></svg><div><div class="t">' + R.text + '</div><div class="s">' + (R.sub || "") + "</div></div>", R.on, H.donut);
          const arc = r.querySelectorAll("circle")[1];
          rows[rows.length - 1].upd = (t) => { arc.setAttribute("stroke-dasharray", (C * R.donut / 100 * ramp(t, R.on + 0.15, R.on + 0.95)).toFixed(1) + " 999"); };
        } else if (R.line) {
          const W = 518, Hh = 178, px = (p) => [24 + p[0] * (W - 48), 18 + (1 - p[1]) * (Hh - 62)];
          const pts = R.line.map(px), L = pts.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
          const lo = pts.reduce((a, p) => (p[1] > a[1] ? p : a), pts[0]);
          const labs = (R.labels || []).map((s, i, a) => '<text x="' + (46 + (W - 92) * i / Math.max(1, a.length - 1)) + '" y="' + (Hh - 14) + '" text-anchor="middle" font-size="19" font-weight="700" fill="#8a9099" font-family="Inter,Segoe UI">' + s + "</text>").join("");
          const r = add("gc-line", '<svg viewBox="0 0 ' + W + " " + Hh + '"><line x1="24" y1="' + (Hh - 44) + '" x2="' + (W - 24) + '" y2="' + (Hh - 44) + '" stroke="#e3e6ea" stroke-width="2"/>' +
            '<polyline points="' + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ") + '" fill="none" stroke="' + col(R.color || "blue") + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + L.toFixed(1) + '" stroke-dashoffset="' + L.toFixed(1) + '"/>' +
            '<g class="lo" opacity="0"><circle cx="' + lo[0] + '" cy="' + lo[1] + '" r="10" fill="#e0402a" stroke="#fff" stroke-width="3"/><text x="' + lo[0] + '" y="' + (lo[1] - 18) + '" text-anchor="middle" font-size="21" font-weight="900" fill="#e0402a" font-family="Inter,Segoe UI">' + (R.low || "") + "</text></g>" + labs + "</svg>", R.on, H.line);
          const pl = r.querySelector("polyline"), lg = r.querySelector(".lo");
          rows[rows.length - 1].upd = (t) => { pl.setAttribute("stroke-dashoffset", (L * (1 - ramp(t, R.on + 0.2, R.on + (R.draw || 1.6)))).toFixed(1)); lg.setAttribute("opacity", ramp(t, R.lowAt || R.on + 1.6, (R.lowAt || R.on + 1.6) + 0.25).toFixed(3)); };
        } else if (R.dots) {
          const W = 518, n = R.dots.length, xs = R.dots.map((_, i) => 40 + (W - 80) * i / Math.max(1, n - 1));
          const r = add("gc-dots", '<svg viewBox="0 0 ' + W + ' 88"><line x1="40" y1="30" x2="' + (W - 40) + '" y2="30" stroke="#e3e6ea" stroke-width="5" stroke-linecap="round"/>' +
            '<line class="pr" x1="40" y1="30" x2="40" y2="30" stroke="#f26a2e" stroke-width="5" stroke-linecap="round"/>' +
            xs.map((x, i) => '<circle cx="' + x + '" cy="30" r="13" fill="#fff" stroke="#e3e6ea" stroke-width="4"/><text x="' + x + '" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#6b7280" font-family="Inter,Segoe UI">' + R.dots[i] + "</text>").join("") + "</svg>", R.on, H.dots);
          const cs = r.querySelectorAll("circle"), pr = r.querySelector(".pr"), at = R.at || R.dots.map((_, i) => R.on + 0.3 * (i + 1));
          rows[rows.length - 1].upd = (t) => { let k = 0;
            cs.forEach((c2, i) => { const p = ramp(t, at[i], at[i] + 0.18); c2.setAttribute("fill", p > 0.5 ? "#f26a2e" : "#fff"); c2.setAttribute("stroke", p > 0.5 ? "#f26a2e" : "#e3e6ea"); c2.setAttribute("r", (13 + 4 * Math.sin(Math.PI * p)).toFixed(1)); if (t >= at[i]) k = i; });
            pr.setAttribute("x2", (xs[0] + (xs[k] - xs[0]) * ramp(t, at[0], at[k] + 0.2)).toFixed(1)); };
        } else if (R.box) { const r = add("gc-box", '<span class="k">' + R.box[0] + "</span><b>" + R.box[1] + "</b>", R.on, H.box); r.style.background = col(R.color); }
        else if (R.arrow) add("gc-arrow", "&#8595; " + R.arrow, R.on, H.arrow);
        else if (R.big) add("gc-big", "<b>" + R.big + "</b>", R.on, H.big);
        else if (R.list) add("gc-list", "<em>" + R.list + "</em><span>" + R.text + "</span>", R.on, H.list);
      }
      items.push({ update(t) {
        const v = vis(t, c.on, c.off, 0.25); d.style.display = v > 0.001 ? "block" : "none"; if (v <= 0.001) return;
        const k = back((t - c.on) / 0.36); d.style.opacity = v.toFixed(3);
        d.style.transform = "translateY(" + ((1 - k) * 28).toFixed(1) + "px) scale(" + (0.93 + 0.07 * k).toFixed(3) + ")";
        for (const R of rows) {
          const p = ramp(t, R.on, R.on + 0.26); R.r.style.height = (R.h * p).toFixed(1) + "px"; R.r.style.opacity = p.toFixed(3);
          R.r.style.transform = "translateX(" + ((1 - back((t - R.on) / 0.36)) * -22).toFixed(1) + "px)";
          if (R.upd) R.upd(t);
        }
      } });
    }
    function sticker(c) {
      const d = el("gc-sticker", c.text);
      items.push({ update(t) { const v = vis(t, c.on, c.off, 0.12); d.style.display = v > 0.001 ? "block" : "none"; if (v <= 0.001) return;
        d.style.opacity = v.toFixed(3); const s = 0.35 + 0.65 * back((t - c.on) / 0.38);
        d.style.transform = "translate(" + (c.x || 540) + "px," + (c.y || 1000) + "px) translate(-50%,-50%) rotate(" + (c.rot == null ? -7 : c.rot) + "deg) scale(" + s.toFixed(3) + ")"; } });
    }
    function big(c) {
      const d = el("gc-bigtext", c.text); d.style.top = (c.y || 560) + "px";
      items.push({ update(t) { const v = vis(t, c.on, c.off, 0.15); d.style.display = v > 0.001 ? "block" : "none"; if (v <= 0.001) return;
        d.style.opacity = v.toFixed(3); d.style.transform = "scale(" + (0.6 + 0.4 * back((t - c.on) / 0.4)).toFixed(3) + ")"; } });
    }
    function load(S) {
      (S.bubbles || []).forEach(bubble); if (S.pill) pill(S.pill); (S.cards || []).forEach(card); (S.big || []).forEach(big); (S.stickers || []).forEach(sticker);
    }
    return { bubble, pill, card, sticker, big, load, update(t) { for (const it of items) it.update(t); } };
  }
  G.GC = { create, COL, ICON };
})(window);
