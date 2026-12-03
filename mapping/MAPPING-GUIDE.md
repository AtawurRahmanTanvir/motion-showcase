# Mapping Guide — Motion Lab-এ কী কোথায় আছে, কীভাবে খুঁজবে

এই guide-টা মানুষের জন্য — কোনো technical জ্ঞান লাগবে না। Library-র প্রতিটা জিনিসের
হিসাব রাখা আছে `mapping/` folder-এর CSV file গুলোতে। CSV মানে একটা বড় তালিকা —
Excel, Google Sheets বা যেকোনো spreadsheet app-এ খুললেই সারি-কলামে দেখা যাবে,
আর ওপরে **Filter** চালু করে বা **Ctrl+F** চেপে খুঁজলেই যেকোনো জিনিস পাওয়া যাবে।

---

## কোন CSV-তে কী আছে

| CSV file | ভেতরে কী | কয়টা row |
|---|---|---|
| `library-map.csv` | **Master index** — পুরো library-র বড় ছবি। প্রতিটা category/collection-এর একটা করে row: কী, কোথায়, কয়টা item, মোট size, license | 52 |
| `models.csv` | প্রতিটা **3D model file**-এর row — নাম, কোন collection, ঠিক কোন folder-এ, format, size, license | 15,279 |
| `logos-icons.csv` | প্রতিটা **logo আর icon** — brand logo গুলো একটা একটা করে; Iconify-র জন্য প্রতি icon-set এক row (ভেতরে কয়টা icon তাও লেখা) | 21,570 |
| `audio.csv` | প্রতিটা **music track আর sound effect** — নাম, duration (কত সেকেন্ডের), format, license | 1,823 |
| `repos.csv` | 55টা **code repo** — কোনটা কী কাজের, ভেতরের কোন অংশটা usable, license, আসল GitHub link | 55 |
| `assets-misc.csv` | বাকি সব — **font, texture, Lottie, overlay, map data, gradient, UI pack, photo (reference), template, tool (Blender), research report** | 136 |

## প্রতিটা column মানে কী

- **name** — জিনিসটার নাম
- **category** — এটা কী ধরনের জিনিস (3D model / brand logo / music / font...)
- **collection** — কোন সংগ্রহের অংশ (যেমন `polyhaven`, `kenney-extra`, `simple-icons`)
- **path** — `motion_lab` folder থেকে ঠিক কোথায় আছে। যেমন `assets/models/car-kit/...` মানে motion_lab → assets → models → car-kit
- **format** — file-এর ধরন (GLB, SVG, MP3...)
- **size_bytes** — file-এর size (byte-এ)
- **license** — ব্যবহারের অনুমতি: `CC0` মানে সম্পূর্ণ free, creditও লাগে না। `CC BY` মানে credit দিতে হবে। "check before commercial use" লেখা থাকলে video-তে ব্যবহারের আগে যাচাই করতে হবে
- **source** — কোথা থেকে এসেছে
- **notes** — বিশেষ তথ্য (যেমন "converted from FBX", "REFERENCE ONLY")

---

## উদাহরণ দিয়ে খোঁজা শেখা যাক

**উদাহরণ ১: একটা গাড়ির 3D model লাগবে**
→ `models.csv` খোলো → **collection** column-এ filter দাও `car-kit` (Kenney-র গাড়ি)
বা `bmw-digital-car` (আসল BMW model)। নাম দিয়ে খুঁজতেও পারো — **name** column-এ
`ambulance`, `taxi` লিখে Ctrl+F। পছন্দের row-এর **path** দেখে সেই file-টাই নাও।

**উদাহরণ ২: Apple-এর logo লাগবে**
→ `logos-icons.csv` খোলো → **name**-এ `apple` খোঁজো। তিন জায়গায় পাবে:
`simple-icons` (সবচেয়ে পরিষ্কার, একটাই SVG), `thesvg` (অনেক variant),
`gilbarbara-logos`। সাধারণত simple-icons-এরটাই সেরা।

**উদাহরণ ৩: Video-র জন্য background music লাগবে**
→ `audio.csv` খোলো → **category** = `music` filter দাও → **duration_sec**
column দেখে পছন্দমতো লম্বা/ছোট track বাছো। দুটো collection-ই CC0 — free ব্যবহার।

**উদাহরণ ৪: বৃষ্টির বা বিস্ফোরণের sound effect লাগবে**
→ `audio.csv`-তে **category** = `sound effect`, তারপর নামে `rain`, `explosion`
খোঁজো। Pack অনুযায়ী ভাগ করা আছে — যেমন `impact-sounds`, `sci-fi-sounds`।

**উদাহরণ ৫: একটা দেশের পতাকা লাগবে**
→ `logos-icons.csv`-তে **collection** = `flag-icons`, নামে দেশের নাম খোঁজো
(যেমন `bangladesh`)। প্রতি পতাকার দুটো আকার আছে — চৌকো (1x1) আর আয়ত (4x3)।

**উদাহরণ ৬: যেকোনো ধরনের icon (তীর, তারা, ক্যামেরা...)**
→ `logos-icons.csv`-তে **collection** = `lucide` বা `heroicons` খোঁজো — এগুলো
তৈরি SVG file। আরো বেশি option চাইলে Iconify-র row গুলো দেখো — 289টা set-এ
মোট **5,90,165টা icon** আছে (JSON আকারে, প্রয়োজনে SVG বানিয়ে নেওয়া যায়)।

**উদাহরণ ৭: একটা তৈরি Remotion scene/component লাগবে**
→ `repos.csv` খোলো — `remocn` (790টা তৈরি scene component), `ali-abassi-remotion-templates`
(1,000টা template), `rendercomp-free`, `swiftclip` — প্রতিটার notes-এ লেখা আছে
ভেতরে কী কী usable আছে।

**উদাহরণ ৮: Website template লাগবে**
→ `repos.csv`-তে `website-templates` (171টা তৈরি template), `awesome-landing-pages`
(29টা landing page), `free-website-templates` (আধুনিক React template) দেখো।

---

## জানা দরকার এমন ৩টা কথা

1. **সব 3D model এখন GLB format-এ** — সরাসরি Remotion/three.js-তে load করা যায়।
   শুধু 128টা file convert হয়নি (111 DAE + 17 FBX) — সেগুলোর notes-এ
   "kept in original format" লেখা আছে। NASA-র 66টা model ZIP-এর ভেতরে — unzip করে নিতে হবে।
2. **License-এ সতর্ক থাকতে হবে যেখানে:** `gltf-sample-assets` (মিশ্র license),
   `retro3d-assets` (যাচাই হয়নি), `bmw-digital-car` (credit লাগবে)।
   বাকি প্রায় সবই CC0 — নিশ্চিন্তে ব্যবহার করা যায়।
3. **Photo folder-টা reference only** — ওখানে আসল ছবি নেই, শুধু link-এর হিসাব।
   আসল মানুষের ছবি আমাদের কোনো production-এ ব্যবহার হয় না।

---

*এই mapping তৈরি হয়েছে 2026-12-03 তারিখে, library-র dedupe → GLB conversion →
repo slimming শেষ হওয়ার পরের চূড়ান্ত অবস্থা থেকে। নতুন কিছু যোগ হলে mapping
আবার update করতে হবে।*
