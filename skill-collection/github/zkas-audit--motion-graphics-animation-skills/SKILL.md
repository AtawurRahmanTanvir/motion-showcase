---
name: motion-graphics
description: Professional motion graphics and animation for React, Astro, and Tailwind CSS v4 projects. Covers Framer Motion, React Spring, GSAP, Lottie, Canvas, and SVG. Use when creating animations, transitions, micro-interactions, motion design, or interactive visual effects in any UI component.
---

# Motion Graphics

## WebGPU Particle System

```tsx
// Particle compute shader — runs 100k+ particles on GPU
const shaderCode = `
  struct Particle { pos: vec2<f32>, vel: vec2<f32>, life: f32 }
  @group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
  @compute @workgroup_size(64)
  fn main(@builtin(global_invocation_id) id: vec3<u32>) {
    let i = id.x;
    particles[i].pos += particles[i].vel * 0.016;
    particles[i].life -= 0.016;
    if (particles[i].life <= 0.0) {
      particles[i].pos = vec2<f32>(sin(f32(i)) * 100.0, cos(f32(i)) * 100.0);
      particles[i].vel = vec2<f32>(cos(f32(i)), sin(f32(i))) * 200.0;
      particles[i].life = 1.0 + sin(f32(i)) * 0.5;
    }
  }
`
```

## Shader-Driven Animations (GLSL)

```glsl
// Fragment shader — procedural noise morph
uniform float uTime; uniform vec2 uResolution;
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float morph = sin(uv.x * 20.0 + uTime) * cos(uv.y * 20.0 + uTime * 0.7);
  morph += snoise(vec3(uv * 5.0, uTime * 0.3)) * 0.5;
  gl_FragColor = vec4(morph, morph * 0.3, 1.0 - morph, 1.0);
}
```

## AI-Driven Motion (ML Interpolation)

```tsx
// Load a small ONNX model for motion prediction
import * as ort from "onnxruntime-web"

async function predictMotion(sequence: number[][]): Promise<number[][]> {
  const session = await ort.InferenceSession.create("/motion-model.onnx")
  const tensor = new ort.Tensor("float32", sequence.flat(), [1, sequence.length, 2])
  const { output } = await session.run({ input: tensor })
  return Array.from(output.data).reduce((acc, _, i, arr) =>
    i % 2 ? acc : [...acc, [arr[i], arr[i + 1]]], [] as number[][])
}
```

## 3D Motion with React Three Fiber

```tsx
import { Canvas, useFrame } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"

function MorphingGeometry() {
  const ref = useRef<THREE.Mesh>(null!)
  const positions = useRef(new Float32Array(500 * 3))
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    for (let i = 0; i < 500; i++) {
      const angle = (i / 500) * Math.PI * 2 + t
      const radius = 2 + Math.sin(t * 2 + i * 0.1) * 0.5
      positions.current[i * 3] = Math.cos(angle) * radius
      positions.current[i * 3 + 1] = Math.sin(angle * 2 + t) * 1.5
      positions.current[i * 3 + 2] = Math.sin(angle) * radius
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={500} itemSize={3} array={positions.current} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#4169e1" sizeAttenuation />
    </points>
  )
}
```

## Physics-Body Orchestration (Rapier)

```tsx
import { Physics, RigidBody, useRapier } from "@react-three/rapier"

function PhysicsChain() {
  const { world } = useRapier()
  useFrame(() => {
    world.forEachBody(body => {
      const t = performance.now() / 1000
      body.applyImpulse({ x: Math.sin(t + body.translation().x) * 2, y: 0, z: 0 }, true)
    })
  })
  return Array.from({ length: 20 }, (_, i) => (
    <RigidBody key={i} position={[i * 0.5, 5 + Math.sin(i) * 2, 0]} colliders="cuboid">
      <mesh><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color={`hsl(${i * 18}, 80%, 60%)`} /></mesh>
    </RigidBody>
  ))
}
```

## Advanced Spring Physics (Custom Solver)

```tsx
function useSpringPhysics(
  target: number,
  { stiffness = 180, damping = 12, mass = 1 }: SpringConfig = {}
) {
  const state = useRef({ pos: 0, vel: 0 })
  const [value, setValue] = useState(0)
  useFrame(() => {
    const dt = 0.016
    const force = -stiffness * (state.current.pos - target)
    const friction = -damping * state.current.vel
    const acc = (force + friction) / mass
    state.current.vel += acc * dt
    state.current.pos += state.current.vel * dt
    setValue(state.current.pos)
  }, [target, stiffness, damping, mass])
  return value
}
```

## View Transitions API (SPA-Like Page Transitions)

```tsx
document.startViewTransition?.(() => updateDOM())
// CSS
@keyframes view-transition-fade-in {
  from { opacity: 0; scale: 1.05; filter: blur(10px); }
}
@keyframes view-transition-fade-out {
  to { opacity: 0; scale: 0.95; filter: blur(10px); }
}
::view-transition-old(root) { animation: view-transition-fade-out 0.3s ease-out; }
::view-transition-new(root) { animation: view-transition-fade-in 0.5s ease-out; }
```

## Audio-Reactive Motion

```tsx
function AudioReactiveVisualizer({ url }: { url: string }) {
  const audioCtx = useRef(new AudioContext())
  const analyser = useRef(audioCtx.current.createAnalyser())
  const data = useRef(new Uint8Array(analyser.current.frequencyBinCount))

  useEffect(() => {
    const source = audioCtx.current.createMediaElementSource(new Audio(url))
    source.connect(analyser.current).connect(audioCtx.current.destination)
  }, [])

  const frequencies = useMemo(() => {
    analyser.current.getByteFrequencyData(data.current)
    return Array.from(data.current).map(v => v / 255)
  }, [])
  return (
    <div className="flex items-end gap-[2px] h-32">
      {frequencies.map((amp, i) => (
        <motion.div
          key={i}
          className="w-1 bg-blue-500 rounded-t"
          animate={{ height: `${amp * 100}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        />
      ))}
    </div>
  )
}
```

## WASM-Accelerated SDF Animation

```rust
// Rust → WASM signed distance field morph
#[wasm_bindgen]
pub fn sdf_morph(pos: &[f32], time: f32, morph_target: u32) -> Vec<f32> {
    pos.chunks(2).map(|p| {
        let d = ((p[0].powi(2) + p[1].powi(2)).sqrt() - 1.0).abs();
        let morph = (time.sin() * 0.5 + 0.5) * d;
        vec![p[0] + morph * 0.2, p[1] + morph * 0.2]
    }).flatten().collect()
}
```

## Worker-Based Animation Pipeline

```tsx
// animation.worker.ts
self.onmessage = (e: MessageEvent<{ type: string; data: Float32Array }>) => {
  if (e.data.type === "compute") {
    const result = e.data.data.map(v => v + Math.sin(performance.now() / 1000) * 0.1)
    self.postMessage({ type: "result", data: result }, [result.buffer])
  }
}
// Main thread
const worker = new Worker(new URL("./animation.worker.ts", import.meta.url), { type: "module" })
worker.postMessage({ type: "compute", data }, [data.buffer])
worker.onmessage = (e) => updateAnimations(e.data.data)
```

## FLIP Animation (Layout FLIP)

```tsx
function useFLIP() {
  const ref = useRef<HTMLDivElement>(null)
  const rect = useRef<DOMRect>()

  const capture = () => { rect.current = ref.current?.getBoundingClientRect() }
  const play = () => {
    const next = ref.current?.getBoundingClientRect()
    if (!rect.current || !next) return
    const dx = rect.current.left - next.left
    const dy = rect.current.top - next.top
    const dw = rect.current.width / next.width
    const dh = rect.current.height / next.height
    ref.current!.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${dw}, ${dh})` },
      { transform: "translate(0, 0) scale(1, 1)" }
    ], { duration: 300, easing: "ease-out" })
  }
  return { ref, capture, play }
}
```

## Procedural Terrain Animation (Infinite Scroll)

```tsx
function TerrainScroller() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const seed = useRef(Math.random() * 1000)

  useFrame(({ clock }) => {
    const geo = meshRef.current.geometry as THREE.BufferGeometry
    const pos = geo.attributes.position.array as Float32Array
    const t = clock.getElapsedTime() * 0.3
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], z = pos[i + 2]
      pos[i + 1] = simplex3D((x + t) * 0.3, z * 0.3, seed.current) * 2
    }
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 3, 0, 0]}>
      <planeGeometry args={[20, 20, 128, 128]} />
      <meshStandardMaterial color="#1a1a2e" wireframe />
    </mesh>
  )
}
```

## Gesture Chain (Multi-Touch Orchestration)

```tsx
import { useGesture } from "@use-gesture/react"

function GestureChain() {
  const [chain, setChain] = useState<{ x: number; y: number; type: string }[]>([])

  const bind = useGesture({
    onDrag: ({ movement: [x, y], tap }) => tap && setChain(p => [...p, { x, y, type: "drag" }]),
    onPinch: ({ offset: [scale] }) => setChain(p => [...p, { x: scale, y: 0, type: "pinch" }]),
    onWheel: ({ delta: [dx, dy] }) => setChain(p => [...p, { x: dx, y: dy, type: "wheel" }]),
    onMove: ({ xy: [x, y] }) => setChain(p => p.length > 10 ? p : [...p, { x, y, type: "move" }]),
  })
  return <div {...bind()} className="w-full h-96 bg-zinc-900 rounded-xl" />
}
```

## Motion Design System (Variant Architecture)

```tsx
const motionSystem = {
  card: {
    initial: { opacity: 0, y: 24, scale: 0.97, filter: "blur(4px)" },
    enter: (i: number) => ({
      opacity: 1, y: 0, scale: 1, filter: "blur(0px)",
      transition: { type: "spring", stiffness: 200, damping: 25, delay: i * 0.04 }
    }),
    hover: { y: -4, scale: 1.02, boxShadow: "0 20px 40px rgba(0,0,0,0.15)", transition: { type: "spring" } },
    tap: { scale: 0.98 },
    exit: { opacity: 0, scale: 0.95, filter: "blur(8px)", transition: { duration: 0.15 } }
  },
  text: {
    initial: { opacity: 0, y: 16 },
    enter: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 150, damping: 20 } },
    hover: { y: -2, color: "#4169e1" }
  }
}
```

## Scroll-Driven Animations (CSS Native 2025)

```css
@property --scroll-y {
  syntax: "<number>"; inherits: true; initial-value: 0;
}
@keyframes scroll-drive {
  from { --scroll-y: 0; }
  to { --scroll-y: 1; }
}
.scroll-progress {
  animation: scroll-drive linear;
  animation-timeline: scroll(root);
  /* Use var(--scroll-y) in child elements */
}
.scroll-reveal {
  animation: reveal ease-out;
  animation-timeline: view();
  animation-range: entry 0% entry 100%;
}
@keyframes reveal {
  from { opacity: 0; scale: 0.9; filter: blur(8px); }
  to { opacity: 1; scale: 1; filter: blur(0px); }
}
```

## LERP Network (Distributed Motion Sync)

```tsx
function useLerpNetwork(targets: Map<string, number[]>) {
  const values = useRef(new Map<string, number[]>())

  useFrame((_, dt) => {
    targets.forEach((target, key) => {
      const current = values.current.get(key) ?? target.map(() => 0)
      values.current.set(key, current.map((v, i) => {
        const diff = target[i] - v
        return diff < 0.001 ? target[i] : v + diff * (1 - Math.exp(-dt * 15))
      }))
    })
  })
  return values.current
}
```

## Three.js Post-Processing Stack

```tsx
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from "@react-three/postprocessing"
import { BlendFunction } from "postprocessing"

<EffectComposer>
  <Bloom mipmapBlur luminanceThreshold={0.2} intensity={1.5} />
  <ChromaticAberration offset={[0.002, 0.001]} blendFunction={BlendFunction.NORMAL} />
  <Noise opacity={0.02} />
  <Vignette eskil={false} offset={0.2} darkness={0.5} />
</EffectComposer>
```

## Custom Interpolation Registry

```tsx
const interpolators = {
  overshoot: (t: number, p = 2) => t + (t - 1) * Math.sin(t * Math.PI * p),
  elastic: (t: number) => Math.pow(2, -10 * t) * Math.sin((t - 0.075) * Math.PI * 2 / 0.3) + 1,
  bounce: (t: number) => {
    const n = 4
    return t < 1 / n ? n * t * t : t < 2 / n ? 1 + (--t) * (n * t - 2) : (t += 1, n * t * (t - 1))
  },
  wobble: (t: number, f = 6, d = 3) => 1 - Math.exp(-d * t) * Math.cos(f * t),
  gaussian: (t: number, μ = 0.5, σ = 0.15) => Math.exp(-0.5 * ((t - μ) / σ) ** 2),
}

function useCustomInterpolation(
  from: number, to: number, duration: number,
  easing: keyof typeof interpolators
) {
  const [value, setValue] = useState(from)
  const start = useRef(performance.now())

  useEffect(() => {
    const frame = requestAnimationFrame(function tick(now) {
      const t = Math.min((now - start.current) / (duration * 1000), 1)
      setValue(from + (to - from) * interpolators[easing](t))
      if (t < 1) requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [from, to, duration, easing])
  return value
}
```

## Advanced Library Selection

| Scenario | Stack |
|----------|-------|
| GPU particle systems (100k+) | WebGPU compute shaders |
| Shader / post-processing | Three.js + GLSL + r3f + postprocessing |
| Physics chain / ragdoll | Rapier + React Three Rapier |
| Audio-reactive visualizations | Web Audio API + Framer Motion |
| Infinite scroll / parallax | GSAP ScrollTrigger + Locomotive Scroll |
| Page transitions (SPA feel) | View Transitions API |
| AI-predicted motion curves | ONNX Runtime Web |
| WASM-accelerated compute | Rust + wasm-pack + Canvas |
| Layout FLIP / reorder | FLIP technique + Web Animations API |
| Multi-touch gesture chains | use-gesture + Framer Motion |
| Motion design tokens system | Framer Motion variants + theme tokens |
| Distributed motion sync | LERP network + SharedArrayBuffer |
| 3D morphing terrain | Three.js BufferGeometry + simplex noise |
| SDF typography morphing | Rust WASM + Canvas 2D |
