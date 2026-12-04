"""cursor_tip.py NAME F0 F1 X Y [--r 120] [--size 60] [--lum 35] [--light] [--dir ref/full]
Arrow-cursor tip per frame. Start from the tip you read by eye on frame F0 at (X, Y). On each frame: predict the tip
from the last two (constant speed), take the cursor-coloured pixel (pure black, luminance <= --lum) nearest to the
prediction inside +-r px, keep the pixels within --size px of it (the cursor's height at this scale), and take their
top-most, then left-most pixel as the tip (an arrow's tip is its top-left corner).
--light: the cursor sits on a dark background; use its white outline (luminance >= 255 - lum) instead.
-> measure/NAME.json {frame: [x, y]} (null when nothing is found: the cursor left the frame or is hidden).
Accuracy about +-2 px on clean frames. A cursor that scales with the camera, or crosses black text, needs the
template tracker (tmatch.py) or a check by eye on those frames."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 6:   # usage instead of a traceback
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
name, F0, F1, x, y = a[0], int(a[1]), int(a[2]), float(a[3]), float(a[4])
R, L, D = int(opt('--r', 120)), float(opt('--lum', 35)), opt('--dir', 'ref/full'); SZ = float(opt('--size', 60))
out = {}; vx = vy = 0.0
for F in range(F0, F1 + 1):
    g = np.asarray(Image.open(fpath(D, F)).convert('L'), np.float32)
    H, W = g.shape; px, py = (x, y) if F == F0 else (x + vx, y + vy)
    x0, y0 = int(max(0, px - R)), int(max(0, py - R)); sub = g[y0:int(min(H, py + R)), x0:int(min(W, px + R))]
    m = sub >= 255 - L if '--light' in a else sub <= L
    ys, xs = np.nonzero(m)
    if len(xs) < 6: out[F] = None; print(f'f{F} NOT FOUND'); continue
    xs, ys = xs + x0, ys + y0; k = np.argmin((xs - px) ** 2 + (ys - py) ** 2)
    near = (np.abs(xs - xs[k]) <= SZ) & (np.abs(ys - ys[k]) <= SZ); xs, ys = xs[near], ys[near]
    top = ys.min(); xt = xs[ys <= top + 1].min()
    if F > F0: vx, vy = float(xt) - x, float(top) - y
    x, y = float(xt), float(top); out[F] = [x, y]; print(f'f{F} {x:.0f},{y:.0f}')
os.makedirs('measure', exist_ok=True); json.dump({str(k): v for k, v in out.items()}, open(f'measure/{name}.json', 'w'))
print('->', f'measure/{name}.json')
