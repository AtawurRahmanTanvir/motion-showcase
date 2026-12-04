"""brand_scan.py OURS_DIR '#4A154B,#E01E5A' [--tol 18] [--min 0.002] [--step 1]
Leftover-reference check: on every frame of YOUR render, the share of pixels within --tol (max channel difference)
of each of the reference's brand colours. Reports frames where a colour covers more than --min of the frame
(0.002 = 0.2%, about 4,000 px at 1920x1080). Photos and your own palette can match by accident: look at each hit.
Exit code 1 if anything is found."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
cols = [np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.int16) for h in a[1].split(',')]
tol, mn, step = int(opt('--tol', 18)), float(opt('--min', .002)), int(opt('--step', 1))
hits = 0
for f in sorted(glob.glob(os.path.join(a[0], 'f*.*')))[::step]:
    x = np.asarray(Image.open(f).convert('RGB').resize((480, 270)), np.int16)
    for h, c in zip(a[1].split(','), cols):
        share = float((np.abs(x - c).max(2) <= tol).mean())
        if share > mn: hits += 1; print(f'{os.path.basename(f)}  {h}  {share * 100:.2f}% of the frame')
print(hits, 'hits'); sys.exit(1 if hits else 0)
