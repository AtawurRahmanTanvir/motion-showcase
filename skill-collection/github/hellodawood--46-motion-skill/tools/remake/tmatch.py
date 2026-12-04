"""tmatch.py NAME ANCHOR x0,y0,x1,y1 F0 F1 [--smin 1 --smax 1 --sstep .02] [--dir ref/full] [--work 480]
Template tracking: cut the box out of frame ANCHOR, find it in every frame F0..F1 over a range of sizes
(normalised cross-correlation through FFT). -> measure/NAME.json {frame: [x0, y0, w, h, score]} in reference px.
Use for things that keep their look while they move or scale: a logo, a card, an icon, a window.
score near 1 = a clean match; under ~0.6 the element changed or is hidden: look at that frame.
Work width 480 is fast; the result is accurate to about one work pixel (2 px at 960 wide, 4 px at 1920)."""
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
name, an = a[0], int(a[1]); box = [float(v) for v in a[2].split(',')]; F0, F1 = int(a[3]), int(a[4])
D = opt('--dir', 'ref/full'); smin, smax, sst = float(opt('--smin', 1)), float(opt('--smax', 1)), float(opt('--sstep', .02))
path = lambda F: fpath(D, F)
FW, FH = Image.open(path(an)).size; WW = int(opt('--work', 480)); K = FW / WW; WH = round(FH / K)
g = lambda F: np.asarray(Image.open(path(F)).convert('L').resize((WW, WH), Image.BILINEAR), np.float32)
x0, y0, x1, y1 = [int(round(v / K)) for v in box]; T0 = g(an)[y0:y1, x0:x1]
def ncc(F, T):
    th, tw = T.shape; H, W = F.shape
    if th >= H or tw >= W or th < 4 or tw < 4: return None
    T = T - T.mean(); tn = np.sqrt((T * T).sum()) + 1e-6
    sz = (H + th, W + tw); num = np.fft.irfft2(np.fft.rfft2(F, s=sz) * np.fft.rfft2(T[::-1, ::-1], s=sz), s=sz)[th - 1:H, tw - 1:W]
    c1 = np.cumsum(np.cumsum(np.pad(F, ((1, 0), (1, 0))), 0), 1); c2 = np.cumsum(np.cumsum(np.pad(F * F, ((1, 0), (1, 0))), 0), 1)
    box_ = lambda c: c[th:, tw:] - c[:-th, tw:] - c[th:, :-tw] + c[:-th, :-tw]
    s1, s2 = box_(c1), box_(c2); n = th * tw; var = np.maximum(s2 - s1 * s1 / n, n * 30.0)
    return num / (np.sqrt(var) * tn)
res = {}
for F in range(F0, F1 + 1):
    img = g(F); best = None
    for s in np.arange(smin, smax + 1e-9, sst):
        T = np.asarray(Image.fromarray(T0).resize((max(4, round(T0.shape[1] * s)), max(4, round(T0.shape[0] * s))), Image.BILINEAR), np.float32)
        m = ncc(img, T)
        if m is None: continue
        i = np.unravel_index(np.argmax(m), m.shape)
        if best is None or m[i] > best[4]: best = [round(float(i[1] * K), 1), round(float(i[0] * K), 1), round(float(T.shape[1] * K), 1), round(float(T.shape[0] * K), 1), round(float(m[i]), 3)]
    res[F] = best; print(f'f{F}', best, '' if best and best[4] > .6 else '  CHECK')
os.makedirs('measure', exist_ok=True); json.dump({str(k): v for k, v in res.items()}, open(f'measure/{name}.json', 'w'))
print('->', f'measure/{name}.json')
