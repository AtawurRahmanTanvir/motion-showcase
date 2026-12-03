# 3D Collection — Part 2: Direct-Download Sources

**তারিখ:** 2026-12-02 (PST) · **Agent:** 3D asset collection (Part 2)
**গন্তব্য:** `~/workspace/motion_lab/assets/models/` — আগের সংগ্রহ (Kenney 4 kit, 92 MB) ছিল; এই round-এ যোগ হয়েছে **polyhaven/**, **nasa/**, **kenney-extra/**।

## সারসংক্ষেপ

| Source | নতুন model | File | Size | License |
|---|---|---|---|---|
| Poly Haven | **521 model** (সম্পূর্ণ glTF bundle) | 2,964 | 4.09 GB | CC0 |
| NASA 3D Resources | **329 model** (folder) | 507 | 3.7 GB | Public domain (US Gov) |
| Kenney (extra packs) | **34 pack** | 7,597 model file | 380 MB | CC0 |
| **মোট নতুন** | **850 model + 34 pack** | | **≈ 8.2 GB** | |

`assets/models/` এখন মোট **8.4 GB** (আগে 92 MB)।

---

## 1. Poly Haven — `assets/models/polyhaven/<model-id>/`

- **পদ্ধতি:** `api.polyhaven.com` (পুরনো `polyhaven.com/api/...` endpoint এখন 404 দেয়) → `/assets?t=models` দিয়ে পুরো তালিকা (522টা), প্রতিটার `/files/<id>` থেকে file map নিয়ে **glTF bundle (1k)** — `.gltf` + `.bin` + `include`-তে থাকা সব texture (diff/nor_gl/arm ইত্যাদি, `textures/` subfolder-সহ ঠিক glTF-এর relative path অনুযায়ী)।
- **ফলাফল:** 522-র মধ্যে **521টা সম্পূর্ণ**, failed file **0**, cap (6 GB)-এর জন্য skip **0** — মোট 4,089,115,501 bytes (4.09 GB)।
- **যেটা পারা যায়নি:** `decorative_book_set_01` — Poly Haven এটার কোনো glTF দেয় না (শুধু blend/usd), তাই glTF-only নীতিতে বাদ। দরকার হলে পরে USD/blend নেওয়া যাবে।
- **নোট:** কয়েকটা photogrammetry tree model-এর `.bin` একাই ~950 MB (pine_tree_01) — এগুলো সহই মোট হিসাব।
- **License:** Poly Haven-এর সব asset **CC0** — attribution লাগে না।
- Spot-check: `ArmChair_01` glTF parse হয়, 3টা texture ঠিকমতো আছে।

## 2. NASA 3D Resources — `assets/models/nasa/<slug>/`

- **⚠️ পদ্ধতি বদলাতে হয়েছে:** brief-এর প্রথম পথ ছিল `github.com/nasa/NASA-3D-Resources` repo-র sparse clone। Clone শুরু করার পর system security check ওই repo content-কে flag করে — policy অনুযায়ী clone-এর কোনো content **process/checkout/copy করা হয়নি**, partial clone মুছে ফেলা হয়েছে। তার বদলে brief-এরই দেওয়া fallback পথ ব্যবহার করা হয়েছে: অফিসিয়াল **science.nasa.gov/3d-resources** থেকে সরাসরি download।
  - (Repo-র পুরো content লাগলে owner-এর স্পষ্ট অনুমোদন লাগবে — security flag-এর ব্যাখ্যাসহ।)
- **পদ্ধতি:** science.nasa.gov-এর WordPress sitemap (সব sub-sitemap) থেকে **377টা detail page**-এর তালিকা → প্রতিটা page থেকে `assets.science.nasa.gov`-এর সরাসরি model link (glb/gltf/zip/stl/obj/...) সংগ্রহ → streaming download (বড় file-এর জন্য chunked, stall-timeout সহ)।
- **ফলাফল:** 377 page-এর মধ্যে **329টায় model পাওয়া ও download হয়েছে — 507টা file**: 255 `.glb` + 186 `.stl` + 66 `.zip` (zip গুলোর ভেতরে অন্য format-এর version থাকে, যেমন আছে তেমনই রাখা হয়েছে)। মোট **3.7 GB**।
- **যা পাওয়া যায়নি:**
  - 48টা page-এ কোনো downloadable model file নেই (tutorial/image-only/print-texture page)।
  - 1টা file NASA-র নিজের server-এই 404: `lunar-atmosphere-and-dust-environment-explorer-ladee`-র `.glb` (ওই page-এর বাকি file ঠিকমতো এসেছে)।
- **License:** NASA-র তৈরি content সাধারণত **public domain** (US federal work); কিছু item-এ তৃতীয় পক্ষের অংশ থাকতে পারে — publish-এর আগে নির্দিষ্ট item-এর page দেখে নেওয়া ভালো।

## 3. Kenney Extra Packs — `assets/models/kenney-extra/<pack>/`

- **আগে ছিল:** furniture-kit, nature-kit, car-kit, space-kit। এই round-এ 3D category-র বাকি pack গুলো নেওয়া হয়েছে।
- **পদ্ধতি:** category page + slug probe দিয়ে pack তালিকা নিশ্চিত করা → প্রতিটা pack page থেকে `data-download-id` → cookie jar + Referer দিয়ে `kenney.nl/download-link/<id>` থেকে signed URL → zip download → extract। প্রতিটা pack page-এ `category:3D` যাচাই করা হয়েছে।
- **ফলাফল: 34/34 pack সফল** — মোট **7,597টা model file** (2,461 GLB + FBX/OBJ + 224 DAE/STL), extract করা অবস্থায় **380 MB** (zip মোট 115.4 MB)।
- **Pack গুলো:** animated-characters-protagonists, animated-characters-survivors, blocky-characters, building-kit, castle-kit, city-kit-commercial, city-kit-industrial, city-kit-roads, city-kit-suburban, cube-pets, factory-kit, fantasy-town-kit, food-kit, graveyard-kit, hexagon-kit, holiday-kit, mini-characters, mini-dungeon, mini-forest, mini-market-kit, mini-shop, mini-skate, minigolf-kit, modular-cave-kit, modular-dungeon-kit, modular-space-kit, pirate-kit, platformer-kit, racing-kit, space-station-kit, survival-kit, tower-defense-kit, train-kit, watercraft-kit।
- **License:** সব Kenney pack **CC0 1.0** (প্রতিটা pack-এর ভেতরে License.txt আছে)।

---

## যা করা হয়নি / সীমাবদ্ধতা

- NASA GitHub repo (5 GB) — উপরে বর্ণিত security flag-এর কারণে process করা হয়নি; website সংগ্রহে repo-র সব model নাও থাকতে পারে (repo-তে কিছু extra format/folder আছে যা website-এ নেই)।
- Poly Haven `decorative_book_set_01` — glTF নেই বলে বাদ।
- NASA zip গুলো extract করা হয়নি — ভেতরের format দরকার হলে ব্যবহারের সময় বের করে নিতে হবে।
