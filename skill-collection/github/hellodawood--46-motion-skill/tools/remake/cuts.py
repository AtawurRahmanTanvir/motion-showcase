"""cuts.py DIR [FPS] -> hard-cut candidates, held frames and duplicate-frame stepping in a folder of frames.

    python3 tools/cuts.py ref/full 30

Per frame: mean absolute difference against the previous frame, grey, 192x108, 0-255 levels (d[F]).
  cut candidate : d > 8 and d > 2.5 x the median of its 13 neighbours        (confirm every one by eye)
  weak candidate: d > 3 and d > 6 x that median                              (a cut between similar frames)
  held frame    : d < 0.15 (the frame repeats the previous one)
  stepping      : inside motion, held frames that repeat on a fixed period (e.g. every 3rd frame = a 20 fps
                  animation inside a 30 fps file). Do not copy the stepping; render smooth and match the timing.
Writes measure/diff.npy (d per frame, d[0] = 0)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image

src = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
files = sorted(glob.glob(os.path.join(src, 'f*.*')))
if len(files) < 3: raise SystemExit('need frames named f00000.jpg ... in ' + src)
prev, d = None, []
for f in files:
    a = np.asarray(Image.open(f).convert('L').resize((192, 108), Image.BILINEAR), np.float32)
    d.append(0.0 if prev is None else float(np.abs(a - prev).mean())); prev = a
d = np.array(d); os.makedirs('measure', exist_ok=True); np.save('measure/diff.npy', d)
med = lambda i: float(np.median(d[max(1, i - 6):i + 7]))
cuts = [i for i in range(1, len(d)) if d[i] > 8 and d[i] > 2.5 * med(i)]
weak = [i for i in range(1, len(d)) if i not in cuts and d[i] > 3 and d[i] > 6 * med(i)]
held = [i for i in range(1, len(d)) if d[i] < 0.15]
runs, cur = [], []
for i in held:
    if cur and i != cur[-1] + 1: runs.append(cur); cur = []
    cur.append(i)
if cur: runs.append(cur)
print(f'{len(files)} frames, {len(files) / fps:.2f} s at {fps} fps')
print('cut candidates (frame, time s, d):', [(i, round(i / fps, 3), round(float(d[i]), 1)) for i in cuts])
print('weak candidates, check by eye:', [(i, round(float(d[i]), 1)) for i in weak])
print('holds (first-last held frame, length):', [(r[0], r[-1], len(r)) for r in runs])
# stepping: single held frames surrounded by motion, and the spacing between them
lone = [r[0] for r in runs if len(r) == 1 and d[r[0] - 1] > 1 and r[0] + 1 < len(d) and d[r[0] + 1] > 1]
if len(lone) >= 4:
    gaps = np.diff(lone); vals, cnt = np.unique(gaps, return_counts=True); p = int(vals[cnt.argmax()])
    print(f'stepping: {len(lone)} single repeats inside motion, most common spacing {p} frames '
          f'-> the animation runs at about {fps * (p - 1) / p:.1f} fps inside the {fps} fps file (frames {lone[0]}..{lone[-1]})')
