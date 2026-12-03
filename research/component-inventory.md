# Component Inventory — Motion Lab (Track F)

> Scan date: 2026-12-02 · Method: শুধু directory listing + file counting + registry/manifest পড়া। কোনো code run/edit করা হয়নি।
> উদ্দেশ্য: production-এর সময় "কোন component কোথায় আছে" এক জায়গায় searchable করে রাখা।

---

## 0. এক নজরে — কোথায় কী আছে

| Repo | Path | Usable units | ধরন |
|---|---|---|---|
| remocn | `repos/remocn/registry/` | **942** (790 scene + 101 icon + 46 UI + 5 template) | copy-paste registry component |
| ali-abassi-remotion-templates | `repos/ali-abassi-remotion-templates/src/families/` | **1,000** (100 family × 10 variant) | full template variant |
| drei | `repos/drei/src/` | **~143** (core 123 entries + web 20) | R3F 3D helper component |
| video-shotcraft (skill) | `~/workspace/custom-skills/video-shotcraft/references/shots/` | **124** shot card | documented shot recipe |
| rve-remotion-templates | `repos/rve-remotion-templates/templates/` | **81** | single-file template |
| rendercomp-free | `repos/rendercomp-free/src/components/` | **50** | component |
| remotion-bits | `repos/remotion-bits/src/` | **46** catalog bit | component + primitive |
| swiftclip | `repos/swiftclip/remotion/` | **32** composition | full scene composition |
| html-video | `repos/html-video/templates/` | **23** | design-led template |
| explainer-3d | `repos/explainer-3d/src/components/` | **11** (+1 demo composition, 4 scene) | 3D explainer component |
| remotion-animated | `repos/remotion-animated/packages/remotion-animated/src/` | **5** animation primitive | library (Fade/Move/Rotate/Scale/Size) |

---

## 1. KINETIC TEXT / TYPOGRAPHY

| Item | Repo → Path | কী করে |
|---|---|---|
| shot cards ×22 | shotcraft `references/shots/typography/` — blur-slide, brace-expand, countdown-arc-scatter, document-typewriter-reveal, flying-words, glitch-cycle, gradient-word-sweep, lead-word-zoom-assemble, marker-underline-title, outline-word-fill, paper-title-card, pill-chip-slot-cycle, pill-slot-cycle, text-column-converge, title-demote-to-label, type-assembly-moves, type-entrance-moves, type-rhythm-sync, typewriter-moves, vertical-word-roll-blur-cycle, word-relay-filmstrip, word-relay-geometry (+handled variant) | প্রতিটা card = একটা typography shot-এর পুরো recipe (timing/easing/demo source) |
| remocn text components ~131 (keyword count) | `remocn/registry/remocn/<name>/` — যেমন acronym-expand, anagram-shuffle, baton-word, beat-count, bokeh-title… | প্রতিটা folder = `index.tsx` + `config.ts` (props) + `timeline.ts` |
| ali-abassi families | `ali-abassi/src/families/` — kinetic-typography, typography-systems, beat-synced-type, editorial-headlines, title-cards (প্রতিটা ×10 variant) | beat-synced type, headline system, title card |
| remotion-bits | `remotion-bits/src/components/AnimatedText.tsx`, `TypeWriter.tsx`; catalog bits: bit-char-by-char, bit-word-by-word, bit-blur-slide-word, bit-glitch-in, bit-glitch-cycle, basic-typewriter, multitext-typewriter, variable-speed-typewriter | char/word-by-word reveal, typewriter variants |
| rendercomp-free | `rendercomp-free/src/components/` — glitch-text, kinetic-word-stack, scramble-text, bounce-in-headline, gradient-text-sweep, four-tone-mono-titler, pixel-typewriter-quote, typewriter, wave-text, text-mask-reveal | headline/text effect components |
| rve templates | `rve/templates/` — animated-text, bounce-text, bubble-pop-text, floating-bubble-text, glitch-text, popping-text, pulsing-text, slide-text, typewriter-subtitle | single-file text templates |
| swiftclip | `swiftclip/remotion/TypewriterQuote.tsx`, `MinimalTitle.tsx` | quote typewriter scene, minimal title |
| html-video | `html-video/templates/frame-kinetic-type`, `vfx-text-cursor`, `frame-glitch-title` | kinetic type frame, text-cursor VFX |

## 2. TRANSITIONS

| Item | Repo → Path | কী করে |
|---|---|---|
| shot cards ×15 | shotcraft `references/shots/transition/` — bottom-push-stack-wipe, card-flip-reveal, card-flock-tumble, circle-match-iris, gradient-transition, line-carry-transition, mosaic-reframe, page-turn-transitions, print-texture-transitions, shot-transitions, tear-streak-transitions, transition-hidden-cut, transition-travel, white-flash-logo-simplify-cut, wipe-transitions | transition recipe collection |
| remocn transition-ish ~80 (keyword count) | `remocn/registry/remocn/<name>/` — accordion-unfold, ascii-dissolve, beam-split, card-swipe-cover, caret-wipe… | wipe/dissolve/split/fold reveal scenes |
| ali-abassi family | `ali-abassi/src/families/transitions.tsx` (×10) + scroll-effects (×10) | transition pack + scroll-driven effects |
| rendercomp-free | `rendercomp-free/src/components/` — card-flip-transition, flip-page-transition, ink-spread-transition, pixel-mosaic-transition, slide-wipe, transition-circle-wipe, brush-stroke-reveal, shatter-reveal, eye-reveal | flip/wipe/ink/pixel transition |
| rve templates | `rve/templates/` — blinds-transition, clock-wipe, cross-dissolve, fade-through-black, iris-transition, morph-transition, pixel-transition, push-transition, slide-wipe, whip-pan, zoom-through, film-burn | classic transition set, এক file-এ একটা |
| remotion-bits | `remotion-bits/src/components/GradientTransition.tsx`; bits: bit-conic/linear/radial-gradient | gradient wipe transition |

## 3. BACKGROUNDS / ATMOSPHERE

| Item | Repo → Path | কী করে |
|---|---|---|
| remocn background-ish ~40 | `remocn/registry/remocn/<name>/` — backdrop (base component), flow-field, beam-sweep, border-beam, giant-mark-backdrop… | animated backdrop/field/beam |
| ali-abassi families | background-loops, gradient-mesh, particle-systems, dj-set-visuals, music-visualizers (প্রতিটা ×10) | loop background, mesh gradient, visualizer |
| remotion-bits | `ParticleSystem/` (Behavior/Particles/Spawner), `MatrixRain.tsx`, `ScrollingImages.tsx`; bits: bit-fireflies, bit-particles-fountain/grid/snow, bit-matrix-rain, bit-scrolling-columns | particle engine + ambient background |
| rendercomp-free | bokeh-circles, starfield, particle-snow, loop-grid-wave, fireworks-burst | ambient background components |
| rve templates | starfield, noise-grain, gradient-shift, geometric-patterns, liquid-wave, vignette-pulse, sound-wave | background/texture overlays |
| html-video | frame-liquid-bg-hero, frame-warm-grain, frame-light-leak-cinema | liquid hero bg, film grain, light leak |
| drei (3D bg) | `drei/src/core/` — Stars, Sparkles, Cloud, Sky, Environment | 3D starfield/particles/sky HDRI env |

## 4. 3D

| Item | Repo → Path | কী করে |
|---|---|---|
| drei core (~123 entries) | `repos/drei/src/core/*.tsx` | নিচে category অনুযায়ী ভাগ করা (দেখো §4.1) |
| drei web (20) | `repos/drei/src/web/` — Html, ScrollControls, View, PresentationControls, ScreenVideoTexture, WebcamVideoTexture, Loader, Select… | DOM-in-3D, scroll-driven scene, video texture |
| explainer-3d ×11 | `explainer-3d/src/components/` — Scene3D, AnimatedCamera, Arrow3D, ConnectionBeam, DataFlow, FloatingLabel, GlowOrb, GridFloor, ParticleField, SystemBox, TokenStream | system-diagram explainer-এর ready 3D building block; demo: `src/compositions/AIDevFlow/` (4 scene) |
| remotion-bits Scene3D | `remotion-bits/src/components/Scene3D/` (Scene3D, Element3D, Step, StepResponsive); bits: bit-3d-basic, bit-3d-elements, bit-carousel-3d, bit-scene-3d-cube-nav, bit-terminal-3d, bit-transform3d-showcase, bit-3d-step-timing-context | CSS/R3F 3D scene + step navigation |
| shot cards | shotcraft `references/shots/camera/` — basic-3d-scene, terminal-3d, depth-layer-moves, space-camera-moves… | 3D scene/camera recipe |
| ali-abassi families | 3d-device-stages, isometric-scenes, object-turntables, product-exploded (×10 করে) | device stage, isometric, turntable, exploded view |

### 4.1 drei core — category ভাগ (path: `repos/drei/src/core/`)

- **Camera/Controls (~18):** OrbitControls, CameraControls, MapControls, TrackballControls, FlyControls, FirstPersonControls, ArcballControls, DeviceOrientationControls, MotionPathControls, PerspectiveCamera, OrthographicCamera, CubeCamera, CameraShake, Fisheye, Hud
- **Text/HTML-in-3D (5):** Text, Text3D, Billboard, Svg, Image
- **Materials/Shaders (~15):** MeshTransmissionMaterial (glass), MeshReflectorMaterial (mirror floor), MeshRefractionMaterial, MeshDistortMaterial, MeshWobbleMaterial, MeshPortalMaterial, MeshDiscardMaterial, Caustics, GradientTexture, MatcapTexture, NormalTexture, Wireframe, softShadows
- **Lighting/Shadow (~10):** ContactShadows, AccumulativeShadows, BakeShadows, Shadow, ShadowAlpha, SpotLight, Lightformer, Stage, Environment
- **Shapes/Geometry (~15):** RoundedBox, shapes.tsx (box/sphere/…), Line, CatmullRomLine, CubicBezierLine, QuadraticBezierLine, Segments, Edges, Outlines, Grid, MarchingCubes, Points, Instances, Clone, Detailed (LOD)
- **Effects/Env (~12):** Stars, Sparkles, Cloud, Sky, Float, Trail, TrailTexture, SpriteAnimator, Splat, Decal, ScreenQuad, Effects
- **Loaders/Assets (8):** Gltf, Fbx, Ktx2, Texture, VideoTexture, useFont, useAnimations, Preload/Progress
- **Helpers/Perf (~15):** Center, Bounds, Resize, Bvh, AdaptiveDpr, PerformanceMonitor, DetectGPU, Sampler, Fbo, RenderTexture, Helper/GizmoHelper

## 5. DATA-VIZ (chart / counter / dashboard)

| Item | Repo → Path | কী করে |
|---|---|---|
| shot cards ×5 | shotcraft `references/shots/data/` — chart-live-moves, gauge-readout-moves, timeline-travel, before-after-slider-scrub, scroll-brake-moves | live chart animation recipe |
| remocn data-ish ~45 | `remocn/registry/remocn/<name>/` — animated-bar-chart, animated-line-chart, analytics-funnel, activity-rings, beeswarm, axis-flex, baseline-drop… | chart/funnel/ring/stat scene |
| ali-abassi families | data-viz, chart-animations, dashboards, kpi-reports, stats-counters, infographics, tables-rankings, survey-results, election-graphics, traffic-updates, maps-data (×10 করে) | পুরো data-story template family |
| remotion-bits | `AnimatedCounter.tsx`; bits: bit-bar-chart, bit-stat-rings, bit-basic-counter, bit-counter-confetti | counter + bar chart + stat rings |
| rendercomp-free | bar-chart-anim, line-chart-anim, racing-chart, kpi-counter, pixel-candlestick-ohlc, pourover-drip-fill-gauge | bar/line/racing chart, KPI counter, OHLC |
| rve templates | area-chart, bar/line/donut/pie-chart (chart-animation), comparison-chart, circular-progress, progress-bars, progress-steps, stat-counter | chart template set |
| swiftclip | BarChart.tsx, DataViz.tsx, MetricDashboard.tsx | chart scene + metric dashboard |
| html-video | frame-data-chart-nyt, frame-nyt-graph, frame-data-rollup, frame-pentagram-stat | NYT-style editorial chart frame |

## 6. FULL SCENES / VIDEO FORMATS

| Item | Repo → Path | কী করে |
|---|---|---|
| remocn templates ×5 | `remocn/registry/remocn-templates/` — brand-guidelines, fomo-limit-orders, launch-anything, release-teaser, workflow-console | complete multi-scene template |
| swiftclip compositions ×32 | `swiftclip/remotion/*.tsx` — AiAnimation, AppleMovie, BrandReveal, CelebrationBurst, CodeReveal, CountdownTimer, DynamicIsland, EventPromo, Macintosh, NewsBreaking, PricingCard, ProductCard, ProductLaunch, QuoteStory, SaaSPromo, SocialStory, SplitReveal, TeamGrid, TestimonialCard, Timeline, TutorialIntro, VerticalStory, WebPromo… | ready-made promo/social/news scene |
| html-video templates ×23 | `html-video/templates/frame-*` — bold-poster, bold-signal, build-minimal, creative-voltage, electric-studio, glitch-title, kinetic-type, light-leak-cinema, liquid-bg-hero, logo-outro, play-mode, product-promo, product-promo-30s (20 files), swiss-grid, takram-organic, vignelli, warm-grain… | award-style design frame template |
| ali-abassi scene families | channel-intros, film-trailers, news-broadcast, documentary-frames, interview-frames, podcast-clips, social-reels, stories-interactive, wedding-films, travel-films, food-films, real-estate-films, sports-highlights, lyric-videos, ecommerce-ads, sale-promos, event-promo, launch-campaign, app-install-ads, ad-vertical (×10 করে) | niche অনুযায়ী পুরো video format |
| shot cards — opening ×11 | shotcraft `references/shots/opening/` — brand-ink-open, crane-rise-reveal, dataviz-landscape-open, fracture, icon-field-colorize, letterspace-materialize, magician-card-flourish, orbit-ring-title-open, spotlight-hero-card, stroke-segment-build, text-as-mask | opening/title sequence recipe |
| shot cards — ui-entrance ×21 | shotcraft `references/shots/ui-entrance/` — card-stack, carousel-3d, deck-deal-flyin, list-reveal, page-waterfall-wall, product-card-progressive-assemble, wall-reveal-moves, draw-svg-trace, integration-hub-map… | UI element entrance choreography |
| shot cards — camera ×10 | shotcraft `references/shots/camera/` — crash-zoom-punch, cursor-flyover, graze-face-tour, overhead-camera-moves, steep-tilt-glide, tension-camera-moves… | camera move recipe |
| shot cards — rhythm ×8 | shotcraft `references/shots/rhythm/` — beat-cut-moves, panel-grid-moves, quad-split-parallel-scenes, speed-ramp-freeze, trailer-grammar-moves, sakuga-timing-shift… | edit rhythm/beat recipe |
| shot cards — interaction ×11 | shotcraft `references/shots/interaction/` — collab-cursor-moves, type-and-filter, voice-waveform-live, theme-switch-moves, picker-carousel-feature-cycle… | interactive UI demo recipe |
| shot cards — effects ×15 | shotcraft `references/shots/effects/` — fui-hud-moves, spotlight-sweep-moves, scanline-assemble-flyin, slam-entrance-moves, riso-print-hits, aurora-bloom-bg-flip, impact-feedback… | VFX/HUD recipe |

## 7. OUTROS / LOGO / END CARDS

| Item | Repo → Path | কী করে |
|---|---|---|
| shot cards ×6 | shotcraft `references/shots/outro/` — grain-dissolve, logo-shrink-wordmark-lockup, neon-triple-marquee, outro-group-photo-launch, ui-strip-away-outro, ui-to-brand-morph | outro recipe |
| remocn logo reveals | `remocn/registry/remocn/` — bounce-logo, logo-construct, cta-collapse-mark… + `remocn-ui/` flows | logo construct/reveal scene |
| rendercomp-free | logo-blur-reveal, logo-bounce-drop, logo-mask-wipe, logo-split-reveal, logo-stroke-draw, end-card | logo reveal set + end card |
| rve templates | logo-blur/bounce/fade/glitch/scale-rotate/spin/split/stroke-draw/typewriter reveals (9টা), end-card, credits-roll, subscribe-reminder, cinematic-title-intro | logo reveal + end card + credits |
| ali-abassi families | logo-stings, outro-endcards, end-screen-variants, cinematic-credits, channel-intros (×10 করে) | sting/outro/end-screen family |
| swiftclip | EndScreen.tsx, SubscribeCTA.tsx, BrandReveal.tsx | end screen + subscribe CTA |
| html-video | frame-logo-outro | logo outro frame |

## 8. UI / SOCIAL / MISC

| Item | Repo → Path | কী করে |
|---|---|---|
| remocn-icons ×101 | `remocn/registry/remocn-icons/icon-*/` | animated icon (activity, bell, globe, heart, dollar-sign…) — প্রতিটা folder-এ একটা |
| remocn-ui ×46 | `remocn/registry/remocn-ui/` — chat-flow, imessage-chat-flow, checkout-flow, signup-flow, onboarding-stepper-flow, command-menu, dialog, drawer, progress, slider, skeleton, spinner, ai-prompt-flow… | UI flow animation component |
| rendercomp-free misc | community-chat, social-reel, chapter-title, lower-third-glass-card, neon-sign, character-jumping, thinking-bubble, wave-hello | chat/social/lower-third |
| rve misc | gallery-grid, masonry-gallery, image-carousel, photo-stack, polaroid-frame, picture-in-picture, split-screen, quote-card, notification-pop, image-comparison-slider, ken-burns, parallax-pan, spotlight-reveal | gallery/layout/misc template |
| ali-abassi misc families | lower-thirds, accessibility-captions, browser-chrome, iphone-mockups, screenshot-ui, ui-annotations, cursor-demos, live-bugs, localization-layouts, vertical-safe-zones, production-overlays, pricing-comparison, quotes-testimonials, quote-cards-premium, testimonial-cuts, lesson-cards, math-visuals, science-visuals, network-graphs, process-flows, map-journeys, timeline-history, photo-montage, photo-stories, album-reveals, packaging-reveals, responsive-design, retro-vhs, glitch-chroma, abstract-geometry, icon-stories, waveform-stories, podcast-audio (×10 করে) | niche utility family |
| remotion-animated (library) | `remotion-animated/.../src/animations/` — Fade, Move, Rotate, Scale, Size + easing system (spring/bezier) | declarative animation primitive — নিজের component বানানোর ভিত্তি |

---

## 9. SUMMARY — মোট usable component

**গণনা পদ্ধতি:** প্রতিটা repo-র নিজস্ব registry/catalog/manifest/folder structure থেকে সরাসরি গোনা হয়েছে —
remocn = registry folder count (790+101+46+5), ali-abassi = registry.json variant count (100 family × ঠিক 10 = 1,000, script দিয়ে verify করা),
remotion-bits = `src/catalog/inventory.generated.json`-এর 46টা item, drei = `src/core` + `src/web` file count,
বাকিগুলো = component/template folder বা file count। Shot cards = `.md` file count (124, ATTRIBUTION.md বাদে)।

| শ্রেণী | সংখ্যা |
|---|---|
| remocn registry items | 942 |
| ali-abassi template variants | 1,000 |
| drei 3D components | ~143 |
| shotcraft shot cards (recipe) | 124 |
| rve single-file templates | 81 |
| rendercomp-free components | 50 |
| remotion-bits bits | 46 |
| swiftclip compositions | 32 |
| html-video templates | 23 |
| explainer-3d components | 11 |
| remotion-animated primitives | 5 |
| **মোট** | **≈ 2,457 usable units** |

**"941 component" দাবির যাচাই (remocn):** আসল registry-তে scene component 790টা; icons (101) + UI (46) + templates (5) যোগ করলে 942 — অর্থাৎ 941-এর দাবি মোটামুটি সঠিক, তবে সেটা শুধু scene component নয়, পুরো registry মিলিয়ে। Preset JSON আছে 919টা (`registry/presets/*.json`)।

**সবচেয়ে production-ready তিনটে source:**
1. **remocn** — প্রতিটা component-এ `config.ts` থাকায় props দিয়ে customize করা যায়, সরাসরি copy-paste।
2. **ali-abassi families** — niche ধরে 10টা করে variant, দ্রুত full video বানাতে সেরা।
3. **shotcraft shot cards** — code নয়, কিন্তু প্রতিটা card-এ demo source + timing recipe আছে; original scene design-এর জন্য guide।
