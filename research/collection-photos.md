# Photo Dataset Collection — Report

**Date:** 2026-12-03
**Task:** Owner (akon)-এর order অনুযায়ী দুটো celebrity photo dataset Motion Lab library-তে collect করা।
**Status:** ⚠️ দুটো repo-ই clone হয়েছে, কিন্তু **কোনোটাতেই আসল image file নেই** — দুটোই শুধু link/script-ওয়ালা pointer repo। কোনো download script run করা হয়নি, কোনো image download-ও হয়নি।

---

## 1. images-of-celebs/images-of-celebs

| Item | Detail |
|---|---|
| Clone location | `~/workspace/motion_lab/repos/images-of-celebs/` (shallow, `--depth 1`) |
| Repo size | 128 KB (`.git` সহ) |
| Working tree files | শুধু `README.md` (1 file) |
| **আসল image file** | **0 টা** |
| Assets copy | `~/workspace/motion_lab/assets/photos/images-of-celebs/` — কোনো image নেই বলে copy করার কিছু ছিল না; শুধু `REFERENCE_ONLY.txt` রাখা হয়েছে |

**Repo-র ভেতরে যা আছে:** একটাই README, যেখানে 9 জন ব্যক্তির নামের পাশে আলাদা আলাদা Google Drive download link দেওয়া আছে। ছবিগুলো repo-তে নয়, ওই external Drive link-গুলোতে থাকে। README অনুযায়ী ছবিগুলো FFHQ dataset-এর মতো করে aligned ও resized (FFHQ সাধারণত 1024×1024 হয়ে থাকে, তবে আসল file না দেখে resolution নিশ্চিত করা যায়নি — কোনো image download করা হয়নি)।

**Celebrities (9 জন, README অনুযায়ী):**
Barack Obama, Michelle Obama, Joe Biden, Oprah Winfrey, Scarlett Johansson, Taylor Swift, Xi Jinping, Kamala Harris, Dwayne Johnson

---

## 2. prateekmehta59/Celebrity-Face-Recognition-Dataset

| Item | Detail |
|---|---|
| Clone location | `~/workspace/motion_lab/repos/Celebrity-Face-Recognition-Dataset/` (shallow, `--depth 1`) |
| Repo size | 188 KB (`.git` সহ) |
| Working tree files | `README.md`, `LICENSE` (CC Attribution 4.0), `List of Celebrities`, `celebrity_images_download.py` (4 files) |
| **আসল image file** | **0 টা** |
| Assets copy | `~/workspace/motion_lab/assets/photos/celebrity-face-recognition-dataset/` — কোনো image নেই বলে copy করার কিছু ছিল না; শুধু `REFERENCE_ONLY.txt` রাখা হয়েছে |

**Repo-র ভেতরে যা আছে:**
- `README.md` — dataset-এর বর্ণনা + external Google Drive link
- `List of Celebrities` — **1,090 জন** celebrity-র নামের plain-text তালিকা (folder structure এই repo-তে নেই; তালিকাটাই একমাত্র সূত্র)
- `celebrity_images_download.py` — Google Image Search থেকে ছবি scrape/download করার script। **এই script run করা হয়নি** (task-এর নির্দেশ অনুযায়ী)।
- `LICENSE` — Creative Commons Attribution 4.0

**README অনুযায়ী আসল dataset-এর বিবরণ (সবই external, repo-তে নেই):**
- মোট ~800,000 image, ~1,100 celebrity class + 1টা "Unknown" class (~100,000 image)
- প্রতি celebrity প্রায় 700–800 image
- মোট size **172 GB**, 12টা zip file, Google Drive-এ hosted
- ছবিগুলো Google থেকে scrape করা; resolution সম্পর্কে README-তে নির্দিষ্ট তথ্য নেই (scraped web image — মিশ্র resolution হওয়ার কথা; যাচাই করা যায়নি)

**Celebrity তালিকা:** পুরো তালিকা (1,090 নাম) repo-র `List of Celebrities` file-এ আছে। নমুনা: Adam Sandler, Adele, Al Pacino, Angelina Jolie, Arnold Schwarzenegger, Brad Pitt, Cristiano Ronaldo, Leonardo DiCaprio, Lionel Messi, Morgan Freeman, Robert Downey Jr., Scarlett Johansson, Shah Rukh Khan, Taylor Swift, Tom Cruise, Tom Hanks, Will Smith প্রমুখ — মূলত Hollywood actor, musician, athlete ও public figure।

---

## REFERENCE-ONLY marking

দুটো dataset-ই **REFERENCE-ONLY** হিসেবে চিহ্নিত করা হয়েছে:
- `assets/photos/images-of-celebs/REFERENCE_ONLY.txt`
- `assets/photos/celebrity-face-recognition-dataset/REFERENCE_ONLY.txt`

দুটোতেই লেখা আছে: এগুলো আসল মানুষের ছবি, commercial video production-এ ব্যবহারের জন্য নয়, শুধু reference।

## যা করা হয়নি (নির্দেশ অনুযায়ী)

- ❌ কোনো download script run করা হয়নি (`celebrity_images_download.py` চালানো হয়নি)
- ❌ External Google Drive link থেকে কোনো image/zip download করা হয়নি (images-of-celebs-এর 9টা per-person link, বা 172 GB-র dataset zip — কোনোটাই নয়)
- ❌ কোনো code run/install করা হয়নি
- ❌ কোনো face recognition / biometric processing করা হয়নি — শুধু file collect ও গোনা

## Summary

| Dataset | Repo cloned | আসল image | Size (repo) | অবস্থা |
|---|---|---|---|---|
| images-of-celebs | ✅ | **0** | 128 KB | শুধু README + 9টা Drive link |
| Celebrity-Face-Recognition-Dataset | ✅ | **0** | 188 KB | README + 1,090 নামের তালিকা + download script (run করা হয়নি) + external 172 GB Drive link |

**মোট সংগ্রহ: 0টা image।** দুটো source-ই pointer repo — আসল ছবি পেতে হলে external Google Drive link থেকে download করতে হবে, যা এই task-এর scope-এর বাইরে ছিল (script run নিষেধ ছিল)। ভবিষ্যতে ছবি নামানো হলে সেগুলো উপরের REFERENCE_ONLY folder-গুলোতেই যাবে এবং reference-only-ই থাকবে।
