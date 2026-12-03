# 3D Sources Catalogue — Part 3 (Owner-দেওয়া ৭টা Source যাচাই)

যাচাইয়ের তারিখ: 2026-12-02 (PST)। পদ্ধতি: প্রতিটা site-এর নিজের page/license page সরাসরি পড়া + যেখানে সরাসরি fetch সম্ভব হয়নি, সেখানে site-এর নিজের terms-এর উপর ভিত্তি করা তৃতীয়-পক্ষের যাচাইকৃত summary। **কোনো কিছু download করা হয়নি** — এটা শুধু catalogue।

⚠️ **সবচেয়ে গুরুত্বপূর্ণ সতর্কতা (পুরো catalogue-এর জন্য):** আমাদের channel monetized YouTube — অর্থাৎ **commercial use**। যেসব license-এ **NC (Non-Commercial)** বা **"personal use only"** আছে, সেগুলো monetized video-তে ব্যবহার করা যাবে না। প্রতিটা source-এর নিচে এটা আলাদা করে flag করা আছে।

---

## 1. PrintYourVehicle — https://printyourvehicle.com/

- **কী পাওয়া যায়:** আসল 3D model — শুধু গাড়ি (car)। 623+ car mesh, প্রতিটা Blender `.blend` format-এ, ৩টা variant সহ (full car / outer body shell / interior only)। আলাদা 4টা ready-to-print kit (Koenigsegg Jesko, Lamborghini Aventador SVJ, Lamborghini Countach, 2024 F1 car) ZIP-এ STL/3MF। ([source](https://printyourvehicle.com/models))
- **Free অংশ:** পুরোটাই free — কোনো paid tier নেই। ([source](https://printyourvehicle.com/))
- **Account:** লাগে না — "No account or signup required"। ([source](https://printyourvehicle.com/models))
- **License:** **CC BY-NC-SA 4.0** — অর্থাৎ credit দিতে হবে, derivative-এ একই license, আর **Non-Commercial**। ([source](https://printyourvehicle.com/models))
- **API / bulk:** নিজস্ব API নেই। তবে (ক) website থেকে সরাসরি ZIP download, (খ) GitHub org-এ তাদের open-source tooling আছে ([github.com/PrintYourVehicle](https://github.com/PrintYourVehicle)), (গ) Hugging Face-এ community dataset-এ 40টা preview mesh OBJ/STL/**GLB** format-এ সরাসরি download-যোগ্য ([huggingface.co/datasets/iamdyeus/Vehicle-Scan-Preview-Meshes](https://huggingface.co/datasets/iamdyeus/Vehicle-Scan-Preview-Meshes))।
- **আমাদের কাজে:** `.blend` → Blender দিয়ে GLB export করে three.js/Remotion-এ গাড়ির 3D turntable/explainer shot বানানো যেত — **কিন্তু দুটো বড় সমস্যা:** (1) NC license → monetized video-তে ব্যবহার নিষেধ; (2) mesh গুলো video game (Forza) থেকে extract করা, real car scan-ভিত্তিক — গাড়ির design/trademark car company-গুলোর, game asset-এর অধিকার publisher-এর ([source](https://github.com/PrintYourVehicle))। **সিদ্ধান্ত: শুধু reference/শেখার জন্য; production-এ ব্যবহার ঝুঁকিপূর্ণ ও license-বিরোধী।**

## 2. The-Blueprints.com — https://www.the-blueprints.com/

- **কী পাওয়া যায়:** মূলত **blueprint drawing (3/4/5-view vector drawing)** — আসল 3D model নয়। 31,000 vector template (cars, aircraft, tanks, phones ইত্যাদি)। পাশাপাশি free bitmap (PNG) blueprint-এর বড় সংগ্রহ। ([source](https://www.the-blueprints.com/))
- **Free অংশ:** Bitmap blueprint গুলো free; **vector drawing গুলো প্রায় সবই paid** (প্রতি drawing আলাদা দাম, cart-এ সর্বোচ্চ 30% পর্যন্ত discount)। ([source](https://www.the-blueprints.com/))
- **Account:** Download/upload-এর আগে **free membership বাধ্যতামূলক** ("Before any person or entity may upload or download any item... required to become a Member. Membership is free."); purchase-এর জন্যও account লাগে। ([source](https://www.the-blueprints.com/information/licenseagreement), [register page](https://www.the-blueprints.com/login/register/))
- **License:** ⚠️ **Free download করা content শুধু personal, non-commercial কাজে** ("Product/Content downloaded at no charge from THE-BP (free) may be used only for personal non-commercial applications" — EULA)। আলাদাভাবে **'Royalty Free' চিহ্নিত vector drawing** (paid) কিনলে তার নিজস্ব RF license-এ commercial use allowed (250,000 print copy পর্যন্ত সীমা, resale/redistribution নিষেধ)। ([source](https://www.the-blueprints.com/information/licenseagreement), [source](https://www.the-blueprints.com/information/royaltyfreelicense/))
- **API / bulk:** কোনো API বা bulk download পথ নেই — website থেকে একটা একটা করে।
- **আমাদের কাজে:** 3D model পাওয়া যায় না, কিন্তু drawing গুলো motion graphics-এ **"technical blueprint" aesthetic**-এর জন্য দারুণ reference/overlay হতে পারত (dimension line, multi-view layout, HUD-style callout)। **কিন্তু free tier personal-use-only** → monetized video-তে সরাসরি ব্যবহার করা যাবে না; শুধু modeling reference হিসেবে দেখা, অথবা দরকার হলে নির্দিষ্ট drawing-এর RF license কিনে ব্যবহার করা যায়।

## 3. DrawingDatabase — https://drawingdatabase.com/

- **কী পাওয়া যায়:** **Blueprint drawing** (আসল 3D model নয়) — মূলত vehicle (car, military, aircraft, spacecraft ইত্যাদি)-এর high-resolution multi-view drawing। Site-এ নিজস্ব browser-based **Blueprint Editor**-ও আছে: drawing crop/clean করে **SVG/DXF/PNG** export করা যায়। ([source](https://drawingdatabase.com/blueprint-editor/))
- **Free অংশ:** পুরো site-টাই free service — "The Drawing DataBase is a public service outreach program, FREE to the public anytime — there is no fee!" ([source — site-এর নিজের লেখার mirror](https://drawingdatabase.com.usitestat.com/))
- **Account:** Account-এর কোনো উল্লেখ পাওয়া যায়নি; drawing গুলো সরাসরি page থেকে পাওয়া যায় বলে মনে হয়। *(সীমাবদ্ধতা: আমাদের fetcher-কে site-এর firewall block করেছে, তাই download flow সরাসরি যাচাই করা যায়নি।)*
- **License:** Site-এর mirror-হওয়া লেখা অনুযায়ী "grants any entity the right to use this work for any purpose, without any conditions, unless such conditions are required by law" — অর্থাৎ CC0-ধাঁচের public-domain dedication। ([source](https://drawingdatabase.com.usitestat.com/)) ⚠️ **সতর্কতা:** অনেক drawing পুরনো magazine/book থেকে scan করা — মূল publisher-এর অধিকার আলাদা থাকতে পারে; site-এর dedication সেই অধিকার মুছে দেয় কিনা নিশ্চিত নয়। বাণিজ্যিক ব্যবহারের আগে নির্দিষ্ট drawing-টা যাচাই করা উচিত।
- **API / bulk:** API নেই। Page ধরে ধরে image download — তবে প্রতিটা category/tag page-এ অনেক drawing একসাথে তালিকাভুক্ত থাকে।
- **আমাদের কাজে:** 7টা source-এর মধ্যে blueprint drawing-এর জন্য এটাই সবচেয়ে খোলামেলা — SVG export পাওয়া গেলে Remotion-এ **animated blueprint/technical-drawing style** shot (line draw-on animation, dimension callout) সরাসরি বানানো যায়; আর 3D modeling-এর reference হিসেবেও সেরা। License-এর অনিশ্চয়তাটা মাথায় রেখে ব্যবহার করতে হবে।

## 4. Sketchfab (Free Models) — https://sketchfab.com/features/free-3d-models

- **কী পাওয়া যায়:** আসল 3D model — সব category (character, vehicle, architecture, nature, scan ইত্যাদি)। Sketchfab-এর নিজের ভাষায় **1 million+ free model** Creative Commons license-এ downloadable; Download API guidelines অনুযায়ী 700,000+ model CC license-এ download-যোগ্য। ([source](https://sketchfab.com/developers/download-api), [source](https://sketchfab.com/developers/download-api/guidelines))
- **Free অংশ:** Downloadable free model বিশাল, কিন্তু পুরো catalogue-এর সব model downloadable নয় — creator download enable করলেই কেবল পাওয়া যায়; search-এ "Downloadable" filter আছে।
- **Account:** **লাগে** — website download-এর জন্যও login দরকার, API-র জন্যও authenticated Sketchfab account বাধ্যতামূলক। নতুন user-রা (Dec 2025 থেকে) Epic Games account দিয়ে sign in করে। ([source](https://sketchfab.com/developers/download-api))
- **License:** **প্রতি model-এ আলাদা Creative Commons** — CC0, CC-BY (সবচেয়ে common), CC-BY-SA, CC-BY-NC ইত্যাদি। বেশিরভাগই commercial use allowed, কিন্তু **attribution বাধ্যতামূলক** (creator + Sketchfab credit, license asset-এর সাথেই রাখতে হয়; download-এ `license.txt` থাকে)। ⚠️ **NC variant গুলো monetized video-তে চলবে না** — filter করে CC0/CC-BY বেছে নিতে হবে। ([source](https://sketchfab.com/developers/download-api/guidelines))
- **API / bulk:** ✅ **Download API আছে** (REST, OAuth 2.0 — end-user-এর নিজের account token দিয়ে প্রতি model-এর time-limited download link; format: **glTF/GLB/USDZ** — source format FBX/OBJ API দিয়ে পাওয়া যায় না)। তবে ToS অনুযায়ী **scraping/bulk mining নিষিদ্ধ** — API দিয়ে, নিজের account দিয়ে, নিয়ম মেনেই সংগ্রহ করতে হবে। ([source](https://sketchfab.com/developers/download-api))
- **আমাদের কাজে:** **৭টার মধ্যে আমাদের pipeline-এর জন্য সবচেয়ে উপযোগী।** GLB সরাসরি three.js/Remotion-এ load হয়, কোনো conversion লাগে না; variety সবচেয়ে বেশি (props, environment, character, vehicle)। শর্ত: প্রতি model-এর license + attribution আমাদের asset register-এ record রাখতে হবে, NC বাদ দিতে হবে।

## 5. BlenderKit (এখন Blendkit) — https://www.blenderkit.com/

- **কী পাওয়া যায়:** আসল 3D model + material + HDRI + scene + brush + add-on — সব **Blender-native (`.blend`)**। মোট 150,000+ asset (free + paid মিলিয়ে)। দ্রষ্টব্য: BlenderKit 2026 সালের June-এ নাম বদলে **Blendkit** হয়েছে, site এখন blendkit.com; পুরনো blenderkit.com-ও সেখানেই যায়। ([source](https://www.blenderkit.com/), [source](https://the3dai.com/ai-3d-texturing/blog/free-blender-assets))
- **Free অংশ:** Free plan-এই বিশাল অংশ free — তৃতীয়-পক্ষের হিসাব অনুযায়ী ~23,800 free model, ~43,600 free material, ~5,100 free HDRI, ~1,170 free scene (সংখ্যা সময়ভেদে বদলায়)। বাকিটা paid "Full Plan" subscription। ([source](https://agentgid.com/assets/blendkit/))
- **Account:** **লাগে** — free account বানিয়ে Blender-এর ভিতরের add-on-এ login (API key) করলেই download শুরু হয়; website থেকে সরাসরি file download হয় না, **সব delivery add-on দিয়ে**। ([source](https://docs.blender.org/manual/ko/2.92/addons/3d_view/blenderkit.html))
- **License:** ঠিক **দুটো license** — (1) **Royalty Free** (BlenderKit-এর নিজস্ব): commercial use OK, credit লাগে না, কিন্তু asset-টা (পরিবর্তন করলেও) **resell/redistribute করা যাবে না**; (2) **CC0**: কোনো শর্ত নেই। প্রতি asset-এ কোনটা, তা page-এই লেখা থাকে, filter-ও করা যায়। ([source](https://agentgid.com/assets/blendkit/), [source](https://docs.blender.org/manual/ko/2.92/addons/3d_view/blenderkit.html))
- **API / bulk:** Public bulk-download API নেই — add-on-এর ভিতরের API শুধু add-on-এর নিজের কাজের জন্য (user-এর API key দিয়ে)। Mass collection করতে হলে add-on দিয়ে একটা একটা করে Blender-এ টেনে আনতে হবে।
- **আমাদের কাজে:** Quality সাধারণত খুব ভালো (curated/validated library), বিশেষ করে **material আর HDRI** আমাদের 3D scene-এর look-এর জন্য মূল্যবান। Workflow: Blender add-on → `.blend` → GLB export → Remotion। Account owner-এর নামে থাকতে হবে; subscription ছাড়াই free অংশটাই অনেক বড়।

## 6. CGTrader (Free Models) — https://www.cgtrader.com/free-3d-models

- **কী পাওয়া যায়:** আসল 3D model — marketplace, সব category; format প্রতি model-এ আলাদা (FBX, OBJ, MAX, blend, glTF ইত্যাদি)।
- **Free অংশ:** Free section-এ **150,000+ free model** (2026-এর September-এর হিসাব অনুযায়ী marketplace গুলোর মধ্যে সবচেয়ে বড় free section)। ([source](https://app.cinevva.com/guides/free-3d-model-sites))
- **Account:** **লাগে** — free model download করতেও free account sign-up বাধ্যতামূলক। ([source](https://app.cinevva.com/guides/free-3d-model-sites))
- **License:** **Seller-chosen** — Royalty Free / Royalty Free "No AI" / Editorial — প্রতি model-এর page-এ দেখে নিতে হয়। Royalty Free-তে commercial use allowed, কিন্তু model-কে নিজের বড় কাজের **ভিতরে incorporated** করে ব্যবহার করতে হয়; **raw file resale/redistribution নিষেধ**; অনেক model-এ **No-AI clause** আছে (AI training-এ ব্যবহার নিষেধ — আমাদের render-ভিত্তিক ব্যবহারে সাধারণত সমস্যা নয়, তবু শর্ত পড়তে হবে)। Editorial license-এর model commercial কাজে চলবে না। ([source](https://designblocs.com/resources/free-3d-models), [source](https://agentgid.com/assets/cgtrader/))
- **API / bulk:** OAuth2 API আছে (api.cgtrader.com — search/listing/manage), কিন্তু **bulk download শুধু application/partner access-এ**; automated crawling/spidering **স্পষ্টভাবে নিষিদ্ধ**। অর্থাৎ সংগ্রহ = website থেকে হাতে হাতে download। ([source](https://agentgid.com/assets/cgtrader/), [API docs](https://api.cgtrader.com/docs/_v1_models_get_43380.html))
- **আমাদের কাজে:** Volume সবচেয়ে বেশি — নির্দিষ্ট কোনো prop/vehicle/object অন্য কোথাও না পেলে এখানে পাওয়ার সম্ভাবনা বেশি। সতর্কতা: quality অসম (যাচাই ছাড়া নেওয়া যায় না), আর **`.max` format-এর model Blender/three.js-এ সরাসরি খোলে না** — FBX/OBJ/glTF আছে এমন model বেছে নিতে হবে।

## 7. TurboSquid (Free Models) — https://www.turbosquid.com/Search/3D-Models/free

- **কী পাওয়া যায়:** আসল 3D model — Shutterstock-মালিকানাধীন professional marketplace; free section-এ production-quality model (পরিষ্কার topology/UV)। Format প্রতি model-এ আলাদা (MAX, FBX, OBJ, blend, glTF)। ([source](https://app.cinevva.com/guides/free-3d-model-sites))
- **Free অংশ:** বড় free section আছে, তবে paid catalogue-এর তুলনায় ছোট; free model গুলো rotate হয় (আজ আছে, পরে নাও থাকতে পারে)। ([source](https://prenotofficial.hi3d.ai/blog/best-free-3d-model-websites))
- **Account:** **লাগে** — download-এর আগে free account sign-up; free model-ও cart/checkout flow দিয়ে নিতে হয়। ([source](https://app.cinevva.com/guides/free-3d-model-sites))
- **License:** Free model-ও **TurboSquid-এর standard Royalty-Free license**-এর অধীনে (paid-এর মতোই): commercial use (render, film, game) allowed, unlimited project, চিরস্থায়ী; কিন্তু **raw file redistribution নিষেধ**, end-user যেন file extract করতে না পারে সেভাবে ব্যবহার করতে হয়। কিছু model **Editorial Use only** — সেগুলো commercial কাজে চলবে না, page-এ label দেখতে হবে। Attribution লাগে না। ([source](https://app.cinevva.com/guides/free-3d-model-sites), [source](https://designblocs.com/resources/free-3d-models))
- **API / bulk:** Buyer-দের জন্য public download API পাওয়া যায়নি — website checkout-ই একমাত্র পথ। *(দ্রষ্টব্য: turbosquid.com সরাসরি আমাদের fetcher-এর জন্য policy-blocked ছিল, তাই এই অংশটা তৃতীয়-পক্ষের যাচাইকৃত license summary থেকে নেওয়া।)*
- **আমাদের কাজে:** Quality দরকার হলে (hero prop, realistic vehicle/interior) ভালো source; license render/film ব্যবহারে পরিষ্কার। সংগ্রহ ধীর — account দিয়ে একটা একটা করে।

---

## সারসংক্ষেপ তালিকা

| # | Source | যা পাওয়া যায় | Account ছাড়া download? | Owner-এর account লাগবে? | Monetized (commercial) ব্যবহার | API / Bulk পথ |
|---|---|---|---|---|---|---|
| 1 | PrintYourVehicle | 3D model (শুধু car, .blend/STL) | ✅ হ্যাঁ | না | ❌ **না** — CC BY-NC-SA (NC) + game-extracted IP ঝুঁকি | Website ZIP; HF dataset (40 GLB) |
| 2 | The-Blueprints.com | Blueprint drawing (vector paid / bitmap free) | ❌ না | ✅ Free membership (free tier personal-use only) | ❌ Free tier-এ না; paid RF vector-এ হ্যাঁ | নেই |
| 3 | DrawingDatabase | Blueprint drawing (high-res, SVG export সম্ভব) | ✅ সম্ভবত হ্যাঁ *(সরাসরি যাচাই firewall-এ আটকেছে)* | না (উল্লেখ পাওয়া যায়নি) | ⚠️ Site-এর dedication অনুযায়ী হ্যাঁ, কিন্তু scan-করা drawing-এর মূল অধিকার অনিশ্চিত | নেই |
| 4 | Sketchfab | 3D model (সব category, GLB/glTF) | ❌ না | ✅ Free account (Epic login) | ✅ CC0/CC-BY বেছে নিলে হ্যাঁ (attribution সহ); NC বাদ | ✅ Download API (OAuth, per-model); scraping নিষিদ্ধ |
| 5 | BlenderKit/Blendkit | 3D model + material + HDRI (.blend) | ❌ না | ✅ Free account (add-on login) | ✅ হ্যাঁ — RF বা CC0, credit লাগে না; resale নিষেধ | নেই (শুধু add-on) |
| 6 | CGTrader | 3D model (সব format) | ❌ না | ✅ Free account | ✅ RF license-এ হ্যাঁ (incorporated করে); Editorial বাদ | API আছে, কিন্তু bulk শুধু partner access-এ; crawling নিষিদ্ধ |
| 7 | TurboSquid | 3D model (pro quality) | ❌ না | ✅ Free account | ✅ RF license-এ হ্যাঁ; Editorial বাদ | নেই |

### এক নজরে সিদ্ধান্ত

- **Account ছাড়াই এখন usable:** PrintYourVehicle (কিন্তু NC license — শুধু reference, production-এ নয়) আর DrawingDatabase (drawing; license-এর অনিশ্চয়তা নোট করে)।
- **Owner-এর free account লাগবে (একবার বানালেই হবে):** Sketchfab, BlenderKit, CGTrader, TurboSquid, The-Blueprints.com।
- **Production-এর জন্য সেরা মূল্য:** Sketchfab (GLB সরাসরি pipeline-এ + API) > BlenderKit (quality/material/HDRI) > CGTrader ও TurboSquid (নির্দিষ্ট prop দরকার হলে)।
- **শুধু reference হিসেবে রাখার মতো:** The-Blueprints.com ও DrawingDatabase (blueprint aesthetic/modeling reference), PrintYourVehicle (car shape reference)।
