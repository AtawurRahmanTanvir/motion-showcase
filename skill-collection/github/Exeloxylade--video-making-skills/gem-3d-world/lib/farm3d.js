/* farm3d.js - GEM parts for a farm / fish-pond world (the lele-style 3D Shorts). Load after world3d.js.
 * Palette measured on Davin Azhar's lele Short (workspace\reva\davin-lele, 1080x1920): sky #a8c8af, dirt #c7b287,
 * grass #94bb6c, tarp #215d98..#2a63a6, water #38736b (from above) / #30708e (cut), mud #51624f, soil #a58861,
 * rail #ea8638, roof #cd6441, walls #e1c1b4, fence #c6ae80, palm #487638, trees #659d59. Soft light + shadows, no outline.
 * Every moving thing is set from film time t by the film (pure function of t), never by a clock.
 *
 *  F3.pond(cfg)        round tarp pond. cut: true adds the cutaway: setCut(k) drops the near wall and shows the water face
 *  F3.fish(cfg)        low-poly nila (tilapia), head +x; F3.swim(f, t, path) moves it on an ellipse with a tail beat
 *  F3.house F3.palm F3.mountains F3.fence F3.rail F3.road F3.lamp F3.sign F3.sacks
 *  F3.pickup F3.car    vehicles face +z like W3.truck; F3.follow(group, curve, u) places one on a curve
 *  F3.farmer F3.seated F3.table F3.dish F3.stall F3.restaurant F3.fishing F3.ruko
 *  F3.puffs(scene, n)  instanced particles (bubbles, splashes, smoke): set([[x,y,z,s], ...]) every frame
 *  F3.bake(group)      merges a group's plain parts into one mesh (fewer draw calls, faster gem check)
 *  F3.WINDOW / F3.setNight(k)   window glass that lights up at night
 */
(function (G) {
  "use strict";
  const THREE = G.THREE, W3 = G.W3;
  const V = W3.V, mat = W3.mat, bmat = W3.bmat, box = W3.box, baseBox = W3.baseBox, part = W3.part, rng = W3.rng, clamp = W3.clamp;
  const PAL = { sky: 0xa8c8af, dirt: 0xc7b287, grass: 0x94bb6c, tarp: 0x2a63a6, water: 0x38736b, cut: 0x2f7d97, mud: 0x51624f,
    soil: 0xa58861, rail: 0xea8638, post: 0xe2b04a, roof: 0xcd6441, wall: 0xe1c1b4, fence: 0xc6ae80, palm: 0x487638,
    palm2: 0x5b8c3f, tree: 0x659d59, trunk: 0x8a6a4a, road: 0x55595e };
  const DS = { side: THREE.DoubleSide };
  const flat = (g) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
  const FONT = "'Segoe UI', Arial, sans-serif";       // system font: canvas text is drawn before web fonts load
  const live = (m) => { m.userData.live = true; return m; };   // materials that change at night: bake() leaves them alone

  /* ---------- night glow ---------- */
  const WINDOW = live(new THREE.MeshLambertMaterial({ color: 0x6f9cc4, emissive: 0xffd27a, emissiveIntensity: 0 }));
  const GLOW = live(new THREE.MeshLambertMaterial({ color: 0xfff1c9, emissive: 0xffd98a, emissiveIntensity: 0 }));
  function setNight(k) { WINDOW.emissiveIntensity = 0.95 * k; WINDOW.color.copy(W3.lerpColor(0x6f9cc4, 0x2a3440, k)); GLOW.emissiveIntensity = 1.0 * k; }

  /* ---------- bake: one mesh per object instead of dozens ---------- */
  const BAKED = new THREE.MeshLambertMaterial({ vertexColors: true }), BAKED_DS = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  function bake(group) {
    group.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), B = {}, kill = [], M4 = new THREE.Matrix4();
    group.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || m.userData.keep) return;
      const M = m.material;
      if (!M.isMeshLambertMaterial || M.map || M.transparent || M.vertexColors || M.userData.live) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(M4.multiplyMatrices(inv, m.matrixWorld));
      if (!g.attributes.normal) g.computeVertexNormals();
      const key = M.side === THREE.DoubleSide ? "d" : "f", b = B[key] || (B[key] = { p: [], n: [], c: [] });
      const col = M.color.clone(); if (M.emissive) col.add(M.emissive.clone().multiplyScalar(0.9));
      const P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i < P.length; i++) { b.p.push(P[i]); b.n.push(N[i]); }
      for (let i = 0; i < P.length / 3; i++) b.c.push(col.r, col.g, col.b);
      kill.push(m);
    });
    kill.forEach((m) => m.parent.remove(m));
    for (const k in B) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(B[k].p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B[k].n, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(B[k].c, 3)); g.computeBoundingSphere(); g.computeBoundingBox();
      const mm = new THREE.Mesh(g, k === "d" ? BAKED_DS : BAKED); mm.name = group.name; group.add(mm);
    }
    return group;
  }

  /* ---------- canvas text: signs, sacks ---------- */
  function textTex(lines, o) {
    o = Object.assign({ w: 1024, h: 384, bg: "#ffffff", fg: "#1f2730", colors: [], sizes: [], border: null, borderW: 24, gap: 0.4 }, o);
    const cv = document.createElement("canvas"); cv.width = o.w; cv.height = o.h; const x = cv.getContext("2d");
    x.fillStyle = o.bg; x.fillRect(0, 0, o.w, o.h);
    if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.borderW; x.strokeRect(o.borderW / 2, o.borderW / 2, o.w - o.borderW, o.h - o.borderW); }
    x.textAlign = "center"; x.textBaseline = "middle";
    const n = lines.length;
    lines.forEach((L, i) => {
      const s = o.sizes[i] || Math.round(o.h * (n > 1 ? 0.3 : 0.52));
      x.font = "900 " + s + "px " + FONT; x.fillStyle = o.colors[i] || o.fg;
      const y = o.h * (0.5 + (i - (n - 1) / 2) * o.gap), sc = Math.min(1, (o.w * 0.88) / Math.max(1, x.measureText(L).width));
      x.save(); x.translate(o.w / 2, y); x.scale(sc, 1); x.fillText(L, 0, 0); x.restore();
    });
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t;
  }
  // a board with text on its front (+z) face, on two posts
  function sign(lines, c) {
    c = Object.assign({ w: 4, h: 1.5, d: 0.14, bg: "#ffffff", fg: "#c8323e", border: "#c8323e", colors: [], sizes: [], gap: 0.4, post: 0x7d8288, posts: true, y: 2.0, name: "sign" }, c);
    const g = new THREE.Group(); g.name = c.name;
    const tex = textTex(lines, { w: 1024, h: Math.round(1024 * c.h / c.w), bg: c.bg, fg: c.fg, border: c.border, colors: c.colors, sizes: c.sizes, gap: c.gap });
    const side = bmat(new THREE.Color(c.bg).getHex());
    const front = live(new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.42 }));
    const m = part(g, box(c.w, c.h, c.d), [side, side, side, side, front, side], 0, c.y + c.h / 2, 0); m.name = c.name;
    if (c.posts) for (const x of [-c.w * 0.36, c.w * 0.36]) part(g, baseBox(0.12, c.y + 0.1, 0.12), mat(c.post), x, 0, -0.1);
    return g;
  }

  /* ---------- the pond ---------- */
  let TARP = null;
  function tarpMat() {
    if (TARP) return TARP;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 64; const x = cv.getContext("2d");
    x.fillStyle = "#2a63a6"; x.fillRect(0, 0, 512, 64);
    x.fillStyle = "#4683c6"; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 14, 6, 4, 58);     // frame poles under the tarp
    x.fillStyle = "#1c4a85"; x.fillRect(0, 0, 512, 7);
    x.fillStyle = "rgba(12,32,64,0.16)"; x.fillRect(0, 34, 512, 3);
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
    return (TARP = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
  }
  const waterMat = (c) => live(new THREE.MeshLambertMaterial({ color: c || PAL.water, transparent: true, opacity: 0.84, depthWrite: false }));
  // fish draw AFTER the water (transparent list, higher renderOrder), so they read through it like the reference
  const fishMat = (c) => live(new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 1 }));
  function pond(c) {
    c = Object.assign({ r: 2.2, h: 1.15, wy: 0.92, water: null, aerator: true, cut: false, name: "pond" }, c);
    const g = new THREE.Group(); g.name = c.name;
    const water = c.water || waterMat();
    const P = { group: g, r: c.r, h: c.h, wy: c.wy, water };
    part(g, new THREE.CircleGeometry(c.r - 0.02, 24), mat(0x26473f), 0, 0.015, 0).rotation.x = -Math.PI / 2;      // floor
    if (!c.cut) {
      const wg = new THREE.CylinderGeometry(c.r, c.r, c.h, 32, 1, true); wg.translate(0, c.h / 2, 0); g.add(new THREE.Mesh(wg, tarpMat()));
      const rim = part(g, new THREE.TorusGeometry(c.r, 0.055, 5, 32), bmat(0x1c4a85), 0, c.h, 0); rim.rotation.x = Math.PI / 2;
      const d = part(g, new THREE.CircleGeometry(c.r - 0.02, 28), water, 0, c.wy, 0); d.rotation.x = -Math.PI / 2; d.renderOrder = 1;
    } else {
      const half = (ts, rx, a0, phi0) => {
        const wg = new THREE.CylinderGeometry(c.r, c.r, c.h, 28, 1, true, ts, Math.PI); wg.translate(0, c.h / 2, 0);
        const wall = new THREE.Mesh(wg, tarpMat()); wall.name = c.name; g.add(wall);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(c.r, 0.055, 5, 16, Math.PI), bmat(0x1c4a85)); rim.rotation.x = rx; rim.position.y = c.h; g.add(rim);
        const disk = new THREE.Mesh(new THREE.CircleGeometry(c.r - 0.02, 20, a0, Math.PI), water); disk.rotation.x = -Math.PI / 2; disk.position.y = c.wy; disk.renderOrder = 1; g.add(disk);
        const mg = new THREE.SphereGeometry(c.r * 0.9, 18, 5, phi0, Math.PI, 0, Math.PI / 2); mg.scale(1, 0.15, 1);
        const mud = new THREE.Mesh(flat(mg), mat(PAL.mud)); mud.position.y = 0.02; g.add(mud);
        return { wall, rim, disk, mud };
      };
      P.front = half(-Math.PI / 2, Math.PI / 2, Math.PI, 0);          // +z half (towards the camera in the cut view)
      P.back = half(Math.PI / 2, -Math.PI / 2, 0, Math.PI);
      // unlit, so the cut water keeps the measured #30708e whatever the sun does
      const cutM = live(new THREE.MeshBasicMaterial({ color: 0x30708e, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      const cut = new THREE.Mesh(new THREE.PlaneGeometry(2 * c.r - 0.06, c.wy - 0.02), cutM); cut.position.set(0, c.wy / 2, 0); cut.renderOrder = 2; g.add(cut);
      const R = c.r * 0.9, Hm = R * 0.15, ms = new THREE.Shape(); ms.moveTo(-R, 0);
      for (let i = 1; i <= 16; i++) { const x = -R + 2 * R * i / 16; ms.lineTo(x, Hm * Math.sqrt(Math.max(0, 1 - (x / R) * (x / R)))); }
      const mface = new THREE.Mesh(new THREE.ShapeGeometry(ms), mat(0x46574a)); mface.position.set(0, 0.02, 0.002); g.add(mface);
      P.cutMat = cutM;
      P.setCut = (k) => {
        k = clamp(k, 0, 1); const on = k > 0.001;
        P.front.wall.scale.y = Math.max(0.002, 1 - k); P.front.rim.position.y = c.h * (1 - k) + 0.002; P.front.rim.visible = k < 0.99;
        P.front.disk.visible = !on; P.front.mud.visible = !on; cut.visible = on; mface.visible = on; cutM.opacity = 0.62 * k;
      };
      P.setCut(0);
    }
    if (c.aerator) {                                       // back-right, so its pipe and bubbles show in the cut view
      const ax = c.r + 0.6, az = -0.7, xa = ax - 0.15, xb = c.r - 0.95, gA = new THREE.Group(); gA.name = "aerator"; g.add(gA);
      P.aer = part(gA, baseBox(0.55, 0.45, 0.42), bmat(0x8c939b), ax, 0, az);
      part(gA, box(0.07, 1.0, 0.07), mat(0xf2f2ee), xa, 0.95, az);
      part(gA, box(xa - xb + 0.07, 0.07, 0.07), mat(0xf2f2ee), (xa + xb) / 2, 1.42, az);
      part(gA, box(0.07, 1.22, 0.07), mat(0xf2f2ee), xb, 0.81, az);
      P.stone = V(xb, 0.12, az);
    }
    return P;
  }

  /* ---------- fish (nila) ---------- */
  let FG = null;
  function fishGeo() {
    if (FG) return FG;
    const b = new THREE.IcosahedronGeometry(1, 2); b.scale(0.5, 0.27, 0.11);            // smooth lens body (faceted read as rocks)
    const tri = (p) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
    return (FG = { body: b, eye: new THREE.IcosahedronGeometry(0.045, 0),
      tail: tri([0, 0, 0, -0.36, 0.25, 0, -0.27, 0, 0, 0, 0, 0, -0.27, 0, 0, -0.36, -0.25, 0]),          // forked tail
      fin: tri([-0.32, 0.2, 0, 0.2, 0.24, 0, -0.14, 0.38, 0]) });
  }
  const EYE = new THREE.MeshBasicMaterial({ color: 0x15181c });
  function fish(c) {
    c = Object.assign({ body: null, fins: null, size: 0.5, name: "fish" }, c);
    const g = new THREE.Group(); g.name = c.name; const F = fishGeo();
    const bm = c.body || fishMat(0x6d7b77), fm = c.fins || fishMat(0x515d5a);
    const b = new THREE.Mesh(F.body, bm); b.renderOrder = 3; g.add(b);
    const tail = new THREE.Group(); tail.position.x = -0.46; g.add(tail);
    const tm = new THREE.Mesh(F.tail, fm); tm.renderOrder = 3; tail.add(tm);
    const fn = new THREE.Mesh(F.fin, fm); fn.renderOrder = 3; g.add(fn);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(F.eye, EYE); e.position.set(0.34, 0.06, 0.085 * s); e.renderOrder = 3; g.add(e); }
    fm.side = THREE.DoubleSide;
    g.scale.setScalar(c.size); g.userData = { tail, size: c.size, body: b };
    return g;
  }
  // path {cx, cz, rx, rz, y, w (rad/s), ph, bob, beat}: an ellipse; the fish faces where it swims
  function swim(f, t, p) {
    const a = p.ph + p.w * t, x = p.cx + Math.cos(a) * p.rx, z = p.cz + Math.sin(a) * p.rz;
    const dx = -Math.sin(a) * p.rx * p.w, dz = Math.cos(a) * p.rz * p.w;
    f.position.set(x, p.y + Math.sin(t * 1.7 + p.ph * 2) * (p.bob == null ? 0.04 : p.bob), z);
    f.rotation.set(0, Math.atan2(-dz, dx), 0);
    f.userData.tail.rotation.y = Math.sin(t * (p.beat || 9) + p.ph * 3) * 0.5;
  }

  /* ---------- scenery ---------- */
  function house(c) {
    c = Object.assign({ w: 6.4, d: 5, h: 2.8, wall: PAL.wall, roof: PAL.roof, ridge: 0xa84a2e, trim: 0xf4f1ea, door: 0x8a5a3c, porch: true, name: "house" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, baseBox(c.w + 0.4, 0.32, c.d + 0.4), bmat(0xcfc8bc), 0, 0, 0);
    part(g, baseBox(c.w, c.h, c.d), bmat(c.wall), 0, 0.32, 0);
    part(g, baseBox(c.w + 0.06, 0.28, c.d + 0.06), bmat(c.trim), 0, 0.32, 0);
    const half = c.d / 2 + 0.55, rise = 1.45, len = c.w + 0.8, eave = 0.32 + c.h, sl = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    for (const sg of [-1, 1]) { const m = part(g, box(len, 0.16, sl), bmat(c.roof), 0, eave + rise / 2 - 0.05, sg * half / 2); m.rotation.x = sg * ang; }
    part(g, box(len + 0.05, 0.2, 0.36), bmat(c.ridge), 0, eave + rise, 0);
    const tri = new THREE.Shape(); tri.moveTo(-c.d / 2, 0); tri.lineTo(c.d / 2, 0); tri.lineTo(0, rise - 0.12); tri.lineTo(-c.d / 2, 0);
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat(c.wall, DS)); m.rotation.y = Math.PI / 2; m.position.set(sx * c.w / 2, eave - 0.02, 0); g.add(m); }
    const fz = c.d / 2 + 0.03;
    part(g, box(1.05, 1.95, 0.06), bmat(c.door), c.w * 0.1, 0.32 + 0.97, fz);
    for (const x of [-c.w * 0.27, c.w * 0.34]) { part(g, box(1.3, 1.05, 0.05), bmat(c.trim), x, 0.32 + 1.6, fz); part(g, box(1.1, 0.85, 0.06), WINDOW, x, 0.32 + 1.6, fz + 0.012); }
    if (c.porch) { for (let i = 0; i < 9; i++) part(g, baseBox(0.06, 0.7, 0.06), bmat(c.trim), -c.w / 2 + 0.3 + i * 0.3, 0.32, c.d / 2 + 0.9);
      part(g, box(2.7, 0.07, 0.07), bmat(c.trim), -c.w / 2 + 1.5, 1.0, c.d / 2 + 0.9); }
    return bake(g);
  }
  let LEAF = null;
  function leafGeo() {
    if (LEAF) return LEAF;
    const L = 3.0, n = 6, pos = [];
    const P = (s, sd) => { const w = 0.5 * Math.sin(Math.PI * Math.min(1, s * 1.12)) * (1 - 0.3 * s); return [s * L, 0.55 * s - 1.5 * s * s + (sd ? 0 : 0.07), sd * w]; };
    for (let i = 0; i < n; i++) { const s0 = i / n, s1 = (i + 1) / n, a0 = P(s0, 0), a1 = P(s1, 0);
      for (const sd of [-1, 1]) { const b0 = P(s0, sd), b1 = P(s1, sd); pos.push(...a0, ...b0, ...a1, ...b0, ...b1, ...a1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    return (LEAF = g);
  }
  function palm(c) {
    c = Object.assign({ h: 6.5, lean: 0.22, dir: 0, fronds: 7, seed: 1, name: "palm" }, c);
    const r = rng(c.seed), g = new THREE.Group(); g.name = c.name;
    const n = 6, sh = c.h / n, P = V(0, 0, 0), dx = Math.cos(c.dir), dz = Math.sin(c.dir);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, a = c.lean * (0.3 + 1.4 * k);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - 0.04 * k, 0.19 - 0.04 * k, sh * 1.08, 6), bmat(i % 2 ? 0x8a6a4a : 0x7a5c40));
      seg.position.set(P.x + dx * Math.sin(a) * sh / 2, P.y + Math.cos(a) * sh / 2, P.z + dz * Math.sin(a) * sh / 2); seg.rotation.set(dz * a, 0, -dx * a); g.add(seg);
      P.set(P.x + dx * Math.sin(a) * sh, P.y + Math.cos(a) * sh, P.z + dz * Math.sin(a) * sh);
    }
    const leaf = leafGeo(), lm = [mat(PAL.palm, DS), mat(PAL.palm2, DS)];
    for (let i = 0; i < c.fronds; i++) { const m = new THREE.Mesh(leaf, lm[i % 2]); m.position.copy(P); m.rotation.set(0, (i / c.fronds) * Math.PI * 2 + r() * 0.5, (r() - 0.5) * 0.3); m.scale.setScalar(0.85 + r() * 0.35); g.add(m); }
    for (let i = 0; i < 3; i++) part(g, new THREE.IcosahedronGeometry(0.17, 0), mat(0x6b4a2a), P.x + Math.cos(i * 2.1) * 0.2, P.y - 0.22, P.z + Math.sin(i * 2.1) * 0.2);
    return bake(g);
  }
  function mountains(scene, list) {                     // [[x, z, radius, height, colour], ...]
    const g = new THREE.Group(); g.name = "mountains"; scene.add(g);
    for (const [x, z, r, h, col] of list) { const m = new THREE.Mesh(flat(new THREE.ConeGeometry(r, h, 7, 1)), mat(col || 0x9fb6a6)); m.position.set(x, h / 2 - 2, z); m.rotation.y = x * 0.37; g.add(m); }
    return bake(g);
  }
  // wooden fence along a polyline; gaps: [[a, b], ...] in metres along the line are left open
  function fence(scene, pts, c) {
    c = Object.assign({ gap: 2.4, h: 1.0, color: PAL.fence, open: [], name: "fence" }, c);
    const g = new THREE.Group(); g.name = c.name; scene.add(g); let run = 0, prevOpen = false;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / c.gap)), ang = Math.atan2(z1 - z0, x1 - x0);
      for (let k = 0; k < n; k++) {
        const s0 = run + L * k / n, s1 = run + L * (k + 1) / n, mid = (s0 + s1) / 2, open = c.open.some(([a, b]) => mid > a && mid < b);
        const xa = x0 + (x1 - x0) * k / n, za = z0 + (z1 - z0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, zb = z0 + (z1 - z0) * (k + 1) / n;
        if (!open || !prevOpen) part(g, baseBox(0.16, c.h + 0.1, 0.16), bmat(c.color), xa, 0, za);     // gate posts stay
        prevOpen = open;
        if (open) continue;
        for (const y of [0.42, 0.82]) { const m = part(g, box(L / n + 0.05, 0.1, 0.07), bmat(c.color), (xa + xb) / 2, y * c.h, (za + zb) / 2); m.rotation.y = -ang; }
      }
      run += L;
    }
    part(g, baseBox(0.16, c.h + 0.1, 0.16), bmat(c.color), pts[pts.length - 1][0], 0, pts[pts.length - 1][1]);
    return bake(g);
  }
  // orange pipe rail on yellow posts (between pond rows)
  function rail(scene, x0, x1, z, c) {
    c = Object.assign({ y: 1.15, gap: 3, name: "rail" }, c);
    const g = new THREE.Group(); g.name = c.name; scene.add(g);
    for (let x = x0; x <= x1 + 1e-6; x += c.gap) part(g, baseBox(0.12, c.y + 0.05, 0.12), bmat(PAL.post), x, 0, z);
    part(g, box(x1 - x0 + 0.3, 0.13, 0.13), bmat(PAL.rail), (x0 + x1) / 2, c.y, z);
    return bake(g);
  }
  // straight road along x: asphalt, edge lines, dashes, curbs
  function road(scene, c) {
    c = Object.assign({ z: 16, x0: -500, x1: 500, w: 7, name: "road" }, c);
    const g = new THREE.Group(); g.name = c.name; scene.add(g); const L = c.x1 - c.x0, cx = (c.x0 + c.x1) / 2;
    const flatPart = (w, col, y, z) => { const m = part(g, new THREE.PlaneGeometry(L, w), mat(col), cx, y, z); m.rotation.x = -Math.PI / 2; return m; };
    flatPart(c.w, PAL.road, 0.03, c.z);
    for (const s of [-1, 1]) { flatPart(0.16, 0xf2f2ec, 0.05, c.z + s * (c.w / 2 - 0.35)); flatPart(0.5, 0xc9c9c2, 0.06, c.z + s * (c.w / 2 + 0.25)); }
    const dash = new THREE.PlaneGeometry(3, 0.16); dash.rotateX(-Math.PI / 2);
    const n = Math.floor(L / 7), im = new THREE.InstancedMesh(dash, mat(0xf2f2ec), n), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { M.makeTranslation(c.x0 + 3 + i * 7, 0.05, c.z); im.setMatrixAt(i, M); }
    im.frustumCulled = false; im.name = c.name; g.add(im);
    return g;
  }
  function lamp(c) {
    c = Object.assign({ h: 5.4, arm: 1.1, name: "lamp" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, baseBox(0.14, c.h, 0.14), mat(0x3a3f46), 0, 0, 0);
    part(g, box(0.1, 0.1, c.arm), mat(0x3a3f46), 0, c.h, c.arm / 2);
    const b = part(g, box(0.34, 0.12, 0.5), W3.LAMP.bulb, 0, c.h - 0.08, c.arm); b.userData.keep = true;
    return bake(g);
  }
  function sacks(c) {                                   // feed sacks with "PAKAN" on the front
    c = Object.assign({ n: 6, name: "sacks" }, c);
    const g = new THREE.Group(); g.name = c.name;
    const tex = textTex(["PAKAN"], { w: 512, h: 256, bg: "#f4f1e8", fg: "#2f8f4e", border: "#2f8f4e", borderW: 18 });
    const side = bmat(0xf0ece0), front = new THREE.MeshLambertMaterial({ map: tex });
    const spots = [[-0.5, 0, 0], [0.5, 0, 0], [-0.5, 0, 0.75], [0.5, 0, 0.75], [0, 1, 0.1], [0, 1, 0.8]];
    for (let i = 0; i < Math.min(c.n, spots.length); i++) { const [x, lv, z] = spots[i]; const m = part(g, box(0.95, 0.36, 0.68), [side, side, side, side, front, side], x, 0.18 + lv * 0.36, z); m.rotation.y = (i % 3 - 1) * 0.06; }
    return g;
  }

  /* ---------- vehicles: face +z ---------- */
  const WHEEL = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12);
  function wheels(g, xs, zs) { for (const z of zs) for (const x of xs) { const w = new THREE.Mesh(WHEEL, mat(0x1e1f22)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); } }
  function lights(g, w, zf, zb, y) { for (const x of [-w, w]) { part(g, box(0.36, 0.2, 0.05), W3.LAMP.head, x, y, zf).userData.keep = true; part(g, box(0.26, 0.16, 0.05), W3.LAMP.tail, x * 1.2, y, zb).userData.keep = true; } }
  function pickup(c) {
    c = Object.assign({ body: 0xf3f3ef, drum: 0x2f6fd6, drums: 4, name: "pickup" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, box(1.9, 0.35, 4.9), mat(0x2b2e33), 0, 0.62, 0);
    part(g, box(1.9, 1.5, 1.6), bmat(c.body), 0, 1.5, 1.55);
    part(g, box(1.7, 0.6, 0.06), mat(0x31475a), 0, 1.8, 2.36);
    for (const x of [-0.96, 0.96]) part(g, box(0.05, 0.55, 1.0), mat(0x31475a), x, 1.8, 1.6);
    part(g, box(1.9, 0.12, 3.0), bmat(c.body), 0, 0.86, -0.9);
    for (const x of [-0.92, 0.92]) part(g, box(0.06, 0.5, 3.0), bmat(c.body), x, 1.15, -0.9);
    part(g, box(1.9, 0.5, 0.06), bmat(c.body), 0, 1.15, -2.4);
    const DR = new THREE.CylinderGeometry(0.36, 0.36, 0.95, 12);
    for (let i = 0; i < c.drums; i++) { const d = new THREE.Mesh(DR, bmat(c.drum)); d.position.set(i % 2 ? 0.45 : -0.45, 1.4, -0.3 - Math.floor(i / 2) * 0.95); g.add(d); }
    lights(g, 0.6, 2.37, -2.44, 1.05); wheels(g, [-0.92, 0.92], [1.6, -1.6]);
    return bake(g);
  }
  function car(c) {
    c = Object.assign({ body: 0xc8323e, name: "car" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, box(1.8, 0.62, 4.2), bmat(c.body), 0, 0.72, 0);
    part(g, box(1.58, 0.5, 2.1), mat(0x31475a), 0, 1.28, -0.15);
    part(g, box(1.64, 0.1, 1.9), bmat(c.body), 0, 1.56, -0.15);
    lights(g, 0.6, 2.12, -2.12, 0.8); wheels(g, [-0.86, 0.86], [1.3, -1.3]);
    return bake(g);
  }
  // place a +z-facing group on a curve at u (0..1), facing along it
  function follow(g, curve, u) {
    const p = curve.getPointAt(clamp(u, 0, 1)), tg = curve.getTangentAt(clamp(u, 0, 1));
    g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(tg.x, tg.z);
  }

  /* ---------- people (W3.person faces +x) ---------- */
  function farmer(c) {
    const p = W3.person(Object.assign({ shirt: 0xf2c230, pants: 0x3b4654 }, c)); p.name = "farmer";
    const hat = new THREE.Mesh(flat(new THREE.ConeGeometry(0.48, 0.26, 10)), bmat(0xd9b46a)); hat.position.set(0, 2.13, 0); p.add(hat);
    const net = new THREE.Group(); net.position.set(0.18, 1.32, -0.25); p.add(net);
    part(net, box(2.8, 0.05, 0.05), mat(0x8a6a4a), 1.4, 0, 0);
    const hoop = part(net, new THREE.TorusGeometry(0.32, 0.03, 4, 14), mat(0x3a3f46), 2.95, 0, 0); hoop.rotation.x = Math.PI / 2;
    const bag = part(net, new THREE.ConeGeometry(0.3, 0.5, 10, 1, true), live(new THREE.MeshLambertMaterial({ color: 0xf2f2ee, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })), 2.95, -0.25, 0);
    bag.rotation.x = Math.PI;
    p.userData.net = net;
    return p;
  }
  function seated(c) {                                   // sitting at a table: legs forward, hands up
    const p = W3.person(c); p.name = "person";
    p.userData.legs.forEach((l) => { l.rotation.z = Math.PI / 2; }); p.userData.arms.forEach((a) => { a.rotation.z = 0.9; });
    return p;
  }
  const SHIRTS = [0x2f6fd6, 0x2f9e5e, 0xc8323e, 0xf2f2ee, 0x7b4fb3, 0xd98a1a, 0x3a3f46, 0xe86fa0];
  function table(c) {                                     // a table with stools and diners around it; returns {group, diners, top}
    c = Object.assign({ w: 1.7, d: 1.0, h: 0.95, diners: 4, seed: 3, wood: 0xa8743f, name: "table" }, c);
    const r = rng(c.seed), g = new THREE.Group(), diners = []; g.name = c.name;
    part(g, box(c.w, 0.08, c.d), bmat(c.wood), 0, c.h, 0); part(g, baseBox(0.12, c.h, 0.12), bmat(0x6e4a2a), 0, 0, 0);
    const seats = [[-c.w * 0.25, 1], [c.w * 0.25, 1], [-c.w * 0.25, -1], [c.w * 0.25, -1], [-c.w * 0.75, 0], [c.w * 0.75, 0]];
    for (let i = 0; i < c.diners; i++) {
      const [x, sd] = seats[i], z = sd * (c.d / 2 + 0.55), ex = sd === 0 ? x : x;
      part(g, baseBox(0.42, 0.48, 0.42), bmat(0x7a5236), ex, 0, z);
      const p = seated({ shirt: SHIRTS[Math.floor(r() * SHIRTS.length)], pants: r() < 0.5 ? 0x34404c : 0x5b4a3a, skin: [0xd8a27a, 0xc68b63, 0xe0b48e][Math.floor(r() * 3)] });
      p.position.set(ex, -0.42, z); p.rotation.y = sd === 1 ? Math.PI / 2 : sd === -1 ? -Math.PI / 2 : x < 0 ? 0 : Math.PI; g.add(p); diners.push(p);
      const pl = part(g, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12), bmat(0xffffff), ex, c.h + 0.06, sd * (c.d / 2 - 0.25) || 0);
      part(g, new THREE.IcosahedronGeometry(0.09, 0), bmat(0x9a4f22), pl.position.x, c.h + 0.12, pl.position.z);
    }
    return { group: g, diners, top: c.h };
  }
  // nila bakar on a plate, rice, sambal, lalapan. Lies on a table top at y = 0 of the group
  function dish(c) {
    c = Object.assign({ name: "dish" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, new THREE.CylinderGeometry(0.46, 0.4, 0.05, 20), bmat(0xffffff), 0, 0.025, 0);
    const f = fish({ size: 0.72, body: mat(0x8f4a1f), fins: mat(0x5e2f12) }); f.rotation.x = Math.PI / 2; f.rotation.z = 0.2; f.position.set(0, 0.11, 0); g.add(f);
    f.traverse((m) => { if (m.isMesh) m.renderOrder = 0; });
    for (let i = 0; i < 3; i++) { const m = part(g, box(0.035, 0.012, 0.2), mat(0x3a1a08), -0.12 + i * 0.1, 0.152, 0); m.rotation.y = 0.5; }
    part(g, new THREE.CylinderGeometry(0.28, 0.25, 0.04, 16), bmat(0xffffff), 0.62, 0.02, 0.32);
    part(g, flat(new THREE.IcosahedronGeometry(0.2, 1)), bmat(0xf6f3ea), 0.62, 0.13, 0.32).scale.y = 0.7;
    part(g, new THREE.CylinderGeometry(0.13, 0.1, 0.09, 12), bmat(0xc8323e), -0.55, 0.045, 0.34);
    part(g, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12), bmat(0xe03a1e), -0.55, 0.095, 0.34);
    for (let i = 0; i < 3; i++) { const m = part(g, new THREE.IcosahedronGeometry(0.11, 0), mat(0x5aa83f), -0.5 + i * 0.12, 0.06, -0.38); m.scale.set(1.4, 0.35, 1); }
    for (let i = 0; i < 3; i++) part(g, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), bmat(0xcfe8b0), -0.12 + i * 0.13, 0.06, -0.42);
    part(g, new THREE.IcosahedronGeometry(0.06, 0), bmat(0xa8d34a), 0.36, 0.08, -0.12);
    return g;
  }
  // a market stall with a canopy, fish tubs and a front tray (the tray is the close-up)
  function stall(c) {
    c = Object.assign({ w: 7, d: 3.4, name: "stall" }, c);
    const g = new THREE.Group(); g.name = c.name;
    for (const x of [-c.w / 2, c.w / 2]) for (const z of [-c.d / 2, c.d / 2]) part(g, baseBox(0.12, 2.9, 0.12), mat(0x8a8f96), x, 0, z);
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 32; const x = cv.getContext("2d");
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#f4f1ea" : "#2f6fd6"; x.fillRect(i * 32, 0, 32, 32); }
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 8;
    const can = part(g, box(c.w + 0.8, 0.1, c.d + 0.9), [bmat(0x2f6fd6), bmat(0x2f6fd6), new THREE.MeshLambertMaterial({ map: tx }), bmat(0xe9e6de), bmat(0x2f6fd6), bmat(0x2f6fd6)], 0, 3.0, 0.15); can.rotation.x = 0.07;
    part(g, baseBox(c.w - 0.6, 0.9, 1.3), bmat(0xa8743f), 0, 0, 0.35);
    const tubs = [];
    for (const tx2 of [-2.2, -0.7, 0.8]) { part(g, baseBox(1.2, 0.28, 0.9), bmat(0x2f6fd6), tx2, 0.9, 0.3); tubs.push(V(tx2, 1.2, 0.3)); }
    part(g, baseBox(1.3, 0.06, 0.7), bmat(0xf2f2ee), 2.3, 0.9, 0.55);
    for (const [k, tub] of tubs.entries()) for (let i = 0; i < 4; i++) { const f = fish({ size: 0.42, body: mat(0x6d7b77), fins: mat(0x515d5a) }); f.traverse((m) => { if (m.isMesh) m.renderOrder = 0; });
      f.rotation.set(Math.PI / 2, 0, (i + k) * 0.7); f.position.set(tub.x - 0.3 + (i % 2) * 0.55, tub.y - 0.02, tub.z - 0.18 + Math.floor(i / 2) * 0.36); g.add(f); }
    for (let i = 0; i < 4; i++) { const f = fish({ size: 0.4, body: mat(0x6d7b77), fins: mat(0x515d5a) }); f.traverse((m) => { if (m.isMesh) m.renderOrder = 0; });
      f.rotation.set(Math.PI / 2, 0, 0.15); f.position.set(2.0 + (i % 2) * 0.55, 1.0, 0.4 + Math.floor(i / 2) * 0.32); g.add(f); }
    return { group: g, tray: V(2.3, 1.0, 0.55) };
  }
  function restaurant(c) {
    c = Object.assign({ w: 14, d: 9, h: 3.8, lines: ["RM NILA BAKAR"], wall: 0xf4efe6, roof: 0xc8323e, seed: 9, name: "restaurant" }, c);
    const g = new THREE.Group(), hw = c.w / 2, hd = c.d / 2; g.name = c.name;
    part(g, baseBox(c.w, 0.25, c.d + 3.2), bmat(0xd9d2c4), 0, 0, 1.6);
    part(g, baseBox(c.w, c.h, 0.25), bmat(c.wall), 0, 0.25, -hd + 0.12);
    for (const x of [-hw + 0.12, hw - 0.12]) part(g, baseBox(0.25, c.h, c.d), bmat(c.wall), x, 0.25, 0);
    const roof = new THREE.Group(); roof.name = c.name; g.add(roof);    // separate, so the film can lift it off (dollhouse view)
    part(roof, box(c.w + 0.8, 0.3, c.d + 3.6), bmat(0x8b4a3a), 0, c.h + 0.4, 1.4);
    part(roof, box(c.w + 0.8, 0.9, 0.2), bmat(c.roof), 0, c.h + 0.1, hd + 3.2);
    for (const x of [-hw + 0.2, -hw / 3, hw / 3, hw - 0.2]) part(roof, baseBox(0.3, c.h, 0.3), bmat(c.roof), x, 0.25, hd + 3.1);   // pillars go with the roof
    const sg = sign(c.lines, { w: c.w * 0.72, h: 1.6, bg: "#c8323e", fg: "#ffffff", border: "#ffffff", posts: false, y: c.h + 0.75, name: c.name }); sg.position.z = hd + 3.3; roof.add(sg);
    // grill with live coals + fish on it
    part(g, baseBox(1.8, 0.9, 0.9), mat(0x3a3d42), -hw + 1.7, 0.25, hd + 2.2);
    const coal = part(g, box(1.6, 0.06, 0.7), live(new THREE.MeshLambertMaterial({ color: 0x5a1a0a, emissive: 0xff5a1a, emissiveIntensity: 0.7 })), -hw + 1.7, 1.18, hd + 2.2);
    for (let i = 0; i < 3; i++) { const f = fish({ size: 0.5, body: mat(0x8f4a1f), fins: mat(0x5e2f12) }); f.traverse((m) => { if (m.isMesh) m.renderOrder = 0; }); f.rotation.x = Math.PI / 2; f.position.set(-hw + 1.15 + i * 0.55, 1.26, hd + 2.2); f.rotation.z = Math.PI / 2; g.add(f); }
    const tables = [], diners = [];
    const spots = [[-3.6, -1.6], [0.4, -1.6], [4.4, -1.6], [-3.6, 1.6], [0.4, 1.6], [4.4, 1.6], [-1.6, hd + 1.5]];
    spots.forEach(([x, z], i) => { const T = table({ diners: 4, seed: c.seed + i }); T.group.position.set(x, 0.25, z); g.add(T.group); tables.push(T); diners.push(...T.diners); });
    // hero: a free table spot at the front (floor level) for the dish close-up; the film puts its own table there
    return { group: g, roof, tables, diners, coal, smoke: V(-hw + 1.7, 1.4, hd + 2.2), hero: V(3.4, 0.25, hd + 1.5) };
  }
  // kolam pancing: a square pond with a deck and people fishing
  function fishing(c) {
    c = Object.assign({ w: 12, d: 7, seed: 4, name: "kolam pancing" }, c);
    const g = new THREE.Group(), r = rng(c.seed), anglers = []; g.name = c.name;
    part(g, box(c.w, 0.06, c.d), mat(0x3f8f8a), 0, 0.12, 0).userData.keep = true;
    for (const [w, d, x, z] of [[c.w + 1.6, 0.8, 0, c.d / 2 + 0.4], [c.w + 1.6, 0.8, 0, -c.d / 2 - 0.4], [0.8, c.d, c.w / 2 + 0.4, 0], [0.8, c.d, -c.w / 2 - 0.4, 0]])
      part(g, baseBox(w, 0.3, d), bmat(0xa8743f), x, 0, z);
    for (let i = 0; i < 4; i++) {
      const x = -c.w / 2 + 1.8 + i * 2.8, p = seated({ shirt: SHIRTS[Math.floor(r() * SHIRTS.length)] });
      p.position.set(x, -0.1, c.d / 2 + 0.55); p.rotation.y = Math.PI / 2; g.add(p); anglers.push(p);
      const rod = part(g, box(0.04, 0.04, 2.6), mat(0x3a3f46), x + 0.15, 1.35, c.d / 2 - 0.6); rod.rotation.x = -0.45;
    }
    return { group: g, anglers };
  }
  function ruko(c) {                                      // a shop house with a sign
    c = Object.assign({ w: 5, d: 7, h: 6.6, color: 0xf2d16b, lines: ["TOKO"], signBg: "#2f6fd6", name: "ruko" }, c);
    const g = new THREE.Group(); g.name = c.name;
    part(g, baseBox(c.w, c.h, c.d), bmat(c.color), 0, 0, 0);
    part(g, box(c.w - 0.6, 2.4, 0.06), mat(0x3a3f46), 0, 1.3, c.d / 2 + 0.02);
    for (const x of [-c.w * 0.22, c.w * 0.22]) part(g, box(1.2, 1.3, 0.06), WINDOW, x, 4.6, c.d / 2 + 0.02);
    part(g, box(c.w + 0.2, 0.3, c.d + 0.2), bmat(0xe9e6de), 0, c.h + 0.15, 0);
    const s = sign(c.lines, { w: c.w - 0.4, h: 0.9, bg: c.signBg, fg: "#ffffff", border: null, posts: false, y: 2.75, name: c.name }); s.position.z = c.d / 2 + 0.12; g.add(s);
    return bake(g);
  }

  /* ---------- instanced particles ---------- */
  function puffs(scene, n, o) {
    o = Object.assign({ color: 0xffffff, opacity: 1, detail: 0, name: "puffs" }, o);
    const m2 = new THREE.MeshLambertMaterial({ color: o.color, transparent: o.opacity < 1, opacity: o.opacity, depthWrite: o.opacity >= 1 });
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, o.detail), m2, n); m.frustumCulled = false; m.name = o.name; m.count = 0; m.renderOrder = 4; scene.add(m);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
    return { mesh: m, set(list) {
      let i = 0; for (; i < list.length && i < n; i++) { const q = list[i]; P.set(q[0], q[1], q[2]); S.setScalar(Math.max(1e-4, q[3])); M.compose(P, Q, S); m.setMatrixAt(i, M); }
      m.count = i; m.instanceMatrix.needsUpdate = true; } };
  }

  G.F3 = { PAL, flat, live, bake, textTex, sign, pond, waterMat, fishMat, fish, swim, house, palm, mountains, fence, rail, road, lamp, sacks,
    pickup, car, follow, farmer, seated, table, dish, stall, restaurant, fishing, ruko, puffs, WINDOW, GLOW, setNight, SHIRTS };
})(window);
