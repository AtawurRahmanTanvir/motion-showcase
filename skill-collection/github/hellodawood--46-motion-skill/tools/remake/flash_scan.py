"""flash_scan.py OURS_DIR [--ref ref/full] [--cuts 52,76] [--ratio 2] [--thr 6]
Find one-frame flashes: in some region, frame n jumps away from BOTH neighbours while n-1 and n+1 agree there
(an element pops to a wrong place, or a wrong colour, for exactly one frame and comes back).
Each frame is cut into an 8 x 8 grid of cells, so a small word or logo cannot hide in a whole-frame average.
--ref   : the reference frames. A flash the reference also has (at least half as strong) is not reported.
--cuts  : cut frames in REFERENCE numbering; frames next to a cut are skipped.
--ratio : our frames per reference frame (2 for a 60 fps master of a 30 fps reference).
Exit code 1 if any flash is ours only."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
ours, ref = a[0], opt('--ref'); R = int(opt('--ratio', 1)); THR = float(opt('--thr', 6))
cuts = {int(c) for c in opt('--cuts', '').split(',') if c}
G = 8
def cells(p):
    x = np.asarray(Image.open(p).convert('L').resize((384, 216), Image.BILINEAR), np.float32)
    return x.reshape(G, 216 // G, G, 384 // G).mean((1, 3))
def flashes(files):
    c = [cells(f) for f in files]; out = {}
    for n in range(1, len(c) - 1):
        jump = np.minimum(np.abs(c[n] - c[n - 1]), np.abs(c[n] - c[n + 1])); back = np.abs(c[n + 1] - c[n - 1])
        s = float((jump - back).max())
        if s > THR: out[n] = round(s, 1)
    return out
of = sorted(glob.glob(os.path.join(ours, 'f*.*')))
rf_ = sorted(glob.glob(os.path.join(ref, 'f*.*'))) if ref else None
if len(of) < 3 or (rf_ is not None and len(rf_) < 3):   # a check that saw nothing must not pass
    print('no frames found in', ours if len(of) < 3 else ref, '(need at least 3 fNNNN images)'); sys.exit(1)
o = flashes(of)
r = flashes(rf_) if ref else {}
near_cut = lambda n: any(abs(n - c * R) <= R for c in cuts)
hits = [(n, s) for n, s in o.items() if not near_cut(n) and not (n // R in r and s <= 2 * r[n // R])]
for n, s in hits: print(f'FLASH f{n} (ref f{n // R})  strength {s}' + (f'  ref has {r[n // R]}' if n // R in r else ''))
print(len(hits), 'flashes (ours only)'); sys.exit(1 if hits else 0)
