#!/usr/bin/env python3
"""footage_hunt.py - find GOOD real footage, see it, pick the clean shot, cut + grade it for HyperFrames.

  search  --name city --q "Jakarta SCBD drone 4K" [--q ...] [--n 10]
          YouTube search with full facts per video (best height, length, upload date, channel),
          numbered thumbnail sheet  ->  <out>/_fh_<name>.jpg  (+ .json)
  shots   --name city --pick 3 [--section 00:00:40-00:01:40]
          download that part at <=1080p (no audio), split it into shots, one frame per shot on a sheet
          ->  <out>/_fh_<name>_shots.jpg   (pick a shot with no text, no logo, steady, sharp)
  cut     --name city --shot 4 [--start 0.5] [--dur 8] [--crop 0,12,0,0] [--speed 0.8] [--credit "..."] [--as city_a]
          cut the shot, crop (top,bottom,left,right in %) to remove news tickers, cover-scale to 1920x1080,
          light grade, keyframe every 10 frames, no audio  ->  <out>/<as or name>.mp4 + credits.json / credits.js
          (--as: give each clip its own name, so one source can give several clips)

Rules (measured on the finance-documentary reference, see SKILL):
  - prefer 1080p+ sources; never upscale below 720p
  - pick ONE continuous shot (a slow drone / camera move), 5-10 s; no cuts inside, no burned-in text
  - full-bleed footage is darkened in the film (CSS), so the clip itself gets only a light grade here
  - never blur, cover or crop out the owner's own watermark: ask the owner for a clean file instead
Every clip's owner + URL goes into credits.json: news / creator footage needs the owner's permission.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import urllib.request

FF = r"C:\ffmpeg\bin\ffmpeg.exe"
FP = r"C:\ffmpeg\bin\ffprobe.exe"
YDL = [sys.executable, "-m", "yt_dlp", "--quiet", "--no-warnings"]


def run(cmd, timeout=900):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if r.returncode:
        sys.exit((r.stdout + r.stderr)[-1500:])
    return r.stdout


def esc(s):
    return re.sub(r"[':\\%,]", " ", s)[:46]


def font():
    here = os.path.dirname(os.path.abspath(__file__))
    for p in [os.path.join(here, "..", "..", "tscs-finance-explainer", "fonts", "Poppins-Bold.ttf"), r"C:\Windows\Fonts\arialbd.ttf"]:
        if os.path.exists(p):
            return os.path.abspath(p).replace("\\", "/").replace(":", "\\:")


def tile(images_labels, dst, cols=4):
    tmp = dst + "_parts"
    os.makedirs(tmp, exist_ok=True)
    fnt, parts = font(), []
    for i, (img, lines) in enumerate(images_labels):
        out = os.path.join(tmp, f"{i:02d}.jpg")
        dt = ",".join(f"drawtext=fontfile='{fnt}':text='{esc(l)}':x=8:y={250 + 26 * k}:fontsize=20:fontcolor=white"
                      for k, l in enumerate(lines))
        subprocess.run([FF, "-v", "error", "-y", "-i", img, "-vf",
                        f"scale=440:248:force_original_aspect_ratio=decrease,pad=440:{250 + 26 * len(lines) + 6}:(ow-iw)/2:0:color=black,{dt}",
                        out], capture_output=True)
        if os.path.exists(out):
            parts.append(out)
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p.replace(os.sep, '/')}'\n" for p in parts))
    rows = (len(parts) + cols - 1) // cols
    subprocess.run([FF, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf",
                    f"tile={cols}x{rows}:padding=4:color=0x222222", "-frames:v", "1", dst], capture_output=True)
    for p in parts:
        os.remove(p)
    return dst


def cmd_search(a):
    seen, cands = set(), []
    for q in a.q:
        r = subprocess.run(YDL + [f"ytsearch{a.n}:{q}", "--dump-json", "--skip-download", "--no-playlist", "--ignore-errors"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1200)
        out = r.stdout                                  # unavailable videos are skipped, the rest still count
        for line in out.splitlines():
            try:
                j = json.loads(line)
            except Exception:
                continue
            if j["id"] in seen:
                continue
            seen.add(j["id"])
            hs = [f.get("height") or 0 for f in j.get("formats", []) if f.get("vcodec") not in (None, "none")]
            cands.append({"id": j["id"], "url": j.get("webpage_url"), "title": j.get("title", ""), "channel": j.get("channel") or j.get("uploader", ""),
                          "date": j.get("upload_date", ""), "dur": j.get("duration") or 0, "height": max(hs) if hs else 0,
                          "views": j.get("view_count") or 0, "thumb": j.get("thumbnail")})
    cands.sort(key=lambda c: (-(c["height"] >= 1080), -int(c["date"] or 0)))
    os.makedirs(a.out, exist_ok=True)
    json.dump(cands, open(os.path.join(a.out, f"_fh_{a.name}.json"), "w", encoding="utf-8"), indent=1)
    tdir = os.path.join(a.out, f"_fh_{a.name}_thumbs")
    os.makedirs(tdir, exist_ok=True)
    items = []
    for i, c in enumerate(cands):
        p = os.path.join(tdir, f"{i:02d}.jpg")
        try:
            req = urllib.request.Request(c["thumb"], headers={"User-Agent": "Mozilla/5.0"})
            open(p, "wb").write(urllib.request.urlopen(req, timeout=60).read())
        except Exception:
            continue
        d = c["date"]
        items.append((p, [f"{i}  {c['height']}p  {int(c['dur'] // 60)}:{int(c['dur'] % 60):02d}  {d[:4]}-{d[4:6]}-{d[6:]}", c["channel"], c["title"]]))
        print("%2d  %5sp  %5ss  %s  %-24s %s" % (i, c["height"], int(c["dur"]), d, c["channel"][:24], c["title"][:60]))
    print("sheet:", tile(items, os.path.join(a.out, f"_fh_{a.name}.jpg")))


def cmd_shots(a):
    cands = json.load(open(os.path.join(a.out, f"_fh_{a.name}.json"), encoding="utf-8"))
    c = cands[a.pick]
    raw = os.path.join(a.out, "..", "raw")
    os.makedirs(raw, exist_ok=True)
    src = os.path.abspath(os.path.join(raw, f"{a.name}.mp4"))
    if not os.path.exists(src) or a.force:
        cmd = YDL + [c["url"], "-f", "bv*[height<=1080][vcodec^=avc1]/bv*[height<=1080]", "--no-playlist", "-o", src]
        if a.section:
            cmd += ["--download-sections", "*" + a.section, "--force-keyframes-at-cuts"]
        run(cmd, timeout=1800)
    info = json.loads(run([FP, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", src]))
    dur = float(info["format"]["duration"])
    w, h = info["streams"][0]["width"], info["streams"][0]["height"]
    log = subprocess.run([FF, "-hide_banner", "-i", src, "-an", "-vf", "scale=480:-2,select='gt(scene,0.32)',showinfo", "-f", "null", "-"],
                         capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    cuts = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", log)]
    bounds = [0.0] + [x for x in cuts if x > 0.3] + [dur]
    shots = [{"shot": i, "start": round(bounds[i], 2), "len": round(bounds[i + 1] - bounds[i], 2)}
             for i in range(len(bounds) - 1) if bounds[i + 1] - bounds[i] >= 1.5]
    for i, s in enumerate(shots):
        s["shot"] = i
    tdir = os.path.join(a.out, f"_fh_{a.name}_shotframes")
    os.makedirs(tdir, exist_ok=True)
    items = []
    for s in shots:
        # long shots (drone flights) get a frame every 6 s, so you can pick a clean window inside them
        offs = [s["len"] / 2] if s["len"] <= 12 else [k + 3 for k in range(0, int(s["len"] - 3), 6)]
        for off in offs:
            p = os.path.join(tdir, f"{s['shot']:02d}_{int(off):03d}.jpg")
            subprocess.run([FF, "-v", "error", "-y", "-ss", str(s["start"] + off), "-i", src, "-frames:v", "1", "-q:v", "3", p])
            items.append((p, [f"shot {s['shot']}  +{off:.0f} s   (shot {s['len']} s long)"]))
    json.dump({"src": src, "width": w, "height": h, "dur": dur, "url": c["url"], "channel": c["channel"], "title": c["title"],
               "shots": shots}, open(os.path.join(a.out, f"_fh_{a.name}_shots.json"), "w", encoding="utf-8"), indent=1)
    print(f"{w}x{h}, {dur:.1f} s, {len(shots)} shots >= 1.5 s:")
    for s in shots:
        print(f"  shot {s['shot']:2d}  at {s['start']:6.2f} s  {s['len']:5.2f} s")
    print("sheet:", tile(items, os.path.join(a.out, f"_fh_{a.name}_shots.jpg")))


def cmd_cut(a):
    S = json.load(open(os.path.join(a.out, f"_fh_{a.name}_shots.json"), encoding="utf-8"))
    s = S["shots"][a.shot] if a.shot is not None else {"start": 0, "len": S["dur"]}
    start = s["start"] + (a.start or 0)
    dur = min(a.dur or s["len"], s["len"] - (a.start or 0))
    t, b, l, r = [float(x) for x in (a.crop or "0,0,0,0").split(",")]
    vf = [f"crop=iw*{1 - (l + r) / 100:.4f}:ih*{1 - (t + b) / 100:.4f}:iw*{l / 100:.4f}:ih*{t / 100:.4f}",
          "scale=1920:1080:force_original_aspect_ratio=increase", "crop=1920:1080"]
    if a.speed and a.speed != 1:
        vf.append(f"setpts={1 / a.speed:.4f}*PTS")
    if a.grade:
        vf.append("eq=contrast=1.04:saturation=0.88:gamma=0.98")
    vf.append("fps=30")
    clip = a.as_name or a.name
    dst = os.path.join(a.out, f"{clip}.mp4")
    run([FF, "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", S["src"], "-an", "-vf", ",".join(vf),
         "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-g", "10", "-movflags", "+faststart", dst])
    out_dur = dur / (a.speed or 1)
    credit = a.credit or f"Footage: {S['channel']}"
    cp = os.path.join(a.out, "credits.json")
    cr = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else []
    cr = [x for x in cr if x.get("name") != clip] + [{"name": clip, "file": f"assets/{clip}.mp4", "credit": credit,
          "licence": "needs owner permission", "source_url": S["url"], "title": S["title"], "channel": S["channel"],
          "source_time": f"{start:.2f}-{start + dur:.2f} s of the downloaded section"}]
    json.dump(cr, open(cp, "w", encoding="utf-8"), indent=1)
    line = lambda x: x.get("credit") or "Photo: %s / Wikimedia Commons, %s" % (x.get("author", "unknown"), x.get("licence", "?"))
    open(os.path.join(a.out, "credits.js"), "w", encoding="utf-8").write("window.__CREDITS = " + json.dumps({x["name"]: line(x) for x in cr}) + ";\n")
    print(f"{dst}  {out_dur:.1f} s  1920x1080  (source {S['width']}x{S['height']})  |  {credit}  |  {S['url']}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    for c in ("search", "shots", "cut"):
        s = sub.add_parser(c)
        s.add_argument("--out", required=True)
        s.add_argument("--name", required=True)
    s = sub.choices["search"]; s.add_argument("--q", action="append", required=True); s.add_argument("--n", type=int, default=8)
    s = sub.choices["shots"]; s.add_argument("--pick", type=int, required=True); s.add_argument("--section"); s.add_argument("--force", action="store_true")
    s = sub.choices["cut"]; s.add_argument("--shot", type=int); s.add_argument("--start", type=float); s.add_argument("--dur", type=float)
    s.add_argument("--crop"); s.add_argument("--speed", type=float, default=1.0); s.add_argument("--credit")
    s.add_argument("--as", dest="as_name", help="output clip name (default: --name)")
    s.add_argument("--grade", action="store_true", default=True); s.add_argument("--no-grade", dest="grade", action="store_false")
    a = ap.parse_args()
    {"search": cmd_search, "shots": cmd_shots, "cut": cmd_cut}[a.cmd](a)


if __name__ == "__main__":
    main()
