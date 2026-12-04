"""bbox.py NAME F0 F1 --box x0,y0,x1,y1 [--color #RRGGBB --tol 40] [--thr 28] [--dir ref/full]
-> measure/NAME.json : {frame: [x0, y0, x1, y1, cx, cy, pixels]} in reference pixels (x1/y1 exclusive).

Finds the element inside a search box on every frame:
  --color : pixels within --tol (max channel difference) of that colour = the element (best: a card, a pill, a logo)
  default : pixels that differ from the box's background (median of the box's border) by more than --thr
Keep the search box tight around the element's whole path and free of other moving things.
A frame where nothing is found is written as null (a gap you must look at, never fill silently).
Tip, text: the box of the ink of a word gives its left edge, cap top and baseline; font px is roughly
cap height / 0.72 for Inter-like grotesks (Inter's cap height is about 0.73 em)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 4:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, json, os, sys
import numpy as np
from PIL import Image

def fpath(d, F):  # frame file F in folder d, named f0000.* or f00000.*
    for p in (4, 5, 6):
        m = glob.glob(os.path.join(d, f'f{F:0{p}d}.*'))
        if m: return m[0]
    raise SystemExit(f'frame {F} not found in {d}')

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
name, F0, F1 = a[0], int(a[1]), int(a[2]); D = opt('--dir', 'ref/full')
bx0, by0, bx1, by1 = [int(float(v)) for v in opt('--box').split(',')]
col = opt('--color'); tol = float(opt('--tol', 40)); thr = float(opt('--thr', 28))
out = {}
for F in range(F0, F1 + 1):
    img = np.asarray(Image.open(fpath(D, F)).convert('RGB'), np.float32)[by0:by1, bx0:bx1]
    if col:
        c = np.array([int(col[i:i + 2], 16) for i in (1, 3, 5)], np.float32); m = np.abs(img - c).max(2) <= tol
    else:
        edge = np.concatenate([img[0], img[-1], img[:, 0], img[:, -1]]); bg = np.median(edge, 0); m = np.abs(img - bg).max(2) > thr
    ys, xs = np.nonzero(m)
    if len(xs) < 4: out[F] = None; continue
    x0, y0, x1, y1 = xs.min() + bx0, ys.min() + by0, xs.max() + 1 + bx0, ys.max() + 1 + by0
    out[F] = [int(x0), int(y0), int(x1), int(y1), round(float(xs.mean() + bx0), 2), round(float(ys.mean() + by0), 2), int(len(xs))]
os.makedirs('measure', exist_ok=True); json.dump({str(k): v for k, v in out.items()}, open(f'measure/{name}.json', 'w'))
for F, v in out.items(): print(f'f{F}', v if v else 'NOT FOUND')
print('->', f'measure/{name}.json')
