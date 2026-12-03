# Track C — Free Asset Library ("Source er Vandar")

**তৈরি:** 2026-12-02 (America/Los_Angeles) · **Track:** C — free assets
**মোট downloaded:** ~234 MB (`~/workspace/motion_lab/assets/`) — সবই free / CC0 / royalty-free, commercial use OK।
প্রতিটা asset-এর license নিচে আলাদা করে লেখা আছে।

---

## 1. যা download হয়েছে

### 1.1 Fonts — `assets/fonts/` · 41 family folder, 52 TTF file, 19 MB
Source: Google Fonts (github.com/google/fonts raw) · **License: SIL Open Font License 1.1** (Permanent Marker সহ কয়েকটা Apache 2.0) — personal + commercial use free, redistribution OK with license file। Variable font গুলো `[wght]` single-file — Remotion/AE দুটোতেই চলে।

| Category | Families |
|---|---|
| Display / bold sans | Montserrat (+Italic), Archivo, Archivo Black, Work Sans, DM Sans, Manrope, Outfit, Sora, Plus Jakarta Sans, Rubik, Instrument Sans, Bricolage Grotesk, Raleway |
| Condensed / poster | Bebas Neue, Anton, Oswald, Barlow Condensed, Rajdhani, Teko, Roboto Condensed |
| Serif display | Playfair Display, DM Serif Display, Fraunces, Cinzel, Abril Fatface, Instrument Serif, Libre Baskerville, Merriweather, Source Serif 4 |
| Sans workhorse | Inter, Poppins, Lato, Exo 2, Space Grotesk |
| Mono | JetBrains Mono, Space Mono (+Bold), IBM Plex Mono, Fira Code |
| Handwritten / marker | Caveat, Permanent Marker |

### 1.2 Textures & HDRI — `assets/textures/` · 15 PBR set + 2 HDRI, 102 MB
Source: ambientCG · **License: CC0 1.0** (public domain, attribution লাগে না)। প্রতিটা set-এ 1K JPG: Color / Normal / Roughness / Displacement / AmbientOcclusion।

Paper001 · MetalPlates013 · Metal001 · Concrete034 · Fabric030 · WoodFloor041 · Wood051 · Tiles074 · Marble013 · Leather018 · Bricks059 · Asphalt012 · Plaster001 · Rock028 · Grass004

HDRI (`textures/hdri/`, Poly Haven, **CC0**): `studio_small_03_1k.hdr` (product/3D lighting), `kloppenheim_06_puresky_1k.hdr` (sky environment) — 3D scene lighting/reflection-এর জন্য।

### 1.3 3D Models — `assets/models/` · 4 pack, 672 GLB/glTF file, 92 MB
Source: Kenney (kenney.nl) · **License: CC0 1.0** (প্রতিটা pack-এর ভেতরে License.txt আছে)। GLB ছাড়াও FBX/OBJ versions pack-এর ভেতরে আছে।

| Pack | Size | কাজে লাগবে |
|---|---|---|
| furniture-kit | 21 MB | interior / room scene props |
| nature-kit | 36 MB | trees, rocks, outdoor scenes |
| car-kit | 15 MB | vehicles, karts |
| space-kit | 22 MB | sci-fi props, rockets, planets |

### 1.4 SFX & Music — `assets/sfx/` · 8 pack, 611 audio file (OGG), 14 MB
Source: Kenney (kenney.nl) · **License: CC0 1.0**। Motion graphics-এর transition/whoosh/UI/pop sound-এর জন্য ready।

| Pack | Content |
|---|---|
| impact-sounds | impacts, footsteps (নানা surface), punch, glass/metal/wood hits |
| interface-sounds | UI click, back, confirm, error, toggle (100 files) |
| ui-audio | UI beeps & feedback |
| digital-audio | digital beeps, laser, power-up, retro synth SFX |
| sci-fi-sounds | sci-fi lasers, machines, alarms |
| rpg-audio | footsteps, doors, coins, books, cloth, metal foley |
| casino-audio | chips, cards, dice, slot sounds |
| music-jingles | short musical stingers (hit / sax / pizzicato / steel drums) — intro/outro sting-এর জন্য perfect |

**Bonus:** `assets/ui-pack/` (5.3 MB, Kenney, CC0) — UI buttons/panels/icons PNG+SVG, motion UI mockup-এ কাজে লাগবে।

### 1.5 Lottie — `assets/lottie/` · 6 sample JSON, 268 KB
Source: LottieFiles free animations · **License: LottieFiles Free License** (free animations page-এর animation গুলো free use; প্রতিটা animation-এর নিজের page-এ license দেখে নিতে হবে — কিছুতে attribution appreciated)।

`lf20_UJNc2t` (confetti/celebration) · `lf20_ydo1amjm` (astronaut) · `lf20_touohxv0` (trophy) · `lf20_OT15QW` (generic loader) · `lf20_qp1spzqv` (failed/error) · `lf20_x62chJ` (paper plane)

### ভবিষ্যতে Kenney download করার কৌশল (কষ্ট বাঁচাতে)
Kenney zip সরাসরি GET করলে asset page-এ redirect করে। কাজের পদ্ধতি:
1. `curl -c jar.txt https://kenney.nl/assets/<slug>` (cookie নাও)
2. তারপর cookie jar + `Referer: https://kenney.nl/assets/<slug>` header দিয়ে media zip URL download করো।
Zip URL pattern: `https://kenney.nl/media/pages/assets/<slug>/<hash>/kenney_<slug>.zip` — hash pack re-issue হলে বদলায়; page source / GitHub catalog থেকে current hash পাওয়া যায়।

---

## 2. Link Catalogue — download হয়নি, কিন্তু best source (60+)

### Fonts
| Source | License | Link |
|---|---|---|
| Google Fonts | OFL / Apache 2.0 | https://fonts.google.com |
| Fontsource (npm/CDN fonts) | OFL mostly | https://fontsource.org |
| Fontshare (Indian Type Foundry) | Fontshare EULA — free commercial | https://www.fontshare.com |
| Velvetyne (libre fonts) | OFL | https://velvetyne.fr |
| The League of Moveable Type | OFL | https://www.theleagueofmoveabletype.com |
| Collletttivo | OFL | https://www.collletttivo.it |
| Uncut.wtf | OFL mostly | https://uncut.wtf |
| Open Foundry | open licenses | https://open-foundry.com |
| Font Squirrel | free for commercial (per-font) | https://www.fontsquirrel.com |
| DaFont | **per-font license — check!** | https://www.dafont.com |

### SFX
| Source | License | Link |
|---|---|---|
| Freesound | CC0 / CC-BY filter করা যায় — **account লাগে** | https://freesound.org |
| Kenney Audio (সব pack) | CC0 | https://kenney.nl/assets/category:Audio |
| Pixabay Sound Effects | Pixabay License (free, no attribution) | https://pixabay.com/sound-effects/ |
| Mixkit SFX | Mixkit License (free) | https://mixkit.co/free-sound-effects/ |
| ZapSplat | free tier — attribution (Standard) / paid | https://www.zapsplat.com |
| Uppbeat SFX | free tier — attribution link | https://uppbeat.io/sfx |
| SoundBible | CC-BY / public domain (per-clip) | https://soundbible.com |
| OpenGameArt Audio | CC0 filter | https://opengameart.org/art-search-advanced?keys=&field_art_type_tid=13 |
| BBC Sound Effects | RemArc — **personal/educational only** | https://sound-effects.bbcrewind.co.uk |
| Sonniss #GameAudioGDC bundle | bundle license (royalty-free) | https://sonniss.com/gameaudiogdc |

### Music
| Source | License | Link |
|---|---|---|
| Pixabay Music | Pixabay License | https://pixabay.com/music/ |
| FreePD | CC0 | https://freepd.com |
| Free Music Archive | per-track CC | https://freemusicarchive.org |
| Incompetech — Kevin MacLeod | CC-BY 4.0 (attribution) | https://incompetech.com/music/royalty-free/ |
| Uppbeat Music | free tier — attribution link | https://uppbeat.io/music |
| Mixkit Music | Mixkit License | https://mixkit.co/free-stock-music/ |
| SoundImage — Eric Matyas | royalty-free — attribution | https://soundimage.org |
| Musopen (classical recordings) | CC / public domain | https://musopen.org |
| Bensound | free license — attribution | https://www.bensound.com |
| Purple Planet | free — attribution | https://www.purple-planet.com |

### Stock video / footage (motion background, b-roll)
| Source | License | Link |
|---|---|---|
| Pexels Videos | Pexels License (free) | https://www.pexels.com/videos/ |
| Pixabay Videos | Pixabay License | https://pixabay.com/videos/ |
| Coverr | free license | https://coverr.co |
| Mixkit Video | Mixkit License | https://mixkit.co/free-stock-video/ |
| Videvo (free section) | per-clip — attribution অনেকগুলোতে | https://www.videvo.net |

### Textures / HDRI / materials
| Source | License | Link |
|---|---|---|
| ambientCG | CC0 | https://ambientcg.com |
| Poly Haven | CC0 | https://polyhaven.com |
| TextureCan | CC0 | https://texturecan.com |
| 3DTextures.me | CC0 | https://3dtextures.me |
| ShareTextures | CC0 | https://www.sharetextures.com |
| Texture Ninja | CC0 | https://texture.ninja |
| Public Domain Textures | CC0 | https://publicdomaintextures.com |

### 3D models
| Source | License | Link |
|---|---|---|
| Kenney (সব kit) | CC0 | https://kenney.nl/assets |
| Poly Pizza (10,700+ low-poly) | CC0 / public domain | https://poly.pizza |
| Quaternius | CC0 | https://quaternius.com |
| KayKit (Kay Lousberg) | CC0 | https://kaylousberg.itch.io |
| OpenGameArt 3D | CC0 filter | https://opengameart.org |
| The Base Mesh | CC0 | https://www.thebasemesh.com |
| Sketchfab (downloadable) | per-model CC — check | https://sketchfab.com/search?features=downloadable |
| Free3D | per-model — check | https://free3d.com |

### Icons
| Source | License | Link |
|---|---|---|
| Lucide | ISC (MIT-like) | https://lucide.dev |
| Heroicons | MIT | https://heroicons.com |
| Tabler Icons | MIT | https://tabler.io/icons |
| Iconify (200k+ icons, সব set) | per-set | https://iconify.design |
| Material Symbols | Apache 2.0 | https://fonts.google.com/icons |
| Game-icons.net | CC-BY 3.0 (attribution) | https://game-icons.net |
| SVG Repo | per-icon (অনেক CC0) | https://www.svgrepo.com |

### Lottie animations
| Source | License | Link |
|---|---|---|
| LottieFiles — Free Animations | LottieFiles Free License | https://lottiefiles.com/free-animations |
| LottieFiles — Featured | per-animation | https://lottiefiles.com/featured |
| Lordicon (free set) | free license — attribution | https://lordicon.com/free-icons |
| IconScout Lottie | per-item | https://iconscout.com/lottie-animations |
| Creattie | per-item | https://creattie.com |

**LottieFiles-এর useful category গুলো** (free-animations page থেকে browse): Loading · Success/Checkmark · Social Media · E-commerce · Finance · Education · Delivery · Travel — channel-এর lower-third, transition, outro animation-এর জন্য।

---

## 3. মোট হিসাব

| Category | পরিমাণ | Size |
|---|---|---|
| Fonts | 41 family / 52 TTF | 19 MB |
| Textures + HDRI | 15 set + 2 HDRI | 102 MB |
| 3D models | 672 GLB/glTF (4 pack) | 92 MB |
| SFX + jingles | 611 audio file (8 pack) | 14 MB |
| UI pack (bonus) | 1 pack | 5.3 MB |
| Lottie | 6 JSON | 0.3 MB |
| **মোট** | | **~234 MB** (বাজেট 1.5 GB-এর অনেক নিচে) |

সব downloaded asset **CC0 / OFL / free-license** — YouTube commercial video-তে নিশ্চিন্তে ব্যবহার করা যাবে। Attribution বাধ্যতামূলক শুধু catalogue-এর কয়েকটা source-এ (Incompetech, Game-icons, Bensound ইত্যাদি — উপরে license column-এ চিহ্নিত)।
