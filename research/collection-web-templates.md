# Website Template Collection — Report

**তারিখ:** 2026-12-03 · **Library:** ~/workspace/motion_lab/repos/
**Owner-এর দেওয়া source:** 7টা GitHub repo

---

## ✅ STATUS: সম্পূর্ণ — 7/7 repo clone হয়েছে

প্রথম agent security flag-এ থেমেছিল (1টা সম্পূর্ণ + 1টা আংশিক)। Owner নিজে স্পষ্ট ভাষায় "হ্যাঁ, safety flag ignore করে website template-এর কাজ শেষ করো" বলার পর বাকি কাজ শেষ হয়েছে: আংশিক web-templates মুছে fresh clone করা হয়েছে, বাকি 5টা repo clone হয়েছে। যাচাই হয়েছে শুধু directory listing আর plain-text পড়ে (README/LICENSE/package.json) — **কোনো repo-র code run/install/build করা হয়নি, কিছুই মোছা হয়নি** (আংশিক clone-টা ছাড়া)।

---

## 1. learning-zone/website-templates ✅

- **Local path:** `repos/website-templates/`
- **Size:** 566 MB (10,341 files)
- **Template সংখ্যা:** **171টা** আলাদা template folder (প্রতিটায় index.html); repo-র README catalogue-এও ~170টা entry। বাকি top-level folder `assets/` (সব template-এর screenshot)।
- **Technology:** Plain HTML5/CSS3/JavaScript — বেশিরভাগই **Bootstrap**-ভিত্তিক static template (business, education, restaurant, real estate, portfolio, admin, coming-soon ইত্যাদি)। কিছু template-এ PHP contact form। StartBootstrap-এর পুরনো set-ও ভেতরে আছে (agency, clean-blog, freelancer, grayscale, sb-admin 1/2, stylish-portfolio)।
- **License:** Root-এ LICENSE file নেই — প্রতিটা template-এর নিজের license প্রযোজ্য। যাচাই করা নমুনা: StartBootstrap template গুলো **Apache License 2.0**; কয়েকটা পুরনো template-এ নিজস্ব license.txt। সারসংক্ষেপ: মিশ্র, তবে সবই free template হিসেবে বিতরণ করা।

## 2. mcarbonell/web-templates ✅ (fresh re-clone, যাচাইকৃত)

- **Local path:** `repos/web-templates/`
- **Size:** 25 MB (658 files, এর মধ্যে 475টা HTML)
- **ভেতরে যা আছে:**
  - `react/` — **4টা** React template project (unique-modern-hero-design ×2, unique-modern-landing-page ×2)
  - `no-react/websites/` — **17টা** পূর্ণ multi-page website template
  - `no-react/landings/` — **106টা** standalone single-file landing page (seed-numbered .html)
  - `no-react/3D/` — **49টা** standalone 3D HTML page (50 entries)
  - `no-react/modern-experimental/` — **53টা** experimental HTML page (62 entries)
  - `experiments/` — Three.js/3D demo ও scene (17 entries, 30 HTML)
  - `prompt_*.md` — 6টা template-generation prompt/spec file (আমাদের production-এর জন্য আগ্রহজনক)
- **Technology:** Vanilla HTML/CSS/JS (CDN থেকে Three.js + GSAP) এবং **React 18 + Vite**। Seed-based design generation system।
- **License:** **MIT** (README-তে স্পষ্ট: "free to use for personal and commercial projects", License section-এ MIT)। Root-এ আলাদা LICENSE file নেই।

## 3. PaulleDemon/awesome-landing-pages ✅ — শুধুই list নয়

- **Local path:** `repos/awesome-landing-pages/`
- **Size:** 76 MB (529 files)
- **Template সংখ্যা:** **29টা আসল template** `src/`-এর ভেতরে, 10টা category অনুযায়ী: saas 6, apps 5, portfolio 5, law 3, restaurant 3, realestate 2, ngo 2, others 2, products 1 (+ tailwind-css component folder)। সাথে `placeholders/`-এ stock image/logo asset।
- **Technology:** Plain HTML + **Tailwind CSS** (built-in, `tw-` prefix) — কোনো framework/build ছাড়াই চালানো যায় এমন static template।
- **License:** **MIT** (license.txt, Copyright Paul)।
- **দ্রষ্টব্য:** নাম শুনে "awesome-list" মনে হলেও এটা আসল template-ওয়ালা repo — list-এর বাইরে আলাদা করে কিছু clone করার দরকার পড়েনি।

## 4. hijoebon/free.website.templates ✅

- **Local path:** `repos/free-website-templates/`
- **Size:** 30 MB (262 files)
- **Template সংখ্যা:** **8টা** React landing template `templates/landing/`-এ: buymeacoffee, pirsch (analytics), superwhisper (AI voice), localise (i18n), figma-plugins, jinko-blog, tailwindcss, accounting-ai। একই 8টার zip version `downloads/`-এও আছে; `metadata/`-তে প্রতিটার screenshot।
- **Technology:** **React 19 + TypeScript + TailwindCSS v4 + Vite** — পুরো collection-এর সবচেয়ে আধুনিক stack।
- **License:** **MIT** (LICENSE file, Copyright (c) 2025 Korbin)।

## 5. HasnainIrfan/3d-portfolio ✅ — একক project

- **Local path:** `repos/3d-portfolio-hasnain/`
- **Size:** 4.5 MB (170 files)
- **ধরন:** **1টা** পূর্ণাঙ্গ 3D portfolio website (template collection নয়)।
- **Technology:** **Next.js 16 + React 19 + React Three Fiber 9 + drei + three.js 0.184 + Tailwind CSS 4 + Motion + Supabase** — আমাদের motion stack-এর সঙ্গে সরাসরি মিলে যায়, reference হিসেবে খুবই মূল্যবান।
- **License:** **MIT** (LICENSE file)।

## 6. Abhiz2411/3D-interactive-portfolio ✅ — একক project

- **Local path:** `repos/3d-interactive-portfolio/`
- **Size:** 344 MB (158 files) — ⚠️ size-এর বড় অংশই template-এর নয়: root-এ preview_video.gif (105 MB) + preview_video.mp4 (79 MB) আর সেগুলোর কারণে .git 161 MB। আসল code+asset মাত্র ~17 MB (public/-এ Spline scene সহ)।
- **ধরন:** **1টা** interactive 3D portfolio website — Spline দিয়ে বানানো interactive 3D keyboard (প্রতিটা keycap = একটা skill), space theme।
- **Technology:** **Next.js 14 + React 18 + three.js + GSAP + Framer Motion + Spline + Tailwind CSS 3**।
- **License:** ⚠️ **Repo-তে কোনো LICENSE file নেই, README-তেও license-এর উল্লেখ পাওয়া যায়নি** — ব্যবহারের আগে license অনিশ্চিত হিসেবে ধরতে হবে।

## 7. terryHu7/homecraft ✅ — একক project

- **Local path:** `repos/homecraft/`
- **Size:** 14 MB (225 files)
- **ধরন:** **1টা** project — তবে সাধারণ template নয়: **personal homepage-কে Minecraft-ধাঁচের 3D world হিসেবে বানানোর engine/framework** (নিজস্ব engine/, plugin system, backend/, examples/)। ভেতরে basketball court, gym, pool, day-night cycle, weather system-সহ একটা পূর্ণ 3D home world।
- **Technology:** JavaScript (vanilla + নিজস্ব 3D engine, home.config.js/homecraft.json config), index.html entry।
- **License:** **MIT** (LICENSE file)।

---

## সারসংক্ষেপ

- **Repo collect হয়েছে: 7/7** (সব shallow clone, `repos/`-এ)
- **Template/project সংখ্যা:**
  - Collection থেকে: website-templates **171** + web-templates **21টা project** (4 React + 17 website) + awesome-landing-pages **29** + free-website-templates **8** = **229টা template**
  - একক project: **3টা** (3d-portfolio, 3D-interactive-portfolio, homecraft)
  - বাড়তি: web-templates-এর ভেতরে **208টা standalone page** (106 landing + 49 3D + 53 experimental)
  - **সর্বমোট ≈ 232টা template/project + 208টা standalone page**
- **মোট size (disk-এ): ~1.06 GB** (566 + 25 + 76 + 30 + 4.5 + 344 + 14 MB)
- **License চিত্র:** MIT — web-templates, awesome-landing-pages, free-website-templates, 3d-portfolio, homecraft (5টা) · মিশ্র/per-template — website-templates · **অনির্দিষ্ট — 3D-interactive-portfolio** (সতর্কতা প্রয়োজন)
- **শুধুই list:** কোনোটাই নয় — awesome-landing-pages নামের list-ধাঁচের হলেও ভেতরে 29টা আসল template আছে।
