# 3D Collection — GitHub (Part 1)

Owner-এর দেওয়া GitHub source থেকে 3D asset সংগ্রহ, 2026-12-03।
সব repo shallow clone (`--depth 1`) → `~/workspace/motion_lab/repos/`
Model file copy → `~/workspace/motion_lab/assets/models/<source-name>/` (glTF-এর ক্ষেত্রে .bin/texture companion সহ, relative path অক্ষত রেখে)

## Owner-এর দেওয়া ৫টা repo

| Repo | Clone | আসল model file | License | ধরন |
|---|---|---|---|---|
| devanshutak25/3d-resources | ✅ (14M, 554 files) | 0 | CC0 1.0 | শুধুই catalogue/database (yml data) — কোনো model নেই |
| madjin/awesome-cc0 | ✅ (144K) | 0 | CC0 1.0 | শুধুই list — এখান থেকেই নিচের pick গুলো নেওয়া |
| toxsam/open-source-3D-assets | ✅ (1.5M) | 0 | CC0 1.0 (registry data) | শুধুই list/database (JSON) — model নেই |
| mintdotgg/free-3d-models | ✅ (848K) | 0 | CC0 1.0 | শুধুই catalogue (catalog.json + md) — model নেই |
| bmwcarit/digital-car-3d | ✅ (704K) | **19 glTF** (BMW G05 গাড়ি: exterior, interior, doors, wheels, lights আলাদা mesh) | **CC BY 4.0** (attribution লাগবে) | আসল model → copy: `assets/models/bmw-digital-car/` (G05 folder পুরোটা, texture সহ) |

## List থেকে বাছাই করে আনা repo (awesome-cc0 + open-source-3D-assets-এর link ধরে)

| Repo | Clone | Model file (format অনুযায়ী) | License | Copy |
|---|---|---|---|---|
| M3-org/base-meshes (The Base Mesh) | ✅ 201M | **900 GLB** | CC0 1.0 | ✅ `assets/models/base-meshes/` (900 GLB, 44M) |
| M3-org/retro3d-assets (PSX low-poly) | ✅ 720M, 3,911 files | **1,294** = 579 FBX + 214 Blend + 146 GLB + 133 OBJ + 121 DAE + 101 STL | ⚠️ repo-তে LICENSE file নেই; awesome-cc0 list-এ CC0 হিসেবে catalogued — ব্যবহারের আগে যাচাই করা ভালো | ✅ `assets/models/retro3d-assets/` (texture সহ 440M) |
| ToxSam/cc0-models-Polygonal-Mind | ✅ 3.8G, 2,003 files | **991 GLB** | CC0 1.0 (License.md যাচাই করা) | ✅ `assets/models/cc0-polygonal-mind/` (991 GLB, companion সহ 2.2G) |
| ToxSam/open-source-avatars | ✅ 11M | 0 | CC0 1.0 (registry) | শুধুই registry/database — avatar model নেই, download link-এর data আছে |
| KhronosGroup/glTF-Sample-Assets (3d-resources catalogue-এও listed) | ✅ 2.4G, 2,590 files | **345** = 125 GLB + 220 glTF (~130টি sample model, একাধিক variant) | ⚠️ **মিশ্র** — প্রতি model-এর আলাদা license (`LICENSES/` folder: CC0, CC-BY, কিছু NC/custom ref) — commercial ব্যবহারের আগে প্রতি model-এর license দেখতে হবে | ✅ `assets/models/gltf-sample-assets/` (Models/ অংশ, texture সহ 1.4G) |

## যা আনা যায়নি (সত্যিটা লুকানো হয়নি)

| Repo | অবস্থা |
|---|---|
| PolygonalMind/initiative-opensource-release | ❌ একাধিকবার fetch disconnect (বিশাল full-project repo)। একই studio-র model গুলো cc0-models-Polygonal-Mind দিয়ে ইতিমধ্যে এসে গেছে, তাই ক্ষতি কম। |
| madjin/100avatars (300 CC0 VRM+FBX avatar) | ❌ git clone ও codeload tarball — দুই পদ্ধতিতেই বারবার ব্যর্থ (repo অত্যন্ত বড়)। Link: https://github.com/madjin/100avatars — পরে দ্রুত connection-এ আবার চেষ্টা করা যাবে। |

## হিসাব

- **নতুন repo clone: 10টা** (owner-এর 5 + list-pick 5)
- **নতুন model file assets/models/-এ: 3,549টা**
  - bmw-digital-car 19 + base-meshes 900 + retro3d-assets 1,294 + gltf-sample-assets 345 + cc0-polygonal-mind 991
- assets/models/ মোট এখন ~12G (আগের Kenney collection সহ সব format মিলিয়ে 15,368 model file)
- repos/ মোট এখন ~9.2G
- কোনো code run/install করা হয়নি; কোনো README/LICENSE file মোছা হয়নি (clean-up পরে centrally হবে)
