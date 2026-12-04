/* explode: exploded view of a captured screen. WebGL2; seekFrame(F, N, span) is a pure function of F.
   Drawn at 2x (3840x2160) with 4x MSAA, subframes averaged in a float buffer for motion blur, then Lanczos-3 down to
   1920x1080. World = base px: x right, y down, z up off the screen (toward the camera at rest).
   scene.js: SCENE({ fps, foc, restScale, exploded: {pitch, yaw, scale, sx, sy, pz}, drift: {yaw, pitch, zoom},
     beats: { tilt, lift0, liftDt, sub0, subDt, beat, slamN }, floor: [a, b], plateRadii, slabs: [{ id, piece, rect, radii,
     z, subs: [piece names], content }], subZ: { name: z }, subOrder: [...], subWith: { name: name } })
   A slab is a card that lifts with walls (thickness 11) and a rim light; a "content" slab has no card of its own (a
   number, a chart): only its pieces lift, and they stay LOW (lifted high, text floats as ghost text over the floor).
   Every frame: one sample when nothing changes inside the shutter (stateKey), else enough that the fastest tracked
   point's copies sit <= 0.5 px apart (up to 192 samples).
   contentShadow (default .2): the alpha of a lifted text/chart's own blurred shadow. On a dark UI a strong one (.7) is
   invisible-ish; on a LIGHT UI it reads as a ghost copy of the text under it (TESTED on the light demo at .45). */
(function () {
let SC; window.SCENE = s => { SC = s; };
const W = 1920, H = 1080, SSF = 2, IW = W * SSF, IH = H * SSF;
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
const AN = gl.getExtension('EXT_texture_filter_anisotropic');
const LIGHT = [-.36, -.93], SHOFF = [.08, .13];   // light from the back-left (for rims); shadows fall front-right
let TL, PJ, PM = {}, TX = {}, SL = [], FA, FB;
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function prog(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); p.u[a.name] = gl.getUniformLocation(p, a.name); } return p; }
const VS = `#version 300 es
in vec3 aP; in vec3 aN;
uniform vec3 uPivA, uPivB; uniform vec2 uYawA, uYawB, uPitA, uPitB, uScrA, uScrB, uRes; uniform float uDA, uDB, uFoc, uMixW;
out vec3 vW; out vec3 vN;
vec4 clipOf(vec3 P, vec3 piv, vec2 yw, vec2 pt, vec2 scr, float D){ vec3 q=P-piv;
 float x1=q.x*yw.x-q.y*yw.y, y1=q.x*yw.y+q.y*yw.x, z1=q.z; float y2=y1*pt.x-z1*pt.y, z2=y1*pt.y+z1*pt.x; float d=D-z2;
 return vec4((2.*scr.x/uRes.x-1.)*d+2.*uFoc*x1/uRes.x, (1.-2.*scr.y/uRes.y)*d-2.*uFoc*y2/uRes.y, 0., d); }
void main(){ vec4 a=clipOf(vec3(aP.xy,0.), uPivA, uYawA, uPitA, uScrA, uDA); vec4 b=clipOf(aP, uPivB, uYawB, uPitB, uScrB, uDB);
 gl_Position=mix(a,b,uMixW); vW=aP; vN=aN; }`;
const FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; out vec4 o;
uniform int uMode; uniform sampler2D uT; uniform vec2 uTS; uniform vec4 uTR;
uniform vec4 uRect, uRad; uniform float uMask, uRim, uRimW, uAlpha, uBlur, uLod; uniform vec2 uOff, uLight; uniform vec3 uCol;
uniform vec4 uClip, uClipRad; uniform float uClipOn;
float sdR(vec2 p, vec4 R, vec4 rad){ vec2 c=(R.xy+R.zw)*.5, h=(R.zw-R.xy)*.5; vec2 q=p-c; float r= q.x>0. ? (q.y>0.?rad.z:rad.y) : (q.y>0.?rad.w:rad.x);
 vec2 a=abs(q)-h+r; return min(max(a.x,a.y),0.)+length(max(a,0.))-r; }
float clipCov(vec2 p){ if(uClipOn<.5) return 1.; float s=sdR(p,uClip,uClipRad); float aa=max(fwidth(s),1e-4); return clamp(.5-s/aa,0.,1.); }
vec4 cubic(vec2 uv){ vec2 sp=uv*uTS, t1=floor(sp-.5)+.5, f=sp-t1;
 vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f);
 vec2 w12=w1+w2, t12=(t1+w2/w12)/uTS, t0=(t1-1.)/uTS, t3=(t1+2.)/uTS;
 return (textureLod(uT,vec2(t0.x,t0.y),0.)*w0.x+textureLod(uT,vec2(t12.x,t0.y),0.)*w12.x+textureLod(uT,vec2(t3.x,t0.y),0.)*w3.x)*w0.y
       +(textureLod(uT,vec2(t0.x,t12.y),0.)*w0.x+textureLod(uT,vec2(t12.x,t12.y),0.)*w12.x+textureLod(uT,vec2(t3.x,t12.y),0.)*w3.x)*w12.y
       +(textureLod(uT,vec2(t0.x,t3.y),0.)*w0.x+textureLod(uT,vec2(t12.x,t3.y),0.)*w12.x+textureLod(uT,vec2(t3.x,t3.y),0.)*w3.x)*w3.y; }
// Catmull-Rom when a texel covers >= 1 output px (crisp text at rest), trilinear + 16x anisotropic when minified
vec4 samp(vec2 uv){ vec2 dx=dFdx(uv), dy=dFdy(uv); float fp=max(length(dx*uTS),length(dy*uTS));
 vec4 a=cubic(uv), b=textureGrad(uT,uv,dx,dy); float w=smoothstep(.85,1.35,fp); vec4 c=mix(a,b,w); c.a=clamp(c.a,0.,1.); c.rgb=clamp(c.rgb,0.,c.a); return c; }
void main(){
 if(uMode==0){ vec4 c=samp((vW.xy-uTR.xy)/uTR.zw);
  if(uMask>0.){ float s=sdR(vW.xy,uRect,uRad); float aa=max(fwidth(s),1e-4); float cov=clamp(.5-s/aa,0.,1.); c*=cov;
   if(uRim>0.){ float e=.5; vec2 g=vec2(sdR(vW.xy+vec2(e,0.),uRect,uRad)-sdR(vW.xy-vec2(e,0.),uRect,uRad), sdR(vW.xy+vec2(0.,e),uRect,uRad)-sdR(vW.xy-vec2(0.,e),uRect,uRad));
    g/=max(length(g),1e-5); float lit=.28+.72*max(0.,dot(g,uLight)); float rim=clamp(1.+s/(aa*uRimW),0.,1.); c.rgb+=vec3(uRim*lit*rim*cov); } }
  o=c*uAlpha; return; }
 if(uMode==1){ float s=sdR(vW.xy-uOff,uRect,uRad); float a=.5-.5*tanh(1.6*s/uBlur); o=vec4(0.,0.,0.,a*uAlpha*clipCov(vW.xy)); return; }
 if(uMode==2){ vec2 uv=(vW.xy-uOff-uTR.xy)/uTR.zw; float a=0.;
  for(int i=0;i<16;i++){ float an=float(i)*2.39996; float r=sqrt((float(i)+.5)/16.)*uBlur; a+=textureLod(uT,uv+vec2(cos(an),sin(an))*r/uTR.zw,uLod).a; }
  o=vec4(0.,0.,0.,a/16.*uAlpha*clipCov(vW.xy)); return; }
 float l=max(0.,dot(vN.xy,normalize(vec2(-.30,1.)))); float top=pow(1.-vN.z,6.); vec3 c=uCol*(.82+.55*l)+vec3(.05)*top; o=vec4(c*uAlpha,uAlpha); }`;
const VSQ = `#version 300 es
out vec2 vUV; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUV=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const FS_FLOOR = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform vec3 uA, uB;
void main(){ vec2 q=(vUV-vec2(.5,.46))*vec2(1.,.62); float k=smoothstep(.0,.62,length(q)); o=vec4(mix(uA,uB,k),1.); }`;
const FS_ACC = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uS; uniform float uW; void main(){ o=vec4(texture(uS,vUV).rgb*uW,uW); }`;
const FS_OUT = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uA; uniform ivec2 uIn;
float lz(float x){ x=abs(x); if(x<1e-5) return 1.; if(x>=3.) return 0.; float p=3.14159265*x; return 3.*sin(p)*sin(p/3.)/(p*p); }
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec3 acc=vec3(0.); float ws=0.;
 for(int j=-5;j<=6;j++){ float wy=lz((float(j)-.5)*.5); for(int i=-5;i<=6;i++){ float w=lz((float(i)-.5)*.5)*wy; acc+=texelFetch(uA,clamp(2*p+ivec2(i,j),ivec2(0),uIn-1),0).rgb*w; ws+=w; } }
 vec3 c=acc/ws; c+=(h(gl_FragCoord.xy)-.5)*(.98/255.); o=vec4(c,1.); }`;
const PQ = prog(VS, FS), PFL = prog(VSQ, FS_FLOOR), PAC = prog(VSQ, FS_ACC), POUT = prog(VSQ, FS_OUT);
function texT(w, h, ifmt, fmt, type) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
const SAMPLES = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
const rbMS = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rbMS); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, gl.RGBA8, IW, IH);
const fbMS = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbMS); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rbMS);
const tScene = texT(IW, IH, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
const fbScene = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbScene); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tScene, 0);
const tAcc = texT(IW, IH, gl.RGBA32F, gl.RGBA, gl.FLOAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
const fbAcc = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbAcc); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tAcc, 0);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, 6 * 4 * 4000, gl.DYNAMIC_DRAW);
const LP = gl.getAttribLocation(PQ, 'aP'), LN = gl.getAttribLocation(PQ, 'aN');
gl.enableVertexAttribArray(LP); gl.vertexAttribPointer(LP, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(LN); gl.vertexAttribPointer(LN, 3, gl.FLOAT, false, 24, 12);
const drawTris = (arr, mode = gl.TRIANGLES) => { gl.bufferSubData(gl.ARRAY_BUFFER, 0, arr); gl.drawArrays(mode, 0, arr.length / 6); };
const rectVerts = (x0, y0, x1, y1, z) => new Float32Array([x0, y0, z, 0, 0, 0, x1, y0, z, 0, 0, 0, x0, y1, z, 0, 0, 0, x1, y1, z, 0, 0, 0]);
function outline(r, rad) { const [x0, y0, x1, y1] = r, [tl, tr, br, bl] = rad, pts = [];
  const arc = (cx, cy, rr, a0) => { if (rr <= 0) { pts.push([cx, cy, Math.cos(a0 + Math.PI / 4), Math.sin(a0 + Math.PI / 4), true]); return; } for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * Math.PI / 2; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), Math.cos(a), Math.sin(a)]); } };
  arc(x0 + tl, y0 + tl, tl, Math.PI); if (tl <= 0) pts[pts.length - 1].splice(0, 2, x0, y0);
  arc(x1 - tr, y0 + tr, tr, -Math.PI / 2); if (tr <= 0) pts[pts.length - 1].splice(0, 2, x1, y0);
  arc(x1 - br, y1 - br, br, 0); if (br <= 0) pts[pts.length - 1].splice(0, 2, x1, y1);
  arc(x0 + bl, y1 - bl, bl, Math.PI / 2); if (bl <= 0) pts[pts.length - 1].splice(0, 2, x0, y1); return pts; }
function wallVerts(r, rad, zTop, th) { const p = outline(r, rad), out = [];
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const L = Math.hypot(nx, ny); if (L < 1e-6) continue; nx /= L; ny /= L;
    const na = (a[4] || L > 8) ? [nx, ny] : [a[2], a[3]], nb = (b[4] || L > 8) ? [nx, ny] : [b[2], b[3]];
    out.push(a[0], a[1], zTop, na[0], na[1], 0, b[0], b[1], zTop, nb[0], nb[1], 0, a[0], a[1], zTop - th, na[0], na[1], 1, b[0], b[1], zTop, nb[0], nb[1], 0, b[0], b[1], zTop - th, nb[0], nb[1], 1, a[0], a[1], zTop - th, na[0], na[1], 1); }
  return new Float32Array(out); }
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('missing ' + src)); i.src = src; });
function upload(src) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 16); t.w = src.width; t.h = src.height; return t; }
const rgb = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255) : c.match(/\d+(\.\d+)?/g).slice(0, 3).map(v => +v / 255);
async function load() {
  while (!SC) await new Promise(r => setTimeout(r, 10));
  PJ = await (await fetch('pieces/pieces.json')).json(); for (const p of PJ.pieces) PM[p.name] = p;
  TL = makeExplode(SC, PJ); window.TL = TL;
  FA = rgb((SC.floor || ['#F6F6F5'])[0]); FB = rgb((SC.floor || ['#F6F6F5', '#ECECEA'])[1]);
  // the plate = the screen with every slab and lifted piece taken off (base_empty + every piece that stays flat)
  const used = new Set(SC.slabs.flatMap(s => [s.piece, ...(s.subs || [])]).filter(Boolean));
  const empty = await loadImg('pieces/base_empty.png'), S = PJ.scale, c = document.createElement('canvas'); c.width = empty.width; c.height = empty.height;
  const x = c.getContext('2d'); x.drawImage(empty, 0, 0);
  for (const p of PJ.pieces) { if (used.has(p.name)) continue; const im = await loadImg('pieces/' + p.file); x.drawImage(im, p.box[0] * S, p.box[1] * S, (p.box[2] - p.box[0]) * S, (p.box[3] - p.box[1]) * S); }
  TX._plate = upload(c);
  // a slab is a solid card: its piece is drawn over the page colour (a sidebar or a header cut from the DOM is often
  // see-through, and a see-through slab shows its own walls and shadow through its face as a grey block)
  const slabPieces = new Set(SC.slabs.filter(s => s.piece && !s.content).map(s => s.piece));
  for (const n of used) { const im = await loadImg('pieces/' + PM[n].file);
    if (!slabPieces.has(n)) { TX[n] = upload(im); continue; }
    const cc = document.createElement('canvas'); cc.width = im.width; cc.height = im.height; const y = cc.getContext('2d');
    y.fillStyle = SC.slabFill || PJ.bg; y.fillRect(0, 0, cc.width, cc.height); y.drawImage(im, 0, 0); TX[n] = upload(cc); }
  const union = ns => ns.map(n => PM[n].box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  SL = SC.slabs.map(s => ({ ...s, rect: s.rect || (s.piece ? PM[s.piece].box : union(s.subs)), radii: s.radii || [0, 0, 0, 0], subs: s.subs || [] }));
  window.FPS = TL.FPS; window.LAST_FRAME = TL.NF - 1; window.ready = true;
}
const TH_PLATE = 20, TH_SLAB = 11;
function setCam(p) { const u = PQ.u;
  for (const [K, c] of [['A', p.R], ['B', p.E]]) { const y = c.yaw * TL.D2R, q = c.pitch * TL.D2R;
    gl.uniform3f(u['uPiv' + K], c.px, c.py, c.pz); gl.uniform2f(u['uYaw' + K], Math.cos(y), Math.sin(y)); gl.uniform2f(u['uPit' + K], Math.cos(q), Math.sin(q)); gl.uniform2f(u['uScr' + K], c.sx, c.sy); gl.uniform1f(u['uD' + K], TL.FOC / c.scale); }
  gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uFoc, TL.FOC); gl.uniform1f(u.uMixW, p.w); }
function U(o) { const u = PQ.u; gl.uniform1i(u.uMode, o.mode); gl.uniform1f(u.uAlpha, o.alpha ?? 1);
  if (o.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(u.uT, 0); gl.uniform2f(u.uTS, o.tex.w, o.tex.h); }
  if (o.tr) gl.uniform4f(u.uTR, o.tr[0], o.tr[1], o.tr[2] - o.tr[0], o.tr[3] - o.tr[1]);
  if (o.rect) gl.uniform4fv(u.uRect, o.rect); if (o.rad) gl.uniform4fv(u.uRad, o.rad);
  gl.uniform1f(u.uMask, o.mask ? 1 : 0); gl.uniform1f(u.uRim, o.rim || 0); gl.uniform1f(u.uRimW, o.rimW || 2.6); gl.uniform1f(u.uBlur, o.blur || 1); gl.uniform1f(u.uLod, o.lod || 0);
  gl.uniform2fv(u.uOff, o.off || [0, 0]); gl.uniform2fv(u.uLight, LIGHT); gl.uniform3fv(u.uCol, o.col || [0, 0, 0]);
  gl.uniform1f(u.uClipOn, o.clip ? 1 : 0); if (o.clip) { gl.uniform4fv(u.uClip, o.clip); gl.uniform4fv(u.uClipRad, o.clipRad || [0, 0, 0, 0]); } }
const exp = (r, m) => [r[0] - m, r[1] - m, r[2] + m, r[3] + m];
function drawScene(t) {
  const p = TL.pose(t), w = p.w, PR = [0, 0, PJ.W, PJ.H], PRAD = SC.plateRadii || [14, 14, 14, 14];
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbMS); gl.viewport(0, 0, IW, IH); gl.disable(gl.BLEND);
  gl.useProgram(PFL); gl.uniform3f(PFL.u.uA, ...FA); gl.uniform3f(PFL.u.uB, ...FB); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(PQ); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); setCam(p);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const wallA = TL.s5(0, .12, w), rimS = .2 * TL.s5(0, .4, w), gap = 10 + 150 * w, zf = -TH_PLATE - gap;
  U({ mode: 1, rect: PR, rad: PRAD, off: [SHOFF[0] * gap * .8, 8 + SHOFF[1] * gap * .8], blur: 24 + .32 * gap, alpha: .14 + .06 * w }); drawTris(rectVerts(...exp(PR, 400), zf), gl.TRIANGLE_STRIP);
  U({ mode: 1, rect: PR, rad: PRAD, off: [0, 3 + .05 * gap], blur: 5 + .06 * gap, alpha: .08 * (1 - .6 * w) }); drawTris(rectVerts(...exp(PR, 60), zf), gl.TRIANGLE_STRIP);
  if (wallA > 0) { U({ mode: 3, col: SC.wall || [.86, .85, .83], alpha: wallA }); drawTris(wallVerts(PR, PRAD, 0, TH_PLATE)); }
  U({ mode: 0, tex: TX._plate, tr: PR, rect: PR, rad: PRAD, mask: true, rim: rimS * .8 }); drawTris(rectVerts(...exp(PR, 2), 0), gl.TRIANGLE_STRIP);
  const items = [];
  const cutout = (key, zz, zs, h, surf) => { const box = PM[key].box;
    if (h > .05) items.push({ z: zs + .02, f: () => { const bl = 2 + .22 * h;
      U({ mode: 2, tex: TX[key], tr: box, off: [SHOFF[0] * h, SHOFF[1] * h], blur: bl, lod: Math.max(0, Math.log2(bl / 1.6)), alpha: (SC.contentShadow ?? .2) * TL.s5(0, 10, h), clip: surf[0], clipRad: surf[1] });
      drawTris(rectVerts(...exp(box, bl + 12 + Math.abs(SHOFF[1] * h)), zs + .02), gl.TRIANGLE_STRIP); } });
    items.push({ z: zz + .03, f: () => { U({ mode: 0, tex: TX[key], tr: box }); drawTris(rectVerts(...box, zz), gl.TRIANGLE_STRIP); } }); };
  for (const s of SL) {
    const zg = TL.layerH(s.id, t), z = TL.layerZ(s.id, t), r = s.rect, gz = Math.max(0, z - TH_SLAB);
    if (s.content) { for (const k of s.subs) cutout(k, zg + TL.subH(k, t), 0, z + TL.subZ(k, t), [PR, PRAD]); continue; }
    if (z > .05) items.push({ z: .01, f: () => { const k = TL.s5(0, 18, z);
      U({ mode: 1, rect: r, rad: s.radii.map(v => Math.max(v, 6)), off: [SHOFF[0] * gz, SHOFF[1] * gz], blur: 3 + .30 * gz, alpha: .32 * k, clip: PR, clipRad: PRAD });
      drawTris(rectVerts(...exp(r, 30 + .9 * gz + Math.abs(SHOFF[1] * gz)), .01), gl.TRIANGLE_STRIP);
      U({ mode: 1, rect: r, rad: s.radii, off: [SHOFF[0] * gz * .3, SHOFF[1] * gz * .3], blur: 2 + .06 * gz, alpha: .2 * k * (1 - TL.s5(20, 160, gz)), clip: PR, clipRad: PRAD });
      drawTris(rectVerts(...exp(r, 24), .012), gl.TRIANGLE_STRIP); } });
    items.push({ z: zg, f: () => { const la = TL.s5(0, 6, z) * wallA;
      if (la > 0) { U({ mode: 3, col: SC.wall || [.86, .85, .83], alpha: la }); drawTris(wallVerts(r, s.radii, zg, TH_SLAB)); }
      U({ mode: 0, tex: TX[s.piece], tr: PM[s.piece].box, rect: r, rad: s.radii, mask: true, rim: rimS * TL.s5(0, 20, z) }); drawTris(rectVerts(...exp(r, 2), zg), gl.TRIANGLE_STRIP); } });
    for (const k of s.subs) cutout(k, zg + TL.subH(k, t), zg, TL.subZ(k, t), [r, s.radii]);
  }
  items.forEach((it, i) => it.i = i); items.sort((a, b) => a.z - b.z || a.i - b.i); for (const it of items) it.f();
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbMS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbScene); gl.blitFramebuffer(0, 0, IW, IH, 0, 0, IW, IH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
}
function trackPts(t) { const P = [], add = (r, z) => { for (const [x, y] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]]) P.push(TL.project(t, x, y, z)); };
  add([0, 0, PJ.W, PJ.H], 0); for (const s of SL) { const z = TL.layerH(s.id, t); add(s.rect, z); for (const k of s.subs) add(PM[k].box, z + TL.subH(k, t)); } return P; }
window.blurLen = (F, span = .5) => { let L = 0, prev = trackPts(Math.max(0, (F - span / 2) / TL.FPS));
  for (let i = 1; i <= 8; i++) { const cur = trackPts(Math.max(0, (F + (i / 8 - .5) * span) / TL.FPS)); let m = 0; for (let j = 0; j < cur.length; j++) m = Math.max(m, Math.hypot(cur[j][0] - prev[j][0], cur[j][1] - prev[j][1])); L += m; prev = cur; }
  return L; };
window.seekFrame = async function (F, N = 16, span = .5) {
  const t = F / TL.FPS;
  if (TL.stateKey(t - span / 2 / TL.FPS) === TL.stateKey(t + span / 2 / TL.FPS)) N = 1;
  else N = Math.min(192, Math.max(N, Math.ceil(window.blurLen(F, span) / .5) + 1));
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbAcc); gl.viewport(0, 0, IW, IH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (let s = 0; s < N; s++) { drawScene(Math.max(0, (F + (N > 1 ? (s / (N - 1) - .5) * span : 0)) / TL.FPS));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbAcc); gl.viewport(0, 0, IW, IH); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(PAC); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tScene); gl.uniform1i(PAC.u.uS, 0); gl.uniform1f(PAC.u.uW, 1 / N); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  gl.useProgram(POUT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tAcc); gl.uniform1i(POUT.u.uA, 0); gl.uniform2i(POUT.u.uIn, IW, IH); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.finish(); return N;
};
load().catch(e => { console.log('INIT ' + e.stack); window.initError = String(e); });
})();
