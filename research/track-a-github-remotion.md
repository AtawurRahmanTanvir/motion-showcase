# Track A — GitHub Remotion Ecosystem Research

**তারিখ:** 2026-12-02 · **মিশন:** নতুন motion-graphics YouTube channel-এর জন্য সেরা Remotion template/example/ecosystem repo খুঁজে যাচাই করে clone করা।
**পদ্ধতি:** GitHub API দিয়ে metadata যাচাই (stars, last push, license, size) → `git clone --depth 1` → repo structure inspect (কোনো code run / npm install করা হয়নি)।
**Clone স্থান:** `~/workspace/motion_lab/repos/` · Clone log: `~/workspace/motion_lab/research/clone-log.txt`
**ফলাফল: 12/12 repo সফলভাবে clone হয়েছে** (মোট ~1.36 GB শুধু এই track-এর)।

> দ্রষ্টব্য: `repos/` ফোল্ডারে GSAP, three.js, drei, theatre, lottie-web ইত্যাদি আরো কিছু directory আছে — সেগুলো অন্য research track-এর কাজ, এই report-এর আওতায় নয়।

---

## Clone হওয়া repo সমূহ

### 1. remotion-dev/remotion ⭐ 77,317
- **URL:** https://github.com/remotion-dev/remotion
- **Clone:** ✅ `repos/remotion` (895 MB) · Last push: 2026-12-02 (প্রতিদিন active)
- **কী কাজে লাগবে:** Remotion-এর মূল monorepo — source of truth। `packages/example/src`-এ শত শত official example composition (3DContext, 3DEngine, BarChart, AudioVisualization, CaptionsTester, AnimatedEmojis...)। সাথে official package গুলোর source: `@remotion/three`, `@remotion/transitions`, `@remotion/effects`, `@remotion/motion-blur`, `@remotion/noise`, `@remotion/paths`, `@remotion/skia`, `@remotion/google-fonts`।
- **শেখা যাবে:** 3D scene (React Three Fiber), transition presentation-এর ভেতরের mechanics, motion blur/noise/glitch effect কীভাবে frame-accurate implement হয়, caption system, audio-reactive visual। যেকোনো technique-এর "সঠিক উপায়" এখানেই পাওয়া যাবে।

### 2. Remocn/remocn ⭐ 2,073
- **URL:** https://github.com/Remocn/remocn
- **Clone:** ✅ `repos/remocn` (134 MB) · License: MIT · Last push: 2026-11-30
- **কী কাজে লাগবে:** shadcn-style copy-paste component registry — `registry-artifacts/`-এ **941টা component artifact**। Text animation (Per-Character Rise, Typewriter, Shimmer Sweep, Marker Highlight, Slot Machine Roll, Matrix Decode, RGB Glitch, Rolling Number, Perspective Marquee), transition/wipe (Chromatic Aberration Wipe, Frosted Glass Wipe, Grid Pixelate, Zoom Through), background (Mesh Gradient, Dynamic Grid, Spotlight), UI block (Terminal, Browser Flow, Animated Charts, Device Mockup) আর full scene composition (Hero Device Assemble, Infinite Bento Pan, Dashboard Populate)।
- **শেখা যাবে:** production-grade kinetic typography ও cinematic wipe-এর ready mechanics — channel-এর প্রায় প্রতিটা video-তে সরাসরি পুনর্ব্যবহারযোগ্য। এই track-এর সবচেয়ে বেশি "আজই কাজে লাগানো যায়" এমন সংগ্রহ।

### 3. Vincentwei1021/anything2explainer ⭐ 3,828
- **URL:** https://github.com/Vincentwei1021/anything2explainer
- **Clone:** ✅ `repos/anything2explainer` (40 MB) · Last push: 2026-12-02
- **কী কাজে লাগবে:** Topic দিলে সম্পূর্ণ narrated explainer video বানানোর skill — black-canvas motion graphics + TTS voiceover + subtitle + chapter progress bar, পুরোটা Remotion code-এ। `template/`, `examples/`, `reference/` সহ।
- **শেখা যাবে:** আমাদের channel-এর format-এর সবচেয়ে কাছের end-to-end pipeline — script → scene ভাগ করা, narration timing অনুযায়ী frame সাজানো, subtitle sync, chapter bar-এর মতো retention device। Explainer format design-এর blueprint।

### 4. nexu-io/html-video ⭐ 4,970
- **URL:** https://github.com/nexu-io/html-video
- **Clone:** ✅ `repos/html-video` (20 MB) · License: Apache-2.0 · Last push: 2026-11-17
- **কী কাজে লাগবে:** HTML/CSS/data → MP4 framework (pluggable engine, Remotion template সহ)। `templates/`-এ 23টা design-strong frame template: `frame-data-rollup` (spring physics-এ bar grow + সংখ্যা roll), `frame-data-chart-nyt`, `frame-kinetic-type`, `frame-glitch-title`, `frame-logo-outro`, `frame-product-promo`, `frame-swiss-grid`, `frame-vignelli`, `frame-light-leak-cinema` ইত্যাদি।
- **শেখা যাবে:** data-visualization motion (Data channel concept-এর জন্য সরাসরি কাজের), Swiss/editorial design system, kinetic type layout। প্রতিটা template একটা আলাদা visual identity-র পাঠ।

### 5. remotion-dev/skills ⭐ 8,640
- **URL:** https://github.com/remotion-dev/skills
- **Clone:** ✅ `repos/remotion-skills` (1.9 MB) · Last push: 2026-12-02
- **কী কাজে লাগবে:** Remotion টিমের official agent skills — 14টা: `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-elements`, `remotion-interactivity`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-studio`, `remotion-saas` ইত্যাদি।
- **শেখা যাবে:** official best practice — composition গঠন, caption, map animation, deterministic render-এর নিয়ম। Muse-এর নিজের workflow-এ সরাসরি embed করার মতো জ্ঞান।

### 6. remotion-dev/github-unwrapped ⭐ 1,332
- **URL:** https://github.com/remotion-dev/github-unwrapped
- **Clone:** ✅ `repos/github-unwrapped` (264 MB) · Last push: 2026-07-06
- **কী কাজে লাগবে:** GitHub Unwrapped-এর আসল production code — লক্ষ লক্ষ user-এর জন্য render হওয়া আসল প্রোডাক্ট। Scene গুলো: Opening, Contributions (PlanetEntrance, ContributionNumber), EndScene (GoldPlanetShine), Gradients, PaneEffect, Noise।
- **শেখা যাবে:** world-class polish-এর বাস্তব উদাহরণ — planet/space scene, বড় সংখ্যার count-up animation, gradient precompute, scene transition-এর finishing। "ভালো" আর "প্রো" output-এর পার্থক্য এখানে চোখে দেখা যায়।

### 7. av/remotion-bits ⭐ 524
- **URL:** https://github.com/av/remotion-bits
- **Clone:** ✅ `repos/remotion-bits` (3.6 MB) · Last push: 2026-09-15
- **কী কাজে লাগবে:** ছোট, পরিষ্কার reusable component collection — charts, transitions, text reveal, 3D, particles, scrolling image। সাথে MCP/CLI discovery (`mcp/`, `cli/`, `catalog/`) — agent দিয়ে component খোঁজার architecture।
- **শেখা যাবে:** particle system, animated chart component-এর গঠন, আর component library কীভাবে agent-friendly করে সাজাতে হয় (ভবিষ্যতে আমাদের নিজের library-র মডেল)।

### 8. reactvideoeditor/remotion-templates ⭐ 310
- **URL:** https://github.com/reactvideoeditor/remotion-templates
- **Clone:** ✅ `repos/rve-remotion-templates` (560 KB) · Last push: 2026-04-21
- **কী কাজে লাগবে:** 81টা ছোট, self-contained scene template (একটাই ফাইলে পুরো effect): animated-text, area-chart, blinds-transition, bokeh-circles, bounce-text, bubble-pop-text, camera-shake... Category: charts & data, transitions, image motion, text, effects।
- **শেখা যাবে:** প্রতিটা effect-এর সবচেয়ে সরল working implementation — নতুন technique শেখার দ্রুততম পথ। Idea bank হিসেবে সেরা (license README-তে MIT বলা হলেও API-তে license ধরা পড়েনি — code copy করার আগে যাচাই করতে হবে; mechanics শেখা/অনুপ্রেরণায় বাধা নেই)।

### 9. stefanwittwer/remotion-animated ⭐ 227
- **URL:** https://github.com/stefanwittwer/remotion-animated
- **Clone:** ✅ `repos/remotion-animated` (2.3 MB) · License: MIT · Last push: 2025-02-22
- **কী কাজে লাগবে:** Remotion-এ declarative animation API — keyframe-ভিত্তিক পরিষ্কার syntax-এ object animate করা।
- **শেখা যাবে:** animation code কীভাবে readable ও reusable করে লিখতে হয় — নিজের helper/animation DSL বানানোর design reference। (Repo তুলনামূলক পুরনো, তবে API design-এর পাঠ হিসেবে মূল্যবান।)

### 10. ali-abassi/remotion-templates ⭐ 66
- **URL:** https://github.com/ali-abassi/remotion-templates
- **Clone:** ✅ `repos/ali-abassi-remotion-templates` (710 MB) · Last push: 2026-08-23
- **কী কাজে লাগবে:** **100 template family / 1,000 template** দাবি করা বিশাল library (`src/families/`, `registry.json`, প্রতিটার thumbnail + preview MP4 + validated props + agent-facing recipe)। সাথে নিজের `SKILL.md` আর `research/github-template-steal-list.md` — কোন repo থেকে কোন mechanic নেওয়া যায় তার তৈরি ranking।
- **শেখা যাবে:** scale-এ template library সংগঠিত করার পদ্ধতি (family engine + parameter), caption/visualizer/effect-এর অনেক variant। Stars কম হলেও আয়তন ও agent-facing গঠনের জন্য অনন্য।

### 11. RenderComp/free-remotion-templates ⭐ 28
- **URL:** https://github.com/RenderComp/free-remotion-templates
- **Clone:** ✅ `repos/rendercomp-free` (11 MB) · License: MIT · Last push: 2026-09-07
- **কী কাজে লাগবে:** 50টা MIT-licensed template (53টা .tsx) — remotion.dev-এর official resources list-এ listed।
- **শেখা যাবে:** পরিষ্কার license-সহ ready scene — সরাসরি adapt করার জন্য নিরাপদ ভান্ডার।

### 12. zz41354899/SwiftClip ⭐ 49
- **URL:** https://github.com/zz41354899/SwiftClip
- **Clone:** ✅ `repos/swiftclip` (5.3 MB)
- **কী কাজে লাগবে:** 30টা production-ready template + storyboard-driven video generation workflow (remotion.dev resources-এ "SwiftClip" নামে listed)।
- **শেখা যাবে:** storyboard → composition pipeline-এর workflow design — script থেকে scene পরিকল্পনার পদ্ধতি।

---

## Clone হয়নি, কিন্তু গুরুত্বপূর্ণ

| Repo | কেন নেওয়া হয়নি / অবস্থা |
|---|---|
| **Vincentwei1021/video-shotcraft** (⭐ হাজারের ঘরে, একাধিক source-এ ভিন্ন সংখ্যা) | আগেই installed আছে skill হিসেবে: `~/workspace/custom-skills/video-shotcraft/` — 124+ shot card, Ink Press template (এই VM-এ render করে প্রমাণিত)। Duplicate clone করা হয়নি। |
| **remotion-dev official template repos** (template-audiogram, template-music-visualization, template-react-three-fiber ইত্যাদি) | আলাদা clone করা হয়নি — মূল `remotion` repo-র examples + `@remotion/three` package-এ একই technique-এর source আছে। দরকার হলে পরে পৃথকভাবে আনা যাবে। |
| **Onda** (70 component + 18 transition, remotion.dev resources-এ listed) | Resources page থেকে সঠিক GitHub path যাচাই করা যায়নি — অনুমান করে URL বানানো হয়নি। পরের round-এ খুঁজে আনা যাবে। |

## License নোট
- MIT/Apache-2.0 repo (remocn, remotion-animated, rendercomp-free, html-video) থেকে mechanics adapt করা তুলনামূলক নিরাপদ।
- Remotion নিজে custom license-এর — নিজের channel-এর commercial production-এ ব্যবহারের শর্ত `remotion-skills`-এর `remotion-license` skill-এ আছে, production শুরুর আগে পড়ে নিতে হবে।
- License অনিশ্চিত repo (rve-remotion-templates, anything2explainer, ali-abassi) থেকে সরাসরি code copy না করে mechanics শেখা + নিজের code লেখা — এই নীতিই নিরাপদ।
