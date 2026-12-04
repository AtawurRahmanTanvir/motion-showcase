/* world3d.js - GEM toolkit: 3D world Shorts in code (Three.js 0.149 classic build + HyperFrames).
 * Style measured with REVA on Davin Azhar's 3D business Shorts (workspace\reva\davin-kopdes\recipe.md).
 * Every function is a PURE FUNCTION OF FILM TIME t: HyperFrames renders frames out of order,
 * so never use requestAnimationFrame, clocks or unseeded random.
 *
 *  W3.boot({host, W, H, ssaa, sky, ink, line})  renderer drawn at ssaa x size (no jagged edges) + INK PASS:
 *        even-width outlines found from depth and normal edges (like the reference, at every distance).
 *        -> {renderer, scene, camera, hemi, sun, render(), noInk[], post}
 *  W3.ribbon(curve, pieces, width, off, y, steps)   flat strip along a curve (roads, rivers, dashes)
 *  W3.forest(scene, cfg) / W3.scatter(scene, geo, list, cfg)   instanced low-poly trees, bushes, rocks
 *  W3.shop(cfg)     building whose roof, walls and inside are separate parts -> setCut(k) = dollhouse view
 *  W3.truck(cab, cargo) / W3.person(cfg) + W3.pose(person, phase, amount)
 *  W3.camPath(camera, keys)   voice-keyed camera through keys {t,p,l,f}: slows near keys, never stops
 *  W3.Tags(camera, svg, host, W, H)  chips on leader lines anchored to 3D points
 *  W3.Captions(host, segments)       phrase captions: spoken word yellow, numbers in an orange box
 *  W3.bars(scene, cfg)               3D bars that grow with a spring
 *  W3.setNight(k)                    truck lights / lamp bulbs 0 (day) .. 1 (night)
 *  W3.check(renderAt, DUR)           last line of a film: with ?gemcheck in the URL (gem check) it steps the film every
 *                                    0.1 s and reports when something sits at the lens or covers the middle of the frame
 *  helpers: W3.rng W3.ramp W3.back W3.clamp W3.lerpColor W3.uAtZ W3.distTo W3.mat W3.bmat W3.box W3.baseBox W3.part
 */
(function (G) {
  "use strict";
  const THREE = G.THREE;
  const CHECK = typeof location !== "undefined" && /[?&]gemcheck/.test(location.search);   // gem check: world state only, no GL
  let BOOT = null;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ramp = (t, a, b) => { if (b === a) return t < a ? 0 : 1; const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const back = (x) => { x = clamp(x, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  function rng(a) {
    return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const YAX = new THREE.Vector3(0, 1, 0);
  const lerpColor = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k, 0, 1));

  /* ---------- materials: flat colours, cached. Buildings get a little emissive so white walls stay white ---------- */
  const MATS = {};
  function mat(c, o) { const k = c + "|" + JSON.stringify(o || {}); return MATS[k] || (MATS[k] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}))); }
  function bmat(c) { return mat(c, { emissive: new THREE.Color(c).multiplyScalar(0.08).getHex() }); }
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const baseBox = (x, y, z) => { const g = new THREE.BoxGeometry(x, y, z); g.translate(0, y / 2, 0); return g; };   // pivot at the bottom
  function part(parent, geo, material, x, y, z, rz) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); if (rz) m.rotation.z = rz; parent.add(m); return m; }

  /* ---------- boot: supersampled renderer + ink pass ---------- */
  const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const FRAG = [
    "uniform sampler2D tC; uniform sampler2D tD; uniform sampler2D tN;",
    "uniform vec2 px; uniform float near; uniform float far; uniform vec3 ink; uniform float inkK;",
    "uniform float depthK; uniform float normK; uniform float fadeA; uniform float fadeB; uniform float grey; uniform vec3 paper;",
    "varying vec2 vUv;",
    // 1 / distance is linear across any flat surface, so its second difference is ~0 on planes (no false lines
    // on the ground at grazing angles) and large at silhouettes
    "float idep(vec2 uv){ float d = texture2D(tD, uv).x; float vz = (near * far) / ((far - near) * d - far); return -1.0 / vz; }",
    "vec3 nrm(vec2 uv){ return texture2D(tN, uv).xyz * 2.0 - 1.0; }",
    "void main(){",
    "  vec4 c = texture2D(tC, vUv);",
    "  vec2 dx = vec2(px.x, 0.0); vec2 dy = vec2(0.0, px.y);",
    "  float i0 = idep(vUv);",
    "  float lap = max(abs(idep(vUv + dx) + idep(vUv - dx) - 2.0 * i0), abs(idep(vUv + dy) + idep(vUv - dy) - 2.0 * i0)) / max(i0, 1e-7);",
    "  vec3 n0 = nrm(vUv);",
    "  float ne = max(max(1.0 - dot(n0, nrm(vUv + dx)), 1.0 - dot(n0, nrm(vUv - dx))), max(1.0 - dot(n0, nrm(vUv + dy)), 1.0 - dot(n0, nrm(vUv - dy))));",
    "  float e = max(smoothstep(depthK, depthK * 1.8, lap), smoothstep(normK, normK + 0.12, ne));",
    "  e *= 1.0 - 0.85 * smoothstep(fadeA, fadeB, 1.0 / max(i0, 1e-7));",
    "  vec3 col = mix(c.rgb, ink, e * inkK);",
    "  float g = dot(col, vec3(0.299, 0.587, 0.114));",
    "  col = mix(col, paper * (0.62 + 0.42 * g), grey);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"].join("\n");

  // outline: false = no ink pass (lele look: soft light + shadows). shadows: true = sun shadows; call shadowAt(subject, size) each frame
  function boot(o) {
    o = Object.assign({ W: 1080, H: 1920, ssaa: 2, sky: 0xe3ecf1, ink: 0x1d2b22, line: 2.0, depthK: 0.02, normK: 0.62, fov: 42,
      outline: true, shadows: false, shadowMap: 4096, sunDir: [70, 110, 60], hemi: [0xffffff, 0xc4ccc2, 0.74], sunK: 0.42 }, o || {});
    const renderer = CHECK ? null : new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    if (renderer) {
      renderer.setPixelRatio(o.ssaa);                   // drawn at 2x, shown at 1x: smooth edges everywhere
      renderer.setSize(o.W, o.H);
      o.host.appendChild(renderer.domElement);
      if (o.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
    }
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(o.sky);
    scene.fog = new THREE.Fog(o.sky, 80, 500);
    const camera = new THREE.PerspectiveCamera(o.fov, o.W / o.H, 0.4, 3000);
    const hemi = new THREE.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]); scene.add(hemi);
    const SD = new THREE.Vector3(o.sunDir[0], o.sunDir[1], o.sunDir[2]).normalize();
    const sun = new THREE.DirectionalLight(0xffffff, o.sunK); sun.position.copy(SD).multiplyScalar(150); scene.add(sun); scene.add(sun.target);
    if (o.shadows) { sun.castShadow = true; sun.shadow.mapSize.set(o.shadowMap, o.shadowMap); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
    function shadowAt(p, size) {                        // the shadow box follows the subject, so shadows stay sharp near it
      sun.target.position.copy(p); sun.position.copy(p).addScaledVector(SD, 240); sun.target.updateMatrixWorld();
      const c = sun.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 20; c.far = 520; c.updateProjectionMatrix();
    }
    const RW = o.W * o.ssaa, RH = o.H * o.ssaa;
    const rtC = new THREE.WebGLRenderTarget(RW, RH);
    rtC.depthTexture = new THREE.DepthTexture(RW, RH); rtC.depthTexture.type = THREE.UnsignedIntType;
    const rtN = new THREE.WebGLRenderTarget(RW, RH);
    const NMAT = new THREE.MeshNormalMaterial();
    const off = o.line * o.ssaa / 2;                   // sample distance in render pixels -> line width ~o.line px on screen
    const post = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, uniforms: {
      tC: { value: rtC.texture }, tD: { value: rtC.depthTexture }, tN: { value: rtN.texture }, px: { value: new THREE.Vector2(off / RW, off / RH) },
      near: { value: 0.4 }, far: { value: 3000 }, ink: { value: new THREE.Color(o.ink) }, inkK: { value: o.outline ? 0.92 : 0 }, depthK: { value: o.depthK },
      normK: { value: o.normK }, fadeA: { value: 80 }, fadeB: { value: 500 }, grey: { value: 0 }, paper: { value: new THREE.Color(0xefe9dc) } } });
    const pScene = new THREE.Scene(), pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; pScene.add(quad);
    const noInk = [];                                    // lines and see-through marks: no outline for them
    function render() {
      if (!renderer) return;
      renderer.setRenderTarget(rtC); renderer.render(scene, camera);
      if (o.outline) {                                   // normals pass only when the ink pass is on
        const bg = scene.background, was = noInk.map((ob) => ob.visible);
        scene.background = null; scene.overrideMaterial = NMAT; noInk.forEach((ob) => { ob.visible = false; });
        renderer.setClearColor(0x7f7fff, 1); renderer.setRenderTarget(rtN); renderer.clear(); renderer.render(scene, camera);
        noInk.forEach((ob, i) => { ob.visible = was[i]; }); scene.overrideMaterial = null; scene.background = bg;
      }
      const u = post.uniforms; u.near.value = camera.near; u.far.value = camera.far; u.fadeA.value = scene.fog.near; u.fadeB.value = scene.fog.far;
      renderer.setRenderTarget(null); renderer.render(pScene, pCam);
    }
    BOOT = { renderer, scene, camera, hemi, sun, render, noInk, post, shadowAt, sunDir: SD, opts: o };
    return BOOT;
  }

  /* ---------- curves and flat strips ---------- */
  function uAtZ(curve, z) { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (curve.getPointAt(m).z > z) a = m; else b = m; } return (a + b) / 2; }
  function distTo(pts, x, z) { let d = 1e12; for (const p of pts) { const dx = p.x - x, dz = p.z - z, q = dx * dx + dz * dz; if (q < d) d = q; } return Math.sqrt(d); }
  function ribbon(curve, pieces, width, off, y, steps) {
    const pos = [], nor = [], idx = [];
    for (const [u0, u1] of pieces) {
      const n = Math.max(1, Math.ceil(steps * (u1 - u0))), base = pos.length / 3;
      for (let i = 0; i <= n; i++) {
        const u = clamp(u0 + (u1 - u0) * i / n, 0, 1), p = curve.getPointAt(u), tg = curve.getTangentAt(u);
        const l = Math.hypot(tg.x, tg.z) || 1, rx = -tg.z / l, rz = tg.x / l, a = off - width / 2, b = off + width / 2;
        pos.push(p.x + rx * a, y, p.z + rz * a, p.x + rx * b, y, p.z + rz * b);
        nor.push(0, 1, 0, 0, 1, 0);
        if (i < n) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  }

  /* ---------- instanced nature ---------- */
  function scatter(scene, geo, list, c) {
    const m = new THREE.InstancedMesh(geo, c.mat, Math.max(1, list.length)), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
    list.forEach((it, i) => { c.place(it, P, Q, S); M.compose(P, Q, S); m.setMatrixAt(i, M); if (c.color) m.setColorAt(i, c.color(it)); });
    m.count = list.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.frustumCulled = false;                             // instances spread far beyond the base geometry's sphere
    if (c.name) m.name = c.name;                         // names show up in the gem check report
    scene.add(m); return m;
  }
  const GREENS = [0x47873f, 0x3a7a3b, 0x529048, 0x43906a, 0x367a55, 0x64a24c, 0x76b15a, 0x2f6e48, 0x3d8a6e, 0x2f7d6a];
  function canopies() {
    const a = new THREE.IcosahedronGeometry(1, 0); a.scale(2.6, 1.6, 2.6); a.computeVertexNormals();
    const b = new THREE.DodecahedronGeometry(1, 0); b.scale(2.4, 1.7, 2.4); b.computeVertexNormals();
    return [a, b];
  }
  // cfg.keep(x, z) -> false = no tree here (roads, clearings, camera paths)
  function forest(scene, c) {
    c = Object.assign({ x0: -200, x1: 200, z0: -300, z1: 300, step: 5.8, jitter: 4.6, seed: 11, keep: () => true, scale: [0.8, 1.45], trunk: [3.2, 6.4], greens: GREENS }, c);
    const r = rng(c.seed), lists = [[], []], cols = c.greens.map((h) => new THREE.Color(h));
    for (let x = c.x0; x <= c.x1; x += c.step) for (let z = c.z0; z <= c.z1; z += c.step) {
      const px = x + (r() - 0.5) * c.jitter, pz = z + (r() - 0.5) * c.jitter, k = r() < 0.55 ? 0 : 1, s = c.scale[0] + r() * (c.scale[1] - c.scale[0]);
      const h = (c.trunk[0] + r() * (c.trunk[1] - c.trunk[0])) * s, rot = r() * Math.PI * 2, col = cols[Math.floor(r() * cols.length)], sq = 0.85 + r() * 0.3;
      if (c.keep(px, pz)) lists[k].push({ x: px, z: pz, s, h, rot, col, sq });
    }
    const geos = canopies();
    lists.forEach((L, k) => scatter(scene, geos[k], L, { name: "trees", mat: new THREE.MeshLambertMaterial({ color: 0xffffff }), color: (it) => it.col,
      place: (it, P, Q, S) => { P.set(it.x, it.h + it.s, it.z); S.set(it.s, it.s * it.sq, it.s); Q.setFromAxisAngle(YAX, it.rot); } }));
    const TR = new THREE.CylinderGeometry(0.2, 0.3, 1, 6); TR.translate(0, 0.5, 0);
    scatter(scene, TR, lists[0].concat(lists[1]), { name: "trees", mat: mat(0x7a4b2a),
      place: (it, P, Q, S) => { P.set(it.x, 0, it.z); S.set(it.s, it.h + 0.6 * it.s, it.s); Q.setFromAxisAngle(YAX, it.rot); } });
    return lists;
  }

  /* ---------- lamps that switch on at night ---------- */
  const LAMP = { head: new THREE.MeshBasicMaterial({ color: 0xd9d9d0 }), tail: new THREE.MeshBasicMaterial({ color: 0x8a2a2a }), bulb: new THREE.MeshBasicMaterial({ color: 0xcfcfc6 }) };
  function setNight(k) {
    LAMP.head.color.copy(lerpColor(0xd9d9d0, 0xfff1a8, k)); LAMP.tail.color.copy(lerpColor(0x8a2a2a, 0xff3a30, k)); LAMP.bulb.color.copy(lerpColor(0xcfcfc6, 0xffe08a, k));
  }

  /* ---------- the shop: separate roof / walls / inside so the camera can look in (dollhouse) ---------- */
  function stripeTex(base, line, n) {
    const cv = document.createElement("canvas"); cv.width = 4; cv.height = 32; const x = cv.getContext("2d");
    x.fillStyle = base; x.fillRect(0, 0, 4, 32); x.fillStyle = line; x.fillRect(0, 0, 4, 4);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, n); t.anisotropy = 8; return t;
  }
  function checkTex(a, b, n) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 2; const x = cv.getContext("2d");
    x.fillStyle = a; x.fillRect(0, 0, 2, 2); x.fillStyle = b; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.repeat.set(n[0], n[1]); t.anisotropy = 8; return t;
  }
  function shop(c) {
    c = Object.assign({ d: 8, w: 14, h: 3.2, wall: 0xf4f1ea, roof: "#d9502e", rib: "#a63a1f", trim: 0xc8323e, glass: 0x9fc6d8, plinth: 0xcfcac0, inside: true, seed: 5 }, c);
    const g = new THREE.Group(), roof = new THREE.Group(), hd = c.d / 2, hw = c.w / 2, base = 0.4, t = 0.25, items = {};
    g.name = "shop"; g.add(roof);
    part(g, box(c.d + 1.2, base, c.w + 1.4), bmat(c.plinth), 0, base / 2, 0);
    part(g, box(3.2, 0.36, c.w + 1.0), bmat(0xd8d2c6), hd + 1.6, 0.18, 0);                         // terrace
    const wallM = bmat(c.wall), walls = {};
    for (const [k, sx, sz, x, z] of [["front", t, c.w, hd - t / 2, 0], ["back", t, c.w, -hd + t / 2, 0], ["left", c.d, t, 0, -hw + t / 2], ["right", c.d, t, 0, hw - t / 2]])
      walls[k] = part(g, baseBox(sx, c.h, sz), wallM, x, base, z);
    part(walls.front, box(t + 0.06, 0.46, c.w + 0.06), bmat(c.trim), 0, 0.23, 0);                  // red base stripe
    const glass = new THREE.MeshLambertMaterial({ color: c.glass, emissive: 0xffcf70, emissiveIntensity: 0 });
    for (const [z, w, h, y] of [[0, 2.2, 2.4, 1.2], [-hw + 1.9, 1.9, 1.3, 1.95], [-hw + 4.3, 1.9, 1.3, 1.95], [hw - 4.3, 1.9, 1.3, 1.95], [hw - 1.9, 1.9, 1.3, 1.95]])
      part(walls.front, box(t + 0.05, h, w), glass, 0.02, y, z);
    // roof: corrugated slabs, ridge, gables, awning - one group that lifts off for the dollhouse view
    const half = hd + 0.9, rise = 2.1, len = c.w + 1.6, eave = base + c.h - 0.1, sl = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    const roofM = new THREE.MeshLambertMaterial({ color: 0xffffff, map: stripeTex(c.roof, c.rib, len / 0.72), emissive: new THREE.Color(c.roof).multiplyScalar(0.06) });
    for (const sg of [-1, 1]) part(roof, box(sl, 0.16, len), roofM, sg * half / 2, eave + rise / 2, 0, -sg * ang);
    part(roof, box(0.5, 0.24, len), bmat(0xb8432a), 0, eave + rise + 0.06, 0);
    const tri = new THREE.Shape(); tri.moveTo(-hd, 0); tri.lineTo(hd, 0); tri.lineTo(0, rise - 0.15); tri.lineTo(-hd, 0);
    for (const z of [-hw + 0.01, hw - 0.01]) part(roof, new THREE.ShapeGeometry(tri), mat(c.wall, { side: THREE.DoubleSide, emissive: new THREE.Color(c.wall).multiplyScalar(0.08).getHex() }), 0, base + c.h, z);
    part(roof, box(3.0, 0.16, c.w + 0.8), bmat(c.trim), hd + 1.5, eave - 0.08, 0, -0.09);             // awning
    for (const z of [-hw + 0.3, -2.2, 2.2, hw - 0.3]) part(g, baseBox(0.24, c.h - 0.2, 0.24), bmat(c.trim), hd + 2.85, base, z);
    for (const z of [-hw + 2.7, hw - 2.7]) part(g, box(0.7, 0.42, 3.0), bmat(0x8b5a3c), hd + 1.4, 0.61, z);   // benches
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) part(g, baseBox(0.12, 5, 0.12), mat(0x7d8288), -hd - 2 + dx, 0, hw - 3 + dz);
    part(g, new THREE.CylinderGeometry(0.95, 0.95, 1.6, 12), bmat(0xf2f2ee), -hd - 2, 5.75, hw - 3);  // water tank
    const inside = new THREE.Group(); g.add(inside);
    if (c.inside) {
      const r = rng(c.seed), fl = base + 0.02;
      part(inside, box(c.d - 0.5, 0.04, c.w - 0.5), new THREE.MeshLambertMaterial({ color: 0xffffff, map: checkTex("#ece6da", "#d6cfc1", [c.d - 0.5, c.w - 0.5]) }), 0, fl, 0);
      part(inside, baseBox(1.0, 1.05, 4.6), bmat(c.trim), -hd + 2.6, fl, 0);                            // counter
      part(inside, box(1.15, 0.08, 4.75), bmat(0xf4f1ea), -hd + 2.6, fl + 1.09, 0);
      part(inside, baseBox(0.6, 2.4, c.w - 3.2), bmat(0x8a9097), -hd + 0.55, fl, -0.4);              // back shelves
      const prods = [], PC = [0xe8b62a, 0x2f6fd6, 0xc8323e, 0x2f9e5e, 0xf2f2ee, 0xd98a1a, 0x7b4fb3].map((h) => new THREE.Color(h));
      for (const y of [0.55, 1.25, 1.95]) for (let z = -hw + 2.0; z < hw - 2.6; z += 0.36) prods.push({ x: -hd + 0.95, y: fl + y, z, col: PC[Math.floor(r() * PC.length)], hh: 0.26 + r() * 0.14 });
      scatter(inside, box(0.24, 1, 0.26), prods, { mat: new THREE.MeshLambertMaterial({ color: 0xffffff }), color: (p) => p.col,
        place: (p, P, Q, S) => { P.set(p.x, p.y + p.hh / 2, p.z); Q.identity(); S.set(1, p.hh, 1); } });
      part(inside, baseBox(0.9, 2.1, 1.3), new THREE.MeshLambertMaterial({ color: 0xbfe3ef, emissive: 0x3a6070, emissiveIntensity: 0.25 }), -hd + 0.75, fl, hw - 1.3);  // fridge
      for (const z of [-3.4, 3.0]) { part(inside, baseBox(1.3, 0.78, 1.3), bmat(0x8b5a3c), 1.4, fl, z); for (const dz of [-1.0, 1.0]) part(inside, baseBox(0.45, 0.45, 0.45), bmat(0xc8323e), 1.4, fl, z + dz); }
      const top = fl + 1.13, cx = -hd + 2.75;                                                            // counter items, cartoon size
      part(inside, new THREE.CylinderGeometry(0.46, 0.46, 0.05, 14), bmat(0xffffff), cx, top, -1.3);
      part(inside, new THREE.IcosahedronGeometry(0.3, 0), bmat(0xf3eedf), cx, top + 0.2, -1.3);
      part(inside, new THREE.CylinderGeometry(0.17, 0.13, 0.34, 12), bmat(0xffffff), cx, top + 0.17, 0.25);
      part(inside, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12), bmat(0x4a2c1a), cx, top + 0.34, 0.25);
      part(inside, new THREE.CylinderGeometry(0.46, 0.46, 0.05, 14), bmat(0xffffff), cx, top, 1.5);
      for (let i = 0; i < 4; i++) part(inside, box(0.2, 0.09, 0.36), bmat(0xd9952e), cx - 0.12 + (i % 2) * 0.24, top + 0.07 + Math.floor(i / 2) * 0.09, 1.38 + (i % 2) * 0.12 + Math.floor(i / 2) * 0.06);
      items.rice = V(cx, top + 0.45, -1.3); items.kopi = V(cx, top + 0.45, 0.25); items.gorengan = V(cx, top + 0.3, 1.5); items.counter = V(cx, fl, 0);
    }
    // k: 0 = closed, 1 = roof gone + camera-side walls down
    function setCut(k, sides) {
      roof.position.set(-12 * k, 10 * k, 0); roof.rotation.z = 0.5 * k; roof.visible = k < 0.98;
      for (const s of (sides || ["front", "right"])) walls[s].scale.y = 1 - 0.84 * k;
    }
    const at = (v) => g.localToWorld(v.clone());
    return { group: g, roof, walls, inside, glass, items, setCut, at };
  }

  /* ---------- vehicles and people ---------- */
  const WHEEL = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12);
  function truck(cab, cargo) {
    const g = new THREE.Group(); g.name = "truck";
    part(g, box(2.3, 0.5, 8.4), mat(0x2b2e33), 0, 0.75, 0);
    part(g, box(2.3, 2.3, 2.1), bmat(cab), 0, 2.05, 3.05);
    part(g, box(2.0, 0.9, 0.06), mat(0x31475a), 0, 2.55, 4.12);
    part(g, box(2.45, 2.9, 6.0), bmat(cargo), 0, 2.45, -1.15);
    for (const x of [-0.8, 0.8]) { part(g, box(0.42, 0.24, 0.05), LAMP.head, x, 1.32, 4.12); part(g, box(0.3, 0.2, 0.05), LAMP.tail, x * 1.2, 1.25, -4.17); }
    for (const z of [3.0, -0.6, -3.0]) for (const x of [-1.15, 1.15]) { const w = new THREE.Mesh(WHEEL, mat(0x1e1f22)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); g.add(w); }
    return g;
  }
  // a person faces +x; pose() swings legs and arms
  function person(c) {
    c = Object.assign({ shirt: 0x2f6fd6, pants: 0x34404c, skin: 0xd8a27a, hair: 0x2a2320 }, c);
    const g = new THREE.Group(), legs = [], arms = []; g.name = "person";
    for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0, 0.92, 0.13 * s); part(hip, box(0.2, 0.9, 0.2), mat(c.pants), 0, -0.45, 0); g.add(hip); legs.push(hip); }
    part(g, box(0.34, 0.66, 0.52), bmat(c.shirt), 0, 1.24, 0);
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0, 1.52, 0.33 * s); part(sh, box(0.16, 0.62, 0.16), bmat(c.shirt), 0, -0.3, 0); g.add(sh); arms.push(sh); }
    part(g, new THREE.IcosahedronGeometry(0.21, 1), mat(c.skin), 0, 1.8, 0);
    part(g, box(0.38, 0.12, 0.4), mat(c.hair), -0.02, 1.98, 0);
    g.userData = { legs, arms };
    return g;
  }
  function pose(p, phase, amt) {
    const a = Math.sin(phase) * 0.55 * amt, u = p.userData;
    u.legs[0].rotation.z = a; u.legs[1].rotation.z = -a; u.arms[0].rotation.z = -a * 0.8; u.arms[1].rotation.z = a * 0.8;
  }

  /* ---------- camera: one take through voice-keyed keys ---------- */
  function camPath(camera, keys, o) {
    o = Object.assign({ hold: 0.6, nearK: 0.06 }, o || {});
    // {pass: true, p, l}: a fly-through key between two timed keys. No slow-down there, and its time is set so the speed
    // stays even through it (centripetal spline: time per segment ~ sqrt(segment length)). Use it to steer a long move
    // wide of a truck or a roof instead of adding a timed key (a timed key slows the camera, then it has to rush).
    keys.forEach((k, i) => {
      if (!k.pass) return;
      const a = keys[i - 1], b = keys[i + 1], ra = Math.sqrt(V(...a.p).distanceTo(V(...k.p))), rb = Math.sqrt(V(...k.p).distanceTo(V(...b.p)));
      k.t = a.t + (b.t - a.t) * ra / (ra + rb); k.hold = 0; if (k.f == null) k.f = (a.f + b.f) / 2;
    });
    const hold = (k) => (k.hold != null ? k.hold : o.hold);
    const PC = new THREE.CatmullRomCurve3(keys.map((k) => V(k.p[0], k.p[1], k.p[2])), false, "centripetal");
    const LC = new THREE.CatmullRomCurve3(keys.map((k) => V(k.l[0], k.l[1], k.l[2])), false, "centripetal");
    const P = new THREE.Vector3(), L = new THREE.Vector3();
    camera.userData.target = L;                          // the look-at point = the subject (gem check measures against it)
    return function (t) {
      let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
      const a = keys[i], b = keys[i + 1], s = clamp((t - a.t) / (b.t - a.t), 0, 1), s2 = s * s, s3 = s2 * s;
      const m0 = 1 - hold(a), m1 = 1 - hold(b);                          // speed at a key = 1 - hold: 0.6 slows, never stops
      const e = (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) + (s3 - s2) * m1;
      const u = (i + e) / (keys.length - 1);
      PC.getPoint(u, P); LC.getPoint(u, L);
      camera.position.set(P.x, Math.max(1.6, P.y), P.z);
      camera.fov = a.f + (b.f - a.f) * e;
      camera.near = clamp(camera.position.y * o.nearK, 0.3, 40);          // depth precision for high shots
      if (o.aim) o.aim(t, L, camera.position);                            // optional: the film turns the look point onto a moving subject
      camera.updateProjectionMatrix(); camera.lookAt(L); camera.updateMatrixWorld();
    };
  }

  /* ---------- tags on leader lines ---------- */
  function Tags(camera, svg, host, W, H) {
    const NS = "http://www.w3.org/2000/svg", list = [], PV = new THREE.Vector3();
    function add(c) {
      c.el = document.createElement("div"); c.el.className = "tag " + (c.cls || "dark"); c.el.innerHTML = c.t + (c.s ? "<i>" + c.s + "</i>" : ""); host.appendChild(c.el);
      c.line = document.createElementNS(NS, "line"); c.line.setAttribute("stroke", "#1b2226"); c.line.setAttribute("stroke-width", "2.5"); svg.appendChild(c.line);
      c.dot = document.createElementNS(NS, "circle"); c.dot.setAttribute("r", c.pin ? "7" : "5.5"); c.dot.setAttribute("fill", c.pin || "#1b2226");
      c.dot.setAttribute("stroke", "#ffffff"); c.dot.setAttribute("stroke-width", "2"); svg.appendChild(c.dot);
      list.push(c); return c;
    }
    function update(t) {
      for (const c of list) {
        const vis = ramp(t, c.on, c.on + 0.12) * (1 - ramp(t, c.off - 0.25, c.off));
        if (vis < 0.002) { c.el.style.opacity = "0"; c.line.setAttribute("opacity", "0"); c.dot.setAttribute("opacity", "0"); continue; }
        PV.copy(typeof c.at === "function" ? c.at(t) : c.at).project(camera);
        if (PV.z > 1) { c.el.style.opacity = "0"; c.line.setAttribute("opacity", "0"); c.dot.setAttribute("opacity", "0"); continue; }
        const sx = (PV.x + 1) / 2 * W, sy = (1 - PV.y) / 2 * H, w = c.el.offsetWidth, h = c.el.offsetHeight;
        // the point left the frame: fade the tag out instead of pinning it to the screen edge
        const out = Math.max(-sx, sx - W, -sy, sy - H, 0), inK = clamp(1 - out / 80, 0, 1);
        if (inK < 0.002) { c.el.style.opacity = "0"; c.line.setAttribute("opacity", "0"); c.dot.setAttribute("opacity", "0"); continue; }
        const cx = clamp(sx + (c.dx || 0), 40 + w / 2, W - 40 - w / 2), top = clamp(sy - (c.lift || 120) - h, c.minY || 500, 1700);
        const vk = vis * inK;
        c.el.style.left = (cx - w / 2).toFixed(1) + "px"; c.el.style.top = top.toFixed(1) + "px"; c.el.style.opacity = vk.toFixed(3);
        c.el.style.transform = "scale(" + (0.55 + 0.45 * back((t - c.on) / 0.32)).toFixed(3) + ")";
        c.line.setAttribute("x1", cx.toFixed(1)); c.line.setAttribute("y1", (top + h).toFixed(1)); c.line.setAttribute("x2", sx.toFixed(1)); c.line.setAttribute("y2", sy.toFixed(1));
        c.line.setAttribute("opacity", (vk * 0.9).toFixed(3)); c.dot.setAttribute("cx", sx.toFixed(1)); c.dot.setAttribute("cy", sy.toFixed(1)); c.dot.setAttribute("opacity", vk.toFixed(3));
      }
    }
    return { add, update, list };
  }

  /* ---------- script tokens with times: edge-tts merges "4 meter" / "85 persen" into one word, so line the
     script's own tokens up with the voice words (same rule as build_film.py) ---------- */
  const nrm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, "");
  function align(s) {
    if (s._tok) return s._tok;
    const toks = s.text.split(/\s+/).filter(Boolean), out = []; let j = 0;
    for (const w of s.words) {
      const want = nrm(w.w).length, from = j; let got = "";
      while (j < toks.length && (got.length < want || j === from)) { got += nrm(toks[j]); j++; }
      const n = j - from;
      for (let k = 0; k < n; k++) out.push({ txt: toks[from + k], s: w.start + (w.end - w.start) * k / n });
    }
    const last = s.words.length ? s.words[s.words.length - 1].end : s.start;
    while (j < toks.length) out.push({ txt: toks[j++], s: last });
    return (s._tok = out);
  }
  // cue("c2:panennya+0.1") -> seconds. "seg" = segment start, "seg:$" = its end, "seg:word#2" = 2nd time the word is said
  function cues(TM) {
    const by = {}; TM.segments.forEach((s) => { by[s.id] = s; });
    const misses = [];
    function cue(c, off) {
      if (c == null) return null;
      if (typeof c === "number") return c + (off || 0);
      let s = String(c).trim(), add = 0;
      const m = /([+-]\d*\.?\d+)$/.exec(s);
      if (m && m.index > 0) { add = parseFloat(m[1]); s = s.slice(0, m.index); }
      const i = s.indexOf(":"), id = i < 0 ? s : s.slice(0, i), wp = i < 0 ? "" : s.slice(i + 1), seg = by[id];
      if (!seg) { misses.push(String(c)); return add + (off || 0); }
      let t = seg.start;
      if (wp === "$") t = seg.end;
      else if (wp) {
        const parts = wp.split("#"), k = nrm(parts[0]), hits = align(seg).filter((x) => nrm(x.txt) === k), h = hits[(parseInt(parts[1], 10) || 1) - 1];
        if (h) t = h.s; else misses.push(String(c));
      }
      return t + add + (off || 0);
    }
    cue.misses = misses;
    return cue;
  }

  /* ---------- captions: phrases from the script text (keeps commas), max 6 words, spoken word yellow ---------- */
  // karaoke: false = no yellow spoken word (lele look). keys: words that get the soft orange box (class "kb")
  function Captions(host, segs, o) {
    o = Object.assign({ boxNumbers: true, maxWords: 6, karaoke: true, keys: null }, o || {});
    const KEYS = o.keys ? new Set(Array.from(o.keys, nrm)) : null;
    const CH = [];
    for (const s of segs) {
      const toks = align(s); let cur = [];
      toks.forEach((w, i) => {
        cur.push({ txt: w.txt, s: w.s });
        if (/[.,!?;:]$/.test(w.txt) || i === toks.length - 1) {
          if (cur.length > o.maxWords) { const parts = Math.ceil(cur.length / o.maxWords), size = Math.ceil(cur.length / parts); for (let p = 0; p < cur.length; p += size) CH.push(cur.slice(p, p + size)); }
          else CH.push(cur);
          cur = [];
        }
      });
    }
    const DUR = segs.length ? segs[segs.length - 1].end + 5 : 1e9;
    CH.forEach((c, i) => {
      const el = document.createElement("div"); el.className = "cl";
      // class "nb" (number box), not "num": a page's own ".num" rule would hide caption numbers
      c.spans = c.map((w) => { const sp = document.createElement("span");
        sp.className = "w" + (o.boxNumbers && /\d/.test(w.txt) ? " nb" : KEYS && KEYS.has(nrm(w.txt)) ? " kb" : ""); sp.textContent = w.txt; el.appendChild(sp); return sp; });
      host.appendChild(el); c.el = el; c.on = c[0].s - 0.08; c.off = i + 1 < CH.length ? CH[i + 1][0].s - 0.08 : DUR;
    });
    function update(t) {
      for (const c of CH) {
        const on = t >= c.on && t < c.off; c.el.style.display = on ? "block" : "none"; if (!on || !o.karaoke) continue;
        let k = -1; c.forEach((w, j) => { if (t >= w.s - 0.02) k = j; });
        c.spans.forEach((sp, j) => sp.classList.toggle("now", j === k));
      }
    }
    return { update, chunks: CH };
  }

  /* ---------- 3D bars that grow on cue ---------- */
  function bars(scene, c) {
    c = Object.assign({ w: 2.6, gap: 1.2, k: 0.35, color: 0x2f9e5e }, c);
    const g = new THREE.Group(); g.name = "bars"; g.position.set(c.x, 0, c.z); if (c.ry) g.rotation.y = c.ry; scene.add(g);
    const items = c.values.map((v, i) => { const m = part(g, baseBox(c.w, 1, c.w), bmat(c.color), 0, 0.02, i * (c.w + c.gap)); m.scale.y = 0.001; return { m, h: v * c.k }; });
    let line = null;
    if (c.line != null) { const L = (c.values.length - 1) * (c.w + c.gap); line = part(g, box(0.3, 0.3, L + c.w + 1.6), bmat(0xc8323e), 0, c.line * c.k, L / 2); }
    return { group: g, items, line,
      top: (i) => g.localToWorld(V(0, items[i].h + 0.4, i * (c.w + c.gap))),
      lineAt: () => g.localToWorld(V(0, c.line * c.k + 0.4, -c.w)),
      update(ks) { items.forEach((it, i) => { it.m.scale.y = Math.max(0.001, it.h * back(ks[i])); }); } };
  }

  /* ---------- view check (gem check): what stands between the camera and the subject ---------- */
  // Only with ?gemcheck in the URL. Steps the film's own renderAt(t) (render() does nothing, no GL needed) and casts
  // 9 x 8 rays a frame over the world below the header. D = distance to the look-at point (the subject). A frame is BAD on
  //   lens : a ray hits something closer than o.lens (2.5)                 -> the camera brushes a tree, truck or roof
  //   cover: >= o.cover (30%) of the middle rays hit something well in front of the subject (closer than
  //          min(0.72 D, D - 4))                                           -> a truck or a wall sits over the shot
  //   sweep: >= o.wipe (25%) of the middle rays hit something in front of the subject (closer than 0.95 D) that slides
  //          across the screen faster than o.sweep (2 frames a second), measured by moving the film 0.05 s on and
  //          projecting the same point again (camera move + turn + the thing's own motion) -> a wipe: a truck the
  //          camera passes close by, a roof flying back on
  // Options can be overridden in the URL (?gemcheck&cover=0.4). Instanced meshes (trees, bushes, rocks, goods) are taken
  // as static. Result -> <pre id="gemcheck"> (JSON, gem.py reads it).
  function check(at, dur, o) {
    if (!CHECK || !BOOT) return null;
    o = Object.assign({ step: 0.1, near: 0.72, gap: 4, cover: 0.3, lens: 2.5, sweep: 2.0, wipe: 0.25 }, o || {});
    const q = new URLSearchParams(location.search);
    Object.keys(o).forEach((k) => { if (q.has(k) && isFinite(parseFloat(q.get(k)))) o[k] = parseFloat(q.get(k)); });
    const t0 = performance.now(), scene = BOOT.scene, camera = BOOT.camera, skip = new Set(BOOT.noInk), H = 0.05;
    const rc = new THREE.Raycaster(), DBL = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), tmp = new THREE.Mesh(new THREE.BufferGeometry(), DBL);
    const SP = new THREE.Sphere(), BX = new THREE.Box3(), IM = new THREE.Matrix4(), hits = [];
    const nameOf = (ob) => { while (ob && !ob.name) ob = ob.parent; return ob ? ob.name : "object"; };
    const shown = (ob) => { for (let p = ob; p; p = p.parent) if (!p.visible) return false; return true; };
    const top = (m) => Object.keys(m).sort((a, b) => m[b] - m[a])[0] || "";
    const RAYS = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
      const x = -0.84 + i * 0.21, y = -0.84 + j * 0.175;                      // y <= 0.385: below the header band
      RAYS.push({ v: new THREE.Vector2(x, y), mid: Math.abs(x) < 0.65 && y > -0.67 && y < 0.33 });
    }
    const nMid = RAYS.filter((r) => r.mid).length, meshes = [], ims = [], inst = [], steps = Math.floor(dur / o.step + 1e-6);
    at(0); scene.updateMatrixWorld(true);
    scene.traverse((ob) => {
      if (!ob.isMesh || skip.has(ob)) return;
      if (!ob.geometry.boundingSphere) ob.geometry.computeBoundingSphere();
      if (!ob.geometry.boundingBox) ob.geometry.computeBoundingBox();
      if (!ob.isInstancedMesh) { meshes.push(ob); return; }
      ims.push(ob);
      for (let k = 0; k < ob.count; k++) {
        const m = new THREE.Matrix4(); ob.getMatrixAt(k, m); m.premultiply(ob.matrixWorld);
        inst.push({ ob, m, s: ob.geometry.boundingSphere.clone().applyMatrix4(m) });
      }
    });
    const out = [];
    for (let n = 0; n <= steps; n++) {
      const t = Math.min(dur, n * o.step);
      at(t); scene.updateMatrixWorld(true);
      const cam = camera.position, D = camera.userData.target ? cam.distanceTo(camera.userData.target) : 50;
      const lim = Math.max(0, Math.min(D * o.near, D - o.gap)), far = Math.max(0.95 * D, o.lens), cand = [], vis = new Set(ims.filter(shown));
      for (const ob of meshes) {
        if (!shown(ob)) continue;
        BX.copy(ob.geometry.boundingBox).applyMatrix4(ob.matrixWorld); if (BX.max.y - BX.min.y < 0.15) continue;    // ground, roads, floors
        SP.copy(ob.geometry.boundingSphere).applyMatrix4(ob.matrixWorld); if (SP.center.distanceTo(cam) - SP.radius > far) continue;
        cand.push({ ob });
      }
      for (const it of inst) if (vis.has(it.ob) && it.s.center.distanceTo(cam) - it.s.radius <= far) cand.push(it);
      let mid = 0, lens = 999, lensWhat = "";
      const who = {}, fg = [];
      for (const r of RAYS) {
        rc.setFromCamera(r.v, camera); rc.near = 0; rc.far = far;
        let best = 999, bc = null, bp = null;
        for (const c of cand) {
          hits.length = 0;
          if (c.m) { tmp.geometry = c.ob.geometry; tmp.matrixWorld.copy(c.m); tmp.raycast(rc, hits); }
          else { const m0 = c.ob.material; c.ob.material = DBL; c.ob.raycast(rc, hits); c.ob.material = m0; }   // both faces: inside a tree counts
          for (const h of hits) if (h.distance < best) { best = h.distance; bc = c; bp = h.point; }
        }
        if (!bc) continue;
        const nm = nameOf(bc.ob);
        if (best < lens) { lens = best; lensWhat = nm; }
        if (!r.mid) continue;
        if (best < lim) { mid++; who[nm] = (who[nm] || 0) + 1; }
        // remember the point in the thing's own frame, to see where it is on screen 0.05 s later
        fg.push({ r, nm, c: bc, lp: bp.clone().applyMatrix4(IM.copy(bc.m || bc.ob.matrixWorld).invert()) });
      }
      const t2 = t + H <= dur ? t + H : t - H, whoW = {};
      let wipe = 0, slide = 0;
      if (fg.length) {
        at(t2); scene.updateMatrixWorld(true);
        for (const f of fg) {
          const p = f.lp.clone().applyMatrix4(f.c.m || f.c.ob.matrixWorld).project(camera);
          const fl = p.z > 1 ? 99 : Math.hypot((p.x - f.r.v.x) / 2, (p.y - f.r.v.y) / 2) / H;   // frames per second
          if (fl > o.sweep) { wipe++; whoW[f.nm] = (whoW[f.nm] || 0) + 1; slide = Math.max(slide, Math.min(fl, 99)); }
        }
      }
      const cover = mid / nMid, wf = wipe / nMid, kind = lens < o.lens ? "lens" : cover >= o.cover ? "cover" : wf >= o.wipe ? "sweep" : "";
      out.push({ t: +t.toFixed(2), cover: +cover.toFixed(2), wipe: +wf.toFixed(2), slide: +slide.toFixed(2), lens: +lens.toFixed(1), D: +D.toFixed(1),
        what: kind === "lens" ? lensWhat : kind === "sweep" ? top(whoW) : top(who), kind });
    }
    const bad = [];
    for (const f of out) {
      if (!f.kind) continue;
      const g = bad[bad.length - 1];
      if (g && f.t - g.to <= o.step * 1.5) {
        g.to = f.t; g.cover = Math.max(g.cover, f.cover); g.wipe = Math.max(g.wipe, f.wipe); g.slide = Math.max(g.slide, f.slide); g.lens = Math.min(g.lens, f.lens);
        g.w[f.what] = (g.w[f.what] || 0) + 1; g.k[f.kind] = (g.k[f.kind] || 0) + 1;
      } else bad.push({ from: f.t, to: f.t, cover: f.cover, wipe: f.wipe, slide: f.slide, lens: f.lens, w: { [f.what]: 1 }, k: { [f.kind]: 1 } });
    }
    bad.forEach((g) => { g.what = top(g.w); g.kind = top(g.k); delete g.w; delete g.k; });
    const res = { ok: bad.length === 0, frames: out.length, ms: Math.round(performance.now() - t0), rule: o, bad,
      series: out.map((f) => [f.t, f.cover, f.wipe, f.slide, f.lens, f.D, f.what]) };
    const pre = document.createElement("pre"); pre.id = "gemcheck"; pre.textContent = JSON.stringify(res); document.body.appendChild(pre);
    return res;
  }

  G.W3 = { boot, ribbon, uAtZ, distTo, scatter, forest, GREENS, shop, truck, person, pose, camPath, Tags, Captions, bars, setNight, LAMP,
    check, CHECK, cues, align, nrm, rng, ramp, back, clamp, lerpColor, mat, bmat, box, baseBox, part, V };
})(window);
