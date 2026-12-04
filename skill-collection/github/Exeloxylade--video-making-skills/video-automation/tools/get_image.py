"""get_image.py - find and download a FREE-licence photo from Wikimedia Commons, with its credit.

Usage:
  python get_image.py "Hagia Sophia" --out <project>/assets --name hagia [--width 1600] [--pick 0] [--list]

Writes  assets/<name>.jpg  and appends to assets/credits.json + assets/credits.js (window.__CREDITS)
  { name, file, title, author, licence, licence_url, source_url }
Only keeps files whose licence is public domain / CC0 / CC BY / CC BY-SA (BY-SA: credit + licence shown).
Run once with --list to choose, then again with --pick N (N = index from the printed list) to download.
Always show the credit on screen while the image is visible: "Photo: <author> / Wikimedia Commons, <licence>".
"""
import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request

UA = {"User-Agent": "kirocrew-video-automation/1.0 (personal video tool; contact: local)"}
API = "https://commons.wikimedia.org/w/api.php"
OK = re.compile(r"^(public domain|pd|cc0|cc by|cc-by)", re.I)


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


def strip(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()


def search(q, width, n=12):
    p = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{q} filetype:bitmap",
         "gsrnamespace": 6, "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|extmetadata|size",
         "iiurlwidth": width}
    d = json.loads(get(API + "?" + urllib.parse.urlencode(p)))
    out = []
    for pg in sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        ii = (pg.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata", {})
        lic = strip(m.get("LicenseShortName", {}).get("value"))
        if not OK.match(lic or ""):
            continue
        if ii.get("width", 0) < 1000:
            continue
        out.append({"title": pg["title"], "thumb": ii.get("thumburl") or ii.get("url"),
                    "author": strip(m.get("Artist", {}).get("value"))[:80] or "unknown",
                    "licence": lic, "licence_url": strip(m.get("LicenseUrl", {}).get("value")),
                    "source_url": ii.get("descriptionurl"), "w": ii.get("width"), "h": ii.get("height")})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--width", type=int, default=1600)
    ap.add_argument("--pick", type=int, default=0)
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    res = search(a.query, a.width)
    if not res:
        sys.exit("no free-licence results; try another query")
    for i, r in enumerate(res[:8]):
        print(f"{i}: {r['title'][5:70]} | {r['licence']} | {r['author'][:30]} | {r['w']}x{r['h']}")
    if a.list:
        return
    r = res[a.pick]
    os.makedirs(a.out, exist_ok=True)
    fn = f"{a.name}.jpg"
    with open(os.path.join(a.out, fn), "wb") as f:
        f.write(get(r["thumb"]))
    cp = os.path.join(a.out, "credits.json")
    credits = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else []
    credits = [c for c in credits if c["name"] != a.name] + [{"name": a.name, "file": "assets/" + fn, **{k: r[k] for k in ("title", "author", "licence", "licence_url", "source_url")}}]
    json.dump(credits, open(cp, "w", encoding="utf-8"), indent=1)
    with open(os.path.join(a.out, "credits.js"), "w", encoding="utf-8") as f:
        f.write("window.__CREDITS=" + json.dumps({c["name"]: c for c in credits}) + ";\n")
    print(f"saved {fn}  credit: Photo: {r['author']} / Wikimedia Commons, {r['licence']}")


if __name__ == "__main__":
    main()
