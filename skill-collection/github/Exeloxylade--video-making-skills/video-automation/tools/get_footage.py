"""get_footage.py - free-licence VIDEO footage from Wikimedia Commons, cut + converted for HyperFrames.

Usage:
  python get_footage.py "rocket launch" --out <project>/assets --name launch --list
  python get_footage.py "rocket launch" --out <project>/assets --name launch --pick 0 --start 5 --dur 6

Writes assets/<name>.mp4 (H.264, 1280 wide, no audio, keyframe every 10 frames = cheap seeks) and appends
the credit to assets/credits.json + credits.js (same format as get_image.py).
Licences kept: public domain / CC0 / CC BY / CC BY-SA. Max source size 150 MB.
Use on a board:  <video class="clip" src="assets/launch.mp4" data-start=".." data-duration="<= dur" muted></video>
(the <video> is itself a timed clip; put it INSIDE a board div; the camera can zoom into it like any board).
For news: footage from the source itself (a company's demo video, a GitHub release GIF) - download it yourself,
then run with --file <path> to only convert + credit.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request

UA = {"User-Agent": "kirocrew-video-automation/1.0 (personal video tool)"}
API = "https://commons.wikimedia.org/w/api.php"
OK = re.compile(r"^(public domain|pd|cc0|cc by|cc-by)", re.I)


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        return r.read()


def strip(h):
    return re.sub(r"<[^>]+>", "", h or "").strip()


def search(q, n=20):
    p = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{q} filetype:video",
         "gsrnamespace": 6, "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|extmetadata|size|mediatype"}
    d = json.loads(get(API + "?" + urllib.parse.urlencode(p)))
    out = []
    for pg in sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        ii = (pg.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata", {})
        lic = strip(m.get("LicenseShortName", {}).get("value"))
        if not OK.match(lic or "") or ii.get("size", 0) > 150e6:
            continue
        out.append({"title": pg["title"], "url": ii.get("url"), "author": strip(m.get("Artist", {}).get("value"))[:80] or "unknown",
                    "licence": lic, "licence_url": strip(m.get("LicenseUrl", {}).get("value")), "source_url": ii.get("descriptionurl"),
                    "w": ii.get("width"), "h": ii.get("height"), "mb": round(ii.get("size", 0) / 1e6, 1),
                    "sec": round(float(strip(m.get("Duration", {}).get("value")) or 0), 1) if strip(m.get("Duration", {}).get("value")).replace(".", "").isdigit() else None})
    return out


def credit(out, name, rec):
    cp = os.path.join(out, "credits.json")
    cr = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else []
    cr = [c for c in cr if c["name"] != name] + [dict(name=name, file=f"assets/{name}.mp4", **rec)]
    json.dump(cr, open(cp, "w", encoding="utf-8"), indent=1)
    with open(os.path.join(out, "credits.js"), "w", encoding="utf-8") as f:
        f.write("window.__CREDITS=" + json.dumps({c["name"]: c for c in cr}) + ";\n")


def convert(src, dst, start, dur, width):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(start), "-i", src, "-t", str(dur), "-an",
                    "-vf", f"scale={width}:-2,fps=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20",
                    "-g", "10", "-movflags", "+faststart", dst], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query", nargs="?")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--pick", type=int, default=0)
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--start", type=float, default=0)
    ap.add_argument("--dur", type=float, default=6)
    ap.add_argument("--width", type=int, default=1280)
    ap.add_argument("--file", help="convert + credit a local file instead of searching")
    ap.add_argument("--credit", default="", help="credit text for --file (author / source / licence)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    dst = os.path.join(a.out, a.name + ".mp4")
    if a.file:
        convert(a.file, dst, a.start, a.dur, a.width)
        credit(a.out, a.name, {"title": os.path.basename(a.file), "author": a.credit or "source", "licence": "", "licence_url": "", "source_url": ""})
        print("saved", dst)
        return
    res = search(a.query)
    if not res:
        sys.exit("no free-licence video results; try another query")
    for i, r in enumerate(res[:10]):
        print(f"{i}: {r['title'][5:70]} | {r['licence']} | {r['author'][:28]} | {r['w']}x{r['h']} {r['sec']}s {r['mb']}MB")
    if a.list:
        return
    r = res[a.pick]
    tmp = os.path.join(tempfile.mkdtemp(), "src" + os.path.splitext(r["url"])[1])
    open(tmp, "wb").write(get(r["url"]))
    convert(tmp, dst, a.start, a.dur, a.width)
    credit(a.out, a.name, {k: r[k] for k in ("title", "author", "licence", "licence_url", "source_url")})
    print(f"saved {dst}  credit: Video: {r['author']} / Wikimedia Commons, {r['licence']}")


if __name__ == "__main__":
    main()
