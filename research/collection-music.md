# Music Collection — হিসাব ও যাচাই Report

**তারিখ:** 2026-12-03 · **পদ্ধতি:** প্রতিটা audio file-এ ffprobe দিয়ে duration মাপা হয়েছে (মোট 1,071 file)। কোনো file মোছা/সরানো হয়নি।

## সারসংক্ষেপ

| Source | Track | মোট Duration | Size | Broken | License |
|---|---|---|---|---|---|
| SoundSafari/CC0-1.0-Music → `assets/music/cc0-music/` | 905 audio (+1 CSV index) | **25 ঘণ্টা 27 মিনিট** (25.46 h) | 2.3 GB | 0 | CC0 1.0 |
| btahir/open-lofi → `assets/music/open-lofi/` | 166 audio | **7 ঘণ্টা 03 মিনিট** (7.05 h) | 532 MB | 0 | CC0 1.0 |
| **মোট** | **1,071 audio track** | **≈ 32.5 ঘণ্টা** (117,037 sec) | **≈ 2.83 GB** | **0** | দুটোই CC0 |

---

## 1. SoundSafari/CC0-1.0-Music → `assets/music/cc0-music/`

- **মোট file:** 906 (905 audio + `CATALOG_ALL_TRACKS.csv` index)
- **Format breakdown:**
  - MP3 — 770 track, 1,308.0 মিনিট
  - M4A — 106 track, 202.7 মিনিট
  - OGG — 29 track, 16.8 মিনিট
- **মোট duration:** 91,646.9 sec = **25 h 27 min** · সবচেয়ে লম্বা একক file: 6,494.7 sec (~1 h 48 min)
- **Source folder অনুযায়ী (local file):**
  - `freesound.org/` — 752 track, 1,121.7 মিনিট
  - `freepd.com/` — 142 track, 381.6 মিনিট
  - `pixbay.com/` — 11 track, 24.2 মিনিট
- **Broken / zero-duration:** broken (duration পাওয়া যায়নি) **0টা**। তবে 0.5 sec-এর কম 5টা file আছে — সবই freesound.org-এর one-shot SFX hit, গান নয় (valid file, নষ্ট নয়):
  - `freesound.org/369724__jofae__single-electro-beat.mp3` — 0.09s
  - `freesound.org/570636__bsp7176__food.mp3` — 0.13s
  - `freesound.org/487357__rvgerxini__soft-hit.mp3` — 0.26s
  - `freesound.org/371876__lzwasyc__box_open.mp3` — 0.29s
  - `freesound.org/517467__youaremyaardvark__e.mp3` — 0.46s
- **Catalog index নোট:** `CATALOG_ALL_TRACKS.csv`-এ মোট 9,290টা entry আছে — 1,082টা "downloaded", 8,208টা "catalog-only"। অর্থাৎ CSV-টা পুরো upstream corpus-এর index; local-এ আসল audio আছে 905টা। `chosic.com` ও `freemusicarchive.org`-এর track গুলো local-এ নেই, শুধু catalog-এ আছে। Upstream repo-র README অনুযায়ী পুরো corpus ~7,000 গান / ~40 GB — আমাদের local সংগ্রহ তার একটা subset।
- **License: CC0 1.0 Universal (যাচাই করা)** — GitHub repo metadata-তে license "Creative Commons Zero v1.0 Universal", repo root-এ LICENSE file আছে, README corpus-টাকে public-domain/CC0 music হিসেবে বর্ণনা করে (উৎস: freesound.org, Pixabay, Chosic, Free Music Archive, FreePD)। **Attribution লাগে না, commercial use চলবে।** সতর্কতা: এটা aggregated corpus — কোনো track ভুলভাবে CC0 হিসেবে শ্রেণিবদ্ধ হয়ে থাকলে upstream maintainer takedown-এর কথা বলেছে; বড় commercial release-এ নির্দিষ্ট track ব্যবহারের আগে একবার source site-এ যাচাই করা ভালো। (যাচাই পদ্ধতি: local clone `repos/CC0-1.0-Music`-এর working tree খালি — শুধু `.git` — তাই license যাচাই GitHub repo page থেকে করা হয়েছে।)

## 2. btahir/open-lofi → `assets/music/open-lofi/`

- **মোট file:** 166 MP3 (zip থেকে extract করা)
- **মোট duration:** 25,390.2 sec = **7 h 03 min** · গড় 153 sec/track · সবচেয়ে লম্বা 299.4 sec (~5 min)
- **Size:** 532 MB
- **Broken / zero-duration:** **0টা** — সবগুলো valid।
- **License: CC0 1.0 Universal (যাচাই করা)** — repo-র LICENSE file-এ পূর্ণ CC0 legal text আছে; README স্পষ্ট বলছে: কোনো attribution লাগে না, commercial সহ যেকোনো কাজে ব্যবহার চলবে। Provenance নোট: track গুলো repo owner Suno v5 দিয়ে তৈরি করে public domain-এ দান করেছেন; 10টা category (Focus, Seasons/Rain, Ambient, Soul, Late Night, Funk, Jazz Lounge, Chillhop, Asian/Zen, Hybrid/Cinematic)।
