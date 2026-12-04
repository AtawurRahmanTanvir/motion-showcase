"""Turn ffmpeg cropdetect metadata (sampled at 2 fps) into stable content-crop runs.

Usage: python scripts/autocrop.py out/crops.txt src/v43/autocrop.json
Output: [[start, end, x, y, w, h], ...] in source seconds/pixels, covering the whole video.
"""
import json
import re
import statistics
import sys

src, dst = sys.argv[1], sys.argv[2]
samples = []  # (t, x, y, w, h)
cur = {}
for line in open(src, encoding="utf-8"):
    m = re.search(r"pts_time:([\d.]+)", line)
    if m:
        if cur:
            samples.append(cur)
        cur = {"t": float(m.group(1))}
        continue
    m = re.match(r"lavfi\.cropdetect\.(x|y|w|h)=(-?\d+)", line.strip())
    if m:
        cur[m.group(1)] = int(m.group(2))
if cur:
    samples.append(cur)

# black / transition frames give tiny or invalid crops: carry the previous good one
good = []
last = (0, 0, 1920, 1080)
for s in samples:
    r = (s.get("x", 0), s.get("y", 0), s.get("w", 0), s.get("h", 0))
    if r[2] >= 300 and r[3] >= 200:
        last = r
    good.append((s["t"], last))

# median filter (5 samples = 2.5 s) per coordinate to ignore one-off spikes
sm = []
for i, (t, _) in enumerate(good):
    win = [g[1] for g in good[max(0, i - 2): i + 3]]
    sm.append((t, tuple(int(statistics.median(c[k] for c in win)) for k in range(4))))

def close(a, b, tol=40):
    return all(abs(a[k] - b[k]) <= tol for k in range(4))

runs = []
for t, r in sm:
    if runs and close(runs[-1]["rects"][-1], r):
        runs[-1]["rects"].append(r)
        runs[-1]["end"] = t + 0.5
    else:
        runs.append({"start": t, "end": t + 0.5, "rects": [r]})

out = []
for run in runs:
    rect = [int(statistics.median(c[k] for c in run["rects"])) for k in range(4)]
    # a little inset so the rim never shows a sliver of the black margin
    x, y, w, h = rect
    if w < 1880 or h < 1040:
        x, y, w, h = x + 4, y + 4, w - 8, h - 8
    else:
        x, y, w, h = 0, 0, 1920, 1080
    out.append([round(run["start"], 2), round(run["end"], 2), x, y, w, h])

out[0][0] = 0
json.dump(out, open(dst, "w"), indent=0)
print(len(out), "runs")
