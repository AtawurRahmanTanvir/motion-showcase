"""gradedge.py F0-F1[,F2-F3] [--cols 33] [--ref ref/full] [--out an/grad.json] -- measure a soft colour-field edge.

For a reference shot where a colour field (a gradient wash, a wavy band) rises from the bottom, this measures, for 33
columns across the frame, the height y where saturation reaches 50 % of its full value, and the edge softness
(distance between the 15 % and 85 % points). Output {frame: [[x, y50, soft], ...]} in 1920x1080 px.
What it taught: a premium colour field is a horizontal ramp under a soft wavy edge (gaussian sigma ~60-70 px at 1080p)
whose crests drift a few px per frame. A static gradient reads as cheap."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files, parse_ranges  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
files = dict(frame_files(opt('--ref', os.path.join('ref', 'full'))))
NC, OUTP = int(opt('--cols', '33')), opt('--out', os.path.join('an', 'grad.json'))
fr = [n for r0, r1 in parse_ranges(a[0]) for n in range(r0, r1 + 1) if n in files]
out = {}
for n in fr:
    im = np.asarray(Image.open(files[n]).convert('RGB').resize((1920, 1080)), dtype=np.float32)
    sat = im.max(2) - im.min(2); row = []
    for x in np.linspace(0, 1919, NC).astype(int):
        col = np.convolve(sat[:, max(0, x - 3):x + 4].mean(1), np.ones(5) / 5, 'same'); full = col[-40:-5].mean()
        if full < 25:
            row.append([int(x), 1100, 60]); continue

        def first(k):
            y = 1074
            while y > 0 and col[y - 1] >= k * full:
                y -= 1
            return y
        row.append([int(x), first(.5), max(4, first(.85) - first(.15))])
    out[n] = row
os.makedirs(os.path.dirname(OUTP) or '.', exist_ok=True); json.dump(out, open(OUTP, 'w'))
for n in fr[::max(1, len(fr) // 8)]:
    print(n, 'y50', [r[1] for r in out[n]][::4], 'soft', [r[2] for r in out[n]][::8])
print('->', OUTP)
