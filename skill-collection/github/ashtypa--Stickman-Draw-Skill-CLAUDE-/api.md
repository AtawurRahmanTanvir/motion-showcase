# Engine API cheat-sheet

A scene is ONE JS file exporting `meta`, `setup(ctx)`, `update(t, ctx)`. `update` is called with any time `t` (the renderer
seeks), so **animation must be a pure function of `t`** — no accumulating state, no `Math.random()` (use `ctx.rand(seed)`).

```js
export const meta = { width:1080, height:1920, fps:30, duration:12, background:'#8fd3ff', sunColor:'#fff4d6' };
export async function setup(ctx) { /* build sets, characters, camera keys, captions, sfx */ }
export function update(t, ctx) { /* pose characters, move props as a function of t */ }
```

## ctx
`THREE, scene, camera, renderer, meta, cam, captions, fx, Stickman, props, paint, look, lights{hemi,sun,rim}, add(obj), cast(name), mood(name), sfx, voice, set(name), only(...groups)`
plus easing helpers: `ease, tween, key, lerp, clamp, remap, rand`.

- `ctx.add(x)` – add a `Stickman` (auto-redrawn each frame) or any THREE.Object3D. `ctx.lights.sun.position.set(..)`.
- `ctx.set('office')` returns a Group; add props to it and `ctx.only(office)` to hide other sets — one file, many locations.
- `scene.fog = new THREE.Fog(color, near, far)` blends the ground into the horizon.

## Look: `ctx.mood()` (call first in `setup`)
`ctx.mood('office' | 'desert' | 'studio' | 'night', { sunPos:[x,y,z], look:{ bloom:0.5 } })` sets warm key + cool fill, then the grade
(saturation/contrast), **bloom** on highlights, a **purple black-lift** (shadows are lilac, never black), painterly **grain** and **vignette**.
Fine control: `ctx.look.set({ sat, con, bri, bloom, bloomBlur, grain, vignette, lift:['#2a1c5c',0.08] })`. `--look 0` at render time switches the pipeline off (faster stills).
`ctx.lightBeam({ from, to, w0, w1, color, opacity })` = additive god-ray shaft. `ctx.paint` = painterly texture generators (`brushed groundPaint facetedPine grainTile`).

## Easing / keyframes (`lib/ease.js`)
`key(t, [[0, 0], [1, 5, 'outBack'], [3, 2]])` → value (numbers or arrays). 3rd item = easing used to arrive at that key.
Easings: `linear in out inOut inCubic outCubic inOutCubic outBack outElastic outBounce step`.
`tween(t, t0, t1, a, b, ease)`; `rand(seed)` deterministic 0..1.

## Stickman (`lib/stickman.js`, cast sheet in `lib/characters.js`)
**Ready-made cast (transcribed from the reference frames):** `ctx.cast('boss'|'cowboy'|'critic'|'painter'|'elder', { …overrides })`.
Faces come with the preset (eyes/mouth) — call `expr()` / `pose()` only when the story needs a different face. Copy a preset to invent a character.
```js
const c = new ctx.Stickman({ outfit:'suit', outfitColor:'#1b2756', tie:'#ee5a2c', tieStyle:'stripes', gloss:0.6, accessories:['hairSlick'],
   skin:'#fbf1e0', skinShade:null, outline:'#17121f', limb:'#4f3f98', eyes:'lid', mouth:'frown', nose:'block', logo:true, seed:1, shadow:true, castShadow:true, reflect:0 });
ctx.add(c); c.at(x,y,z); c.face(-1); c.scale(1.2);
```
- Outfits: `none tee hoodie suit jacket shirt poncho` (`tie:null` = no tie; `tieStyle:'stripes'|'plain'`; `gloss` adds rim-light streaks; `logo:true` chest badge). Accessories: `hairSlick hairParted elderHair ears afro afroFringe beard visor mustache roundGlasses glasses sunglasses bowtie cowboyHat tophat cap beanie crown`
  (opts: `color`, `band`, `pom`; animate with `dx, dy` px and `rot` rad, e.g. a hat flying off — stay inside the 640×1100 canvas).
- Add your own: `Stickman.registerAccessory('name', (g, opts, spec) => {...})` drawn in head-local coords (0,0 = head centre, +y down);
  `Stickman.registerOutfit('name', (g, spec) => {...})` drawn in canvas coords (body spans x 234–406, y 385–630).
- **Pose**: `c.pose({ lean, bob, squash, headTilt, turn, lookX, lookY, blink, browY, browTilt, mouth, mouthOpen, eyes, legs:false, armL:{a,b}, armR:{a,b}, legL, legR })`
  Arm `a` = shoulder angle (0 down, 90 horizontal-out, 180 up), `b` = elbow bend (positive folds up/out, negative folds inward).
- **Expressions**: `c.expr('smug'|'deadpan'|'smirk'|'angry'|'shock'|'panic'|'sad'|'squint'|'happy'|'dead'|'neutral')`.
  Eyes: `lid dot round wide happy closed dash x none`. Mouths: `smile frown smirk o open laugh grit dash flat`. Nose: `none block dot`. (`expr()` also sets eyes+mouth; the painter's visor wants `eyes:'none'`.)
- **Motion helpers**: `c.walk(t,{speed,stride,bounce,swing})`, `c.talk(t,t0,t1)`, `c.reach('R', canvasX, canvasY)` (2-bone IK),
  `c.aim('R', deg)`, `c.animate(t, [[0,{...}],[1.2,{...},'outBack']])` (numbers blend, strings switch on arrival).
- **Sitting behind a desk**: just stand the character behind the desk; the desk hides the legs (or `pose({legs:false})`).
- **Hold a 3D prop**: `c.hold('R', obj, { rot:[x,y,z], offset:[x,y,z], z })` — obj follows the hand. Set `obj.userData.grip = new Vector3(..)`
  for the point that should sit in the palm (revolver does this).

## Props (`ctx.props`, base at y=0 unless noted)
Hero props (polished PBR, see below): `redButton revolver pencil paintbrush`
Studio: `scoreboard(text).setText(s) liveSign truss spotlight forestBackdrop pineTree easel table mug brushCup stageFloor handheldStick`
World: `ground sky cloud sun woodWall woodFloor` · Interior: `desk deskMat redButton armchair plant hangingScroll framePicture`
Western: `porch saloonFront cactus rock tumbleweed barrel crate revolver` · Gags: `bomb coin moneyStack starFlash burst`
Building blocks: `box rbox cyl sphere capsule mat woodTexture woodMat canvasTexture` (all take colour + `{x,y,z,rx,ry,rz,metal,rough}`).
- `redButton({scale,dome,body,brass,label})` → `.press(k)` 0..1, `.glow(k)`, `.pulse(t)`. `revolver({scale,steel,drumColor,brass,wood,glove})` → `.cock(k)`, `.spin(turns)`, `.recoil(k)`, `userData.muzzle` (put `starFlash` there). `pencil({length})`, `paintbrush({length,tip})` for `hold()`.
 `starFlash().show(k)` 0..1 (muzzle flash). `desk().userData.topY` = tabletop height.
- `burst({origin,count,speed,gravity,colors}).update(t - tBang)` deterministic confetti/debris; add `.group` to the scene.
- Text on 3D things: `canvasTexture(w,h,(g,w,h)=>{...})` → `MeshStandardMaterial({map})`. CJK needs a CJK font installed.

## Camera (`ctx.cam`)
```js
cam.keys([{t:0,pos:[0,2.2,5.7],look:[0,1.6,0.2],fov:38},{t:3,pos:[0,2,4.6],look:[0,1.55,0.2],fov:38,ease:'linear'}]);
cam.cut(3.0, pos, look, fov);          // hard cut (add cuts in time order, then keys for the new shot's move)
cam.shake(t0, t1, 0.09);               // impact shake; cam.handheld = 0.01 for gentle sway
```
Keys are appended with `cam.keys([...cam._keys, newKey])` after a cut.

## Captions & FX
```js
cap.style({ y:0.70, size:108, uppercase:false });
cap.words('Nobody knew what this *button* did', 0.3, 2.7);   // one word at a time, *x* = yellow
cap.add({ t0, t1, text:'BOOM', color:'#ffe14a', scale:1.5 });
cap.fromTimings(wordTimings);                                 // from tools/timing.py
fx.flash(t, 0.3, '#ffffff', 0.95);
```

## Depth of field, tone beats, vignette
```js
ctx.fg(judge.object);            // marks an object as FOREGROUND (own render layer)
ctx.fgBlur = 14;                 // in update(t): px of blur (at 1080 wide) applied to foreground objects; 0 = sharp
fx.vignette(0.3);                // dark edges
ctx.beats([{ code:'02', text:'Watch this.', t0:6.4, t1:7.1, who: afro }]);   // tone-coded captions + SFX + shake  (see tone-codes.md)
ctx.applyTones(t);               // in update(): speaker wears the tone's expression; returns the active beat
```

## Audio
`ctx.sfx.at(t, name, vol)` — names: `click tick pop whoosh boom gunshot ding sting thud buzzer tada rimshot` (synthesized by `tools/sfx.py`).
`ctx.voice.add('vo/01.mp3', t, vol)` — path relative to the scene file. `--music bed.mp3 --music-vol 0.15` at render time.

## render.mjs
```
node engine/render.mjs scene.js --stills 1.5,4,6.4 --out-dir shots     # look-dev PNGs (do this first)
node engine/render.mjs scene.js --scale 0.5 --out draft.mp4            # 540x960 draft
node engine/render.mjs scene.js --out final.mp4                        # 1080x1920
flags: --look 0  --reflect 0  --fps N  --from S --to S  --bench N  --aa 0  --shadows 0  --shadow-map 1024  --env 1  --gpu  --music f --music-vol v  --no-audio
```
Software GL (no GPU) costs ≈0.2–0.35 s/frame at 540×960 and ≈0.5–1 s/frame at 1080×1920 (2 CPUs). With a GPU use `--gpu`.

## Hero props vs background — the quality bar
Backgrounds are *simple painted shapes* (`woodWall/woodFloor/ground` use brush-streak textures, `pineTree` is a faceted low-poly cone stack, `forestBackdrop` is a flat
painted board). Hero objects are *bevelled, glossy, engraved, with moving parts*: build your own with `ExtrudeGeometry` (bevel ≥ 0.03), `LatheGeometry` for round parts,
`MeshPhysicalMaterial` clear-coat, and take the shared reflection environment from `hero.js` (`mstd`/`mphys`). A hero prop should survive a macro close-up; a background must not compete with it (lower contrast, fewer details).
