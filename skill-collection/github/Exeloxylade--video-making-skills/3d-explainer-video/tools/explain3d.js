/* explain3d.js - helpers for a continuous single-take 3D "how it works" explainer.
 * No deps beyond THREE (classic 0.149 build) + GSAP, both global. No addons.
 *
 * Everything is a PURE FUNCTION OF FILM TIME t. HyperFrames renders frames out of
 * order, so never use requestAnimationFrame / Date.now / Clock / unseeded random.
 *
 * What it gives you:
 *   EX.seeded(seed)                    -> deterministic rng (mulberry32)
 *   EX.camera(cam, keys)               -> build a paused GSAP timeline on a plain `cam`
 *                                         object {x,y,z,lx,ly,lz,fov}; seek it per frame.
 *   EX.applyCam(camera, cam)           -> copy cam -> THREE.PerspectiveCamera + lookAt.
 *   EX.Labels(camera, host, W, H)      -> DOM-overlay labels projected from 3D points
 *                                         each frame, with SVG leader lines.
 *   EX.explode(parts, t, cue, span, k) -> ease a group of parts out along their
 *                                         userData.explodeDir between cue..cue+span.
 *   EX.highlight(mesh, t, cue, span)   -> 0..1 pulse you can map to emissiveIntensity.
 *   EX.xray(mats, t, cue, span, to)    -> ease material opacity from 1 -> `to` (cutaway).
 *   EX.ramp(t, a, b)                   -> smooth 0..1 between times a and b (smoothstep).
 *   EX.flicker(t, speed, seed)         -> deterministic 0..1 noise for flame/heat.
 *
 * Label host markup (put inside a .clip host, labels are plain children = dynamic ok):
 *   <div id="labelHost" class="clip" data-start="0" data-duration="L">
 *     <svg id="leaders" ...></svg>        // leader lines drawn here
 *     <div id="labels"></div>             // label chips appended here
 *   </div>
 */
(function (global) {
  "use strict";

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smoothstep(e0, e1, x) {
    if (e1 === e0) return x < e0 ? 0 : 1;
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  // Build a paused GSAP timeline that tweens a plain cam object.
  // keys: [{ t, to:{x,y,z,lx,ly,lz,fov}, ease?, dur? }]  (absolute times, chained)
  function camera(cam, keys) {
    const tl = gsap.timeline({ paused: true });
    for (const k of keys) {
      tl.to(cam, Object.assign({ duration: k.dur != null ? k.dur : 1, ease: k.ease || "power2.inOut" }, k.to), k.t);
    }
    return tl;
  }

  function applyCam(camera, cam) {
    camera.position.set(cam.x, cam.y, cam.z);
    if (cam.fov != null) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    camera.lookAt(cam.lx || 0, cam.ly || 0, cam.lz || 0);
  }

  // Project a world point to screen pixels. Returns {x,y,visible}.
  function project(camera, v3, W, H) {
    const p = v3.clone().project(camera);
    const behind = p.z > 1; // behind camera / clipped far
    return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, visible: !behind };
  }

  // Labels: anchor each label to a 3D point (THREE.Object3D or Vector3) and draw a
  // leader line + a text chip at a fixed screen-space offset from the anchor.
  function Labels(camera, opts) {
    opts = opts || {};
    const W = opts.W || 1920, H = opts.H || 1080;
    const svg = opts.leaders;          // <svg> element for leader lines
    const box = opts.labels;           // <div> container for chips
    const items = [];
    const SVGNS = "http://www.w3.org/2000/svg";

    function add(cfg) {
      // cfg: { text, color, anchor:Object3D|Vector3, dx, dy, cueOn, cueOff }
      const chip = document.createElement("div");
      chip.className = "exlabel";
      chip.textContent = cfg.text;
      chip.style.position = "absolute";
      chip.style.borderLeft = "4px solid " + (cfg.color || "#4de1ff");
      box.appendChild(chip);
      const line = document.createElementNS(SVGNS, "path");
      line.setAttribute("stroke", cfg.color || "#4de1ff");
      line.setAttribute("stroke-width", "3");
      line.setAttribute("fill", "none");
      svg.appendChild(line);
      const dot = document.createElementNS(SVGNS, "circle");
      dot.setAttribute("r", "6");
      dot.setAttribute("fill", cfg.color || "#4de1ff");
      svg.appendChild(dot);
      const it = Object.assign({ chip, line, dot, dx: cfg.dx || 180, dy: cfg.dy || -140,
        cueOn: cfg.cueOn || 0, cueOff: cfg.cueOff != null ? cfg.cueOff : 1e9 }, cfg);
      items.push(it);
      return it;
    }

    function worldPos(anchor) {
      if (anchor.isVector3) return anchor.clone();
      const v = new THREE.Vector3();
      anchor.getWorldPosition(v);
      return v;
    }

    // call every frame with film time t
    function update(t) {
      for (const it of items) {
        const vis = t >= it.cueOn && t <= it.cueOff;
        const fade = vis ? smoothstep(it.cueOn, it.cueOn + 0.35, t) *
                           (it.cueOff > 1e8 ? 1 : (1 - smoothstep(it.cueOff - 0.3, it.cueOff, t))) : 0;
        const sp = project(camera, worldPos(it.anchor), W, H);
        if (!sp.visible || fade <= 0.001) {
          it.chip.style.opacity = "0";
          it.line.setAttribute("opacity", "0");
          it.dot.setAttribute("opacity", "0");
          continue;
        }
        let lx = sp.x + it.dx, ly = sp.y + it.dy;
        // clamp chip onto screen so it never slides out of frame near the camera
        const cw = it.chip.offsetWidth || 220, ch = it.chip.offsetHeight || 46, M = 40;
        lx = Math.max(M, Math.min(W - cw - M, lx));
        ly = Math.max(M, Math.min(H - ch - M, ly));
        it.chip.style.left = lx + "px";
        it.chip.style.top = ly + "px";
        it.chip.style.opacity = String(fade);
        it.chip.style.transform = "translateY(" + (8 * (1 - fade)) + "px)";
        // leader: from anchor dot, elbow, to the chip edge
        const chipEdgeX = it.dx >= 0 ? lx : lx + it.chip.offsetWidth;
        const chipEdgeY = ly + it.chip.offsetHeight / 2;
        it.line.setAttribute("d", "M " + sp.x + " " + sp.y + " L " + (sp.x + it.dx * 0.5) + " " + chipEdgeY + " L " + chipEdgeX + " " + chipEdgeY);
        it.line.setAttribute("opacity", String(fade * 0.9));
        it.dot.setAttribute("cx", sp.x);
        it.dot.setAttribute("cy", sp.y);
        it.dot.setAttribute("opacity", String(fade));
      }
    }

    return { add, update, items };
  }

  // Ease parts outward along userData.explodeDir between cue..cue+span (and back if told).
  // parts: array of Object3D each with userData.base (Vector3) + userData.explodeDir (Vector3).
  function explode(parts, t, cue, span, amount) {
    const f = smoothstep(cue, cue + span, t);
    for (const p of parts) {
      const b = p.userData.base, d = p.userData.explodeDir;
      p.position.set(b.x + d.x * amount * f, b.y + d.y * amount * f, b.z + d.z * amount * f);
    }
    return f;
  }

  // A highlight pulse (0..1) that rises on cue and decays - map to emissiveIntensity.
  function highlight(t, cue, span) {
    if (t < cue) return 0;
    span = span || 1.2;
    return Math.exp(-(t - cue) / span);
  }

  // X-ray / cutaway: ease material opacity 1 -> `to` across cue..cue+span.
  function xray(mats, t, cue, span, to) {
    const f = smoothstep(cue, cue + span, t);
    const o = 1 - (1 - to) * f;
    for (const m of mats) { m.transparent = true; m.opacity = o; }
    return f;
  }

  function flicker(t, speed, seed) {
    // sum of sines = deterministic pseudo-noise
    const s = seed || 1;
    return 0.5 + 0.5 * (0.6 * Math.sin(t * speed + s) + 0.4 * Math.sin(t * speed * 1.7 + s * 2.3)) ;
  }

  global.EX = {
    seeded: mulberry32,
    ramp: function (t, a, b) { return smoothstep(a, b, t); },
    camera, applyCam, project, Labels, explode, highlight, xray, flicker,
  };
})(window);
