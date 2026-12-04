"""dead_scan.py FRAMES [F0 F1] [--fps 30] [--max-hold 1.0] [--hold-ok 269-287] -- "nothing is moving" runs.

House rule: nothing static for more than 1 s. A frame is near-static when the mean |frame(n) - frame(n-10)| < 0.35 on a
480x270 grey copy (10 frames apart, so a slow 1-3 px drift still counts as moving). Each run is printed; a run longer
than --max-hold seconds outside --hold-ok ranges FAILS. The final end-card hold is usually listed in --hold-ok.
Note: a small change (one row mounting) can be under the threshold: look at the frames of every reported run.
FRAMES: folder of fNNNN.png|jpg or an MP4."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files, grey, parse_ranges, in_ranges  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
pos = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or not a[i - 1].startswith('--'))]
files = dict(frame_files(pos[0]))
F0 = int(pos[1]) if len(pos) > 1 else min(files)
F1 = int(pos[2]) if len(pos) > 2 else max(files)
FPS, MAXH, OK = float(opt('--fps', '30')), float(opt('--max-hold', '1.0')), parse_ranges(opt('--hold-ok', ''))
fr = {n: grey(files[n], (480, 270)) for n in range(F0, F1 + 1) if n in files}
st = [n for n in range(F0 + 10, F1 + 1) if n in fr and n - 10 in fr and np.abs(fr[n] - fr[n - 10]).mean() < .35]
runs, cur = [], []
for n in st:
    if cur and n != cur[-1] + 1:
        runs.append(cur); cur = []
    cur.append(n)
if cur:
    runs.append(cur)
bad = 0
for r in runs:
    L = len(r) + 10; okd = all(in_ranges(OK, n) for n in range(r[0] - 10, r[-1] + 1))
    flag = 'ok (planned)' if okd else ('FAIL' if L > MAXH * FPS else 'ok')
    bad += flag == 'FAIL'
    print(f'{flag:12s} static f{r[0] - 10}-f{r[-1]} (~{L} frames, {L / FPS:.2f} s)')
print('dead_scan:', 'FAIL' if bad else 'PASS'); sys.exit(1 if bad else 0)
