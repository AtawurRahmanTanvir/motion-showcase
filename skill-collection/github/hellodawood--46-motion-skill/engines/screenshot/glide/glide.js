/* glide: the captured screen as a page in 3D. WebGL2; every frame a pure function of F: seekFrame(F, N, span).
   The UI does real things while the camera drifts (an odometer locks on, the chart draws, cards lift into the focus
   band), then ONE strike lands the page flat and a new row mounts on a single frame. scene.js (your film folder):
     SCENE({ fps, floor: [centre, corner], pageRadius, camera: { foc, tilt, yaw, strike, from: {look, dist}, to: {look, dist},
             endScale, focusY }, lifts: { name: { up, h, th, down, lag, parent } }, cards: { name: radius },
             odometer: { piece, v0, steps, opts }, chart: { piece, F0, F1, keys }, mount: { piece, after }, hold })
   Look: everything is composited in the screenshot's own (sRGB) space, so pieces over the page reproduce the
   screenshot at rest; when the camera lands flat, textures switch to Lanczos-3 sampling widened to the pixel footprint
   (the filter image tools use), so the landed frame matches a Lanczos resize of the real screenshot.
   Shadows: cards cast a soft rounded-rect shadow, content (text, a chart, a row) casts its own blurred alpha; offset
   (0.05 h, 2 + 0.34 h), blur 3 + 0.45 h, h = height above what it falls on. */
(function () {
let SC; window.SCENE = s => { SC = s; };
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: false });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
const AN = gl.getExtension('EXT_texture_filter_anisotropic');
const rgb = c => { const m = c.match(/\d+(\.\d+)?/g); if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); return m.slice(0, 3).map(v => +v / 255); };
let GC, PJ, PM = {}, PQ, PD, PO, CB, ODO = null, CH = null, ODOC = null, ODOT = null, DOT = null;
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function prog(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); p.u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return p; }
function buildPrograms(fc, fe, NEAR_K = 100, FAR_K = 23, COC_MAX = 64) {
  const f3 = c => rgb(c).map(v => v.toFixed(5)).join(',');
  // depth of field for a long lens: blur px = K x |focus - d| / d (near 100, far 23), capped at 64
  const COMMON = `
uniform vec2 uRes; uniform float uFocus;
vec3 floorCol(vec2 fc){vec2 q=(fc/uRes-.5)*vec2(1.25,1.0);float k=smoothstep(.2,1.0,length(q));return mix(vec3(${f3(fc)}),vec3(${f3(fe)}),k);}
float coc(float d){return d<uFocus? min(${COC_MAX}.,${NEAR_K}.*(uFocus-d)/d) : -min(${COC_MAX}.,${FAR_K}.*(d-uFocus)/d);}
float rr(vec2 p,vec4 r,float rad){vec2 c=(r.xy+r.zw)*.5,h=(r.zw-r.xy)*.5-rad;vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.)-rad;}`;
  const VS_QUAD = `#version 300 es
in vec3 aP; in vec2 aUV; in vec2 aL; uniform vec3 uC,uR,uU,uFw; uniform float uF; uniform vec2 uRes; uniform vec2 uJit;
out vec2 vUV; out vec2 vL; out float vD;
void main(){vec3 d=aP-uC;float x=dot(d,uR),y=dot(d,uU),z=dot(d,uFw);vUV=aUV;vL=aL;vD=z;
 vec2 ndc=vec2(uF*x/(uRes.x*.5),uF*y/(uRes.y*.5))+uJit*2./uRes*z; gl_Position=vec4(ndc,z-8.,z);}`;
  // modes: 0 texture, 1 blurred-alpha shadow, 2 solid fill, 3 rounded-rect soft shadow, 4 hairline ring, 5 floor
  const FS_QUAD = `#version 300 es
precision highp float;` + COMMON + `
in vec2 vUV; in vec2 vL; in float vD; uniform sampler2D uT; uniform int uMode;
uniform vec4 uMask; uniform float uRad; uniform vec2 uBlurUV; uniform float uLod; uniform vec4 uCol; uniform float uAlpha; uniform float uSoft; uniform float uSharp;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float L3(float x){x=abs(x); if(x<1e-4) return 1.; if(x>=3.) return 0.; float px=3.14159265*x; return 3.*sin(px)*sin(px/3.)/(px*px);}
vec4 lanczos(sampler2D T, vec2 uv){ vec2 ts=vec2(textureSize(T,0)); vec2 p=uv*ts-.5; vec2 fx=dFdx(uv*ts), fy=dFdy(uv*ts);
 vec2 sc=vec2(max(1.,length(vec2(fx.x,fy.x))),max(1.,length(vec2(fx.y,fy.y)))); vec2 c0=floor(p); vec4 acc=vec4(0.); float ws=0.;
 for(int j=-3;j<=4;j++){ float wy=L3((c0.y+float(j)-p.y)/sc.y); if(wy==0.) continue;
  for(int i=-3;i<=4;i++){ vec2 q=c0+vec2(float(i),float(j)); float w=L3((q.x-p.x)/sc.x)*wy; acc+=w*texelFetch(T,ivec2(clamp(q,vec2(0.),ts-1.)),0); ws+=w;}}
 return acc/ws;}
void main(){vec4 c;
 if(uMode==0){c=texture(uT,vUV); if(uSharp>0.) c=mix(c,lanczos(uT,vUV),uSharp);}
 else if(uMode==1){float a=0.;const int N=16;for(int i=0;i<N;i++){float an=float(i)*2.39996;float r=sqrt((float(i)+.5)/float(N));vec2 q=vUV+vec2(cos(an),sin(an))*r*uBlurUV;
   float ins=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);a+=ins*textureLod(uT,clamp(q,0.,1.),uLod).a;}a/=float(N);c=vec4(0.,0.,0.,uCol.a*a);}
 else if(uMode==2){c=vec4(uCol.rgb*uCol.a,uCol.a);}
 else if(uMode==3){float s=rr(vL,uMask,uRad);float a=uCol.a*(1.-smoothstep(-uSoft*.5,uSoft,s));c=vec4(0.,0.,0.,a);}
 else if(uMode==4){float s=rr(vL,uMask,uRad);float aa=max(fwidth(s),.35);float a=(1.-smoothstep(-aa,aa,s))*smoothstep(-aa,aa,s+uSoft);c=vec4(uCol.rgb,1.)*a;}
 else {c=vec4(floorCol(gl_FragCoord.xy),1.);}
 if((uMode==0||uMode==2) && uMask.z>uMask.x){float s=rr(vL,uMask,uRad);float aa=max(fwidth(s),.35);c*=1.-smoothstep(-aa,aa,s);}
 vec3 fl=floorCol(gl_FragCoord.xy); float fog=.55*smoothstep(1.45*uFocus,3.2*uFocus,vD); c.rgb=mix(c.rgb,fl*c.a,fog);
 c*=uAlpha; o0=c; o1=vec4(coc(vD)*c.a,0.,0.,c.a);}`;
  const VS_FS = `#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0,1);}`;
  const FS_DOF = `#version 300 es
precision highp float;` + COMMON + `
in vec2 vUV; uniform sampler2D uS,uC; uniform float uW,uNo; out vec4 o;
void main(){vec2 px=1./uRes; float rc=texture(uC,vUV).r;
 float near=0.;for(int j=0;j<9;j++){vec2 o=vec2(float(j%3-1),float(j/3-1))*48.*px;near=max(near,textureLod(uC,vUV+o,5.).r);}
 float R=max(abs(rc),min(${COC_MAX}.,near*2.2)); vec4 sc=textureLod(uS,vUV,0.);
 if(R<.6||uNo>0.){o=vec4(sc.rgb*uW,uW);return;}
 float lod=log2(max(1.,R*.30)); vec3 acc=sc.rgb;float wsum=1.;const int N=40;
 for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*R;float an=float(i)*2.39996323;vec2 off=vec2(cos(an),sin(an))*r;
  vec2 uv=vUV+off*px; float tc=textureLod(uC,uv,0.).r; float w=smoothstep(r-6.,r+2.,abs(tc)); if(tc<rc) w=max(w,smoothstep(r-2.,r+.5,abs(rc)));
  acc+=textureLod(uS,uv,lod).rgb*w; wsum+=w;}
 o=vec4(acc/wsum*uW,uW);}`;
  const FS_OUT = `#version 300 es
precision highp float; in vec2 vUV; uniform sampler2D uA; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(uA,vUV).rgb;c+=(h(gl_FragCoord.xy)-.5)*.98/255.;o=vec4(c,1.);}`;
  PQ = prog(VS_QUAD, FS_QUAD); PD = prog(VS_FS, FS_DOF); PO = prog(VS_FS, FS_OUT);
}
function tex(w, h, ifmt, mip) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const L = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1; gl.texStorage2D(gl.TEXTURE_2D, L, ifmt, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
const tS = tex(W, H, gl.RGBA16F, true), tC = tex(W, H, gl.RGBA16F, true), tA = tex(W, H, gl.RGBA32F, false);
const fbS = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbS); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tS, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tC, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
const fbA = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tA, 0);
let vao, vb;
async function bmp(url) { const r = await fetch(url); if (!r.ok) throw new Error('missing ' + url); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); }
function upload(im, t) { if (!t) { t = tex(im.width, im.height, gl.RGBA8, true); if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 16); } else gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D); t.w = im.width; t.h = im.height; return t; }
async function load() {
  while (!SC) await new Promise(r => setTimeout(r, 10));
  PJ = await (await fetch('pieces/pieces.json')).json(); for (const p of PJ.pieces) PM[p.name] = p;
  GC = makeGlide(SC, PJ); window.GC = GC;
  const fl = SC.floor || ['#ECEAE6', '#E2DFDA']; buildPrograms(fl[0], fl[1]);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, 4 * 7 * 4, gl.DYNAMIC_DRAW);
  for (const [n, sz, off] of [['aP', 3, 0], ['aUV', 2, 12], ['aL', 2, 20]]) { const l = gl.getAttribLocation(PQ, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 28, off); }
  window.PAGE = upload(await bmp('pieces/base_empty.png'));
  for (const p of PJ.pieces) p.t = upload(await bmp('pieces/' + p.file));
  const L = window.SSLIB;
  if (SC.odometer) { const o = SC.odometer, p = PM[o.piece], g = {};
    for (const [c, gg] of Object.entries(p.number.glyphs || {})) { const im = new Image(); im.src = 'pieces/' + gg.file; await im.decode(); g[c] = im; }
    ODO = { ...o, odo: L.makeOdometer(p.number, o.v0, o.steps, o.opts || {}), glyphs: g, box: p.box };
    ODOC = document.createElement('canvas'); ODOC.width = Math.ceil((p.box[2] - p.box[0]) * PJ.scale); ODOC.height = Math.ceil((p.box[3] - p.box[1]) * PJ.scale); }
  if (SC.chart) { const p = PM[SC.chart.piece]; CH = { ...SC.chart, ch: L.makeChart(p.chart.path, { ...SC.chart, fps: GC.FPS }), box: p.box, stroke: p.chart.stroke };
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = CH.stroke; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill();
    DOT = upload(await createImageBitmap(c, { premultiplyAlpha: 'premultiply' })); }
  window.FPS = GC.FPS; window.LAST_FRAME = GC.NF - 1; window.ready = true;
}
const buf = new Float32Array(28); const UV = [[0, 0], [1, 0], [0, 1], [1, 1]]; let SHARP = 0;
function quad(Pw, Lc, o) { for (let i = 0; i < 4; i++) { buf.set(Pw[i], i * 7); buf[i * 7 + 3] = (o.uv || UV)[i][0]; buf[i * 7 + 4] = (o.uv || UV)[i][1]; buf[i * 7 + 5] = Lc[i][0]; buf[i * 7 + 6] = Lc[i][1]; }
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); const u = PQ.u;
  gl.uniform1i(u.uMode, o.mode || 0); gl.uniform4fv(u.uMask, o.mask || [0, 0, 0, 0]); gl.uniform1f(u.uRad, o.rad || 0); gl.uniform2fv(u.uBlurUV, o.blurUV || [0, 0]); gl.uniform1f(u.uLod, o.lod || 0);
  gl.uniform4fv(u.uCol, o.col || [1, 1, 1, 1]); gl.uniform1f(u.uAlpha, o.alpha ?? 1); gl.uniform1f(u.uSoft, o.soft || 0); gl.uniform1f(u.uSharp, SHARP);
  if (o.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
const rectL = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
function poseOf(n, t) { const p = PM[n], q = GC.LIFT[n], a = p.parent && !q ? { ...GC.lift(p.parent, t), extra: 0 } : GC.lift(n, t);
  const par = p.parent ? PM[p.parent] : p; return { cy: (par.box[1] + par.box[3]) / 2, z: a.z, th: a.th * Math.PI / 180, extra: a.extra, e: a.e }; }
function W3(pose, x, y, dz = 0) { const c = Math.cos(pose.th), s = Math.sin(pose.th), h = pose.extra + dz; return [x, pose.cy + (y - pose.cy) * c + h * s, pose.z - (y - pose.cy) * s + h * c]; }
function put(pose, tx, r, o = {}) { const L = rectL(...r); quad(L.map(([x, y]) => W3(pose, x, y)), L, { tex: tx, ...o }); }
function setCam(c) { CB = GC.basis(c); const u = PQ.u; gl.uniform3fv(u.uC, CB.C); gl.uniform3fv(u.uR, CB.R); gl.uniform3fv(u.uU, CB.U); gl.uniform3fv(u.uFw, CB.Fw); gl.uniform1f(u.uF, GC.FOC); gl.uniform2f(u.uRes, W, H); }
let CUR_F = 0;
function odoTex(t) {   // the number while it rolls, drawn with its real glyph sprites into a canvas texture
  const F = t * GC.FPS, x = ODOC.getContext('2d'), s = PJ.scale, b = ODO.box;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, ODOC.width, ODOC.height); x.setTransform(s, 0, 0, s, -b[0] * s, -b[1] * s);
  ODO.odo.draw(x, F, c => ODO.glyphs[c], b); ODOT = upload(ODOC, ODOT); return ODOT;
}
function drawScene(t, jit) {
  const c = GC.cam(t), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  SHARP = ss(.97, .998, c.u); const PW = PJ.W, PH = PJ.H, PR = SC.pageRadius ?? 16, F = t * GC.FPS;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbS); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
  const fc = rgb((SC.floor || ['#ECEAE6'])[0]); gl.clearBufferfv(gl.COLOR, 0, [...fc, 1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1]);
  gl.useProgram(PQ); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); setCam(c);
  gl.uniform1f(PQ.u.uFocus, c.u >= 1 ? c.D : GC.focusDepth(c)); gl.uniform2f(PQ.u.uJit, jit[0], jit[1]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const m = 9000; quad([[-m, -m, -.05], [PW + m, -m, -.05], [-m, PH + m, -.05], [PW + m, PH + m, -.05]], rectL(-m, -m, PW + m, PH + m), { mode: 5 });
  const pr = [0, 0, PW, PH];
  quad([[-260, -260, -.02], [PW + 260, -260, -.02], [-260, PH + 260, -.02], [PW + 260, PH + 260, -.02]], rectL(-260, -260 - 18, PW + 260, PH + 260 - 18), { mode: 3, mask: pr, rad: PR, col: [0, 0, 0, SC.pageShadow ?? .18], soft: 150 });
  quad([[0, 0, 0], [PW, 0, 0], [0, PH, 0], [PW, PH, 0]], rectL(0, 0, PW, PH), { tex: window.PAGE, mask: pr, rad: PR });
  const items = [];
  for (const p of PJ.pieces) {
    if (SC.mount && p.name === SC.mount.piece && CUR_F < GC.F_MOUNT) continue;     // not in the UI before its frame
    const pose = poseOf(p.name, t), [x0, y0, x1, y1] = p.box;
    const zc = p.parent ? poseOf(p.parent, t).z + .002 + pose.extra : pose.z + .001;
    const hgt = p.parent ? pose.extra : pose.z;
    if (hgt > .01) {
      const recv = p.parent ? { ...pose, extra: 0 } : { cy: pose.cy, z: 0, th: 0, extra: 0 };
      const ox = .05 * hgt, oy = 2 + .34 * hgt, bl = 3 + .45 * hgt, card = (SC.cards || {})[p.name];
      if (card !== undefined) { const g = bl * 1.6 + 20, L = rectL(x0 - g, y0 - g, x1 + g, y1 + g), Pw = L.map(([x, y]) => W3(recv, x + ox, y + oy, .02));
        items.push({ z: .02, draw: () => quad(Pw, L, { mode: 3, mask: [x0, y0, x1, y1], rad: card, col: [0, 0, 0, .22 * Math.min(1, hgt / 10)], soft: bl * 1.3 }) }); }
      else { const w = x1 - x0, h = y1 - y0, g = bl * 1.2, L = rectL(x0 - g, y0 - g, x1 + g, y1 + g), uv = [[-g / w, -g / h], [1 + g / w, -g / h], [-g / w, 1 + g / h], [1 + g / w, 1 + g / h]];
        const Pw = L.map(([x, y]) => W3(recv, x + ox, y + oy, .02)), lod = Math.max(0, Math.log2(Math.max(1, bl / 2.5)));
        items.push({ z: p.parent ? recv.z + .001 : .02, draw: () => quad(Pw, L, { mode: 1, tex: p.t, uv, blurUV: [bl / w, bl / h], lod, col: [0, 0, 0, .3 * Math.min(1, hgt / 8)] }) }); }
    }
    items.push({ z: zc, draw: () => {
      if (ODO && p.name === ODO.piece && F < ODO.odo.lastLand + .5) { put(pose, odoTex(t), p.box); return; }
      if (CH && p.name === CH.piece && F < CH.F1) { const hx = F < CH.F0 ? CH.ch.X0 : CH.ch.headX(F);
        put(pose, p.t, p.box, { mask: [p.box[0] - 2, p.box[1] - 2, hx, p.box[3] + 2] });
        const hy = CH.ch.yAt(hx), r = (CH.dot ?? 5); put(pose, DOT, [hx - r, hy - r, hx + r, hy + r]); return; }
      put(pose, p.t, p.box); } });
  }
  items.forEach((it, i) => it.i = i); items.sort((a, b) => (a.z - b.z) || (a.i - b.i)); for (const it of items) it.draw();
  if (SC.hairline) quad([[0, 0, .001], [PW, 0, .001], [0, PH, .001], [PW, PH, .001]], rectL(0, 0, PW, PH), { mode: 4, mask: pr, rad: PR, col: [...rgb(SC.hairline), 1], soft: 1 });
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, tS); gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D, tC); gl.generateMipmap(gl.TEXTURE_2D);
  return c.u >= 1 ? c.D : GC.focusDepth(c);
}
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// one sample is exact when nothing moves inside the shutter (camera, every lift, odometer, chart)
function stillAt(F, span) { const a = Math.max(0, (F - span / 2) / GC.FPS), b = (F + span / 2) / GC.FPS, ca = GC.cam(a), cb = GC.cam(b); let d = 0;
  for (const p of [[0, 0, 0], [PJ.W, 0, 0], [0, PJ.H, 0], [PJ.W, PJ.H, 0]]) { const A = GC.proj(ca, p), B = GC.proj(cb, p); d = Math.max(d, Math.hypot(A[0] - B[0], A[1] - B[1])); }
  for (const n in GC.LIFT) { const la = GC.lift(n, a), lb = GC.lift(n, b); d = Math.max(d, Math.abs(la.z - lb.z) * 3, Math.abs(la.extra - lb.extra) * 3); }
  if (ODO && a * GC.FPS < ODO.odo.lastLand + 1) d = 1; if (CH && a * GC.FPS < CH.F1 + 1 && b * GC.FPS > CH.F0 - 1) d = 1;
  return d < .002; }
window.seekFrame = async function (F, N = 16, span = .7, jitAmt = .5) {
  CUR_F = F;
  // the strike's first frames move up to ~150 px per frame: the shutter opens to 1.8 frames there (a bright element
  // leaves a continuous streak instead of strobing) and closes back to 0.7 over 14 frames. MEASURED: flash_scan 12.5
  // on the strike frame with a 0.7-1.0 shutter, 4.4 with this.
  const k = F - GC.TS * GC.FPS; if (k >= -1 && k < 14) { span = .7 + 1.1 * Math.min(1, 1 - k / 14); N = Math.max(N, 32); }
  if (stillAt(F, span)) N = 1;
  const c0 = GC.cam(F / GC.FPS), sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  jitAmt *= 1 - sst(.97, .998, c0.u);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let s = 0; s < N; s++) {
    const ts = Math.max(0, (F + (N > 1 ? (s / (N - 1) - .5) * span : 0)) / GC.FPS);
    const jit = N > 1 ? [(halton(s + 1, 2) - .5) * 2 * jitAmt, (halton(s + 1, 3) - .5) * 2 * jitAmt] : [0, 0];   // same pattern every frame: holds stay still
    const focus = drawScene(ts, jit);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbA); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(PD);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tC);
    gl.uniform1i(PD.u.uS, 0); gl.uniform1i(PD.u.uC, 1); gl.uniform2f(PD.u.uRes, W, H); gl.uniform1f(PD.u.uFocus, focus); gl.uniform1f(PD.u.uW, 1 / N); gl.uniform1f(PD.u.uNo, window.NODOF ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(PO); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.uniform1i(PO.u.uA, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  await new Promise(r => requestAnimationFrame(() => r())); gl.finish(); return N;
};
load().catch(e => { console.log('INIT ' + e.stack); window.initError = String(e); });
})();
