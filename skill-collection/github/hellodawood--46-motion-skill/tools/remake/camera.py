"""camera.py F0 F1 [--mask x0,y0,x1,y1] [--anchor A] [--smin .94 --smax 1.06 --sstep .004] [--work 384] [--dir ref/full]
-> measure/cam_F0_F1.json : the camera of one shot, frame by frame, in REFERENCE pixels.

Phase correlation (FFT) between frames, searched over a range of zoom factors, sub-pixel peak.
  default : frame-to-frame, then chained.  pose[F] = [s, tx, ty, peak] maps a point p of frame F0 to
            s*(p - C) + C + (tx, ty) in frame F (C = frame centre). Chaining adds a little drift per frame.
  --anchor: every frame registered straight against frame A (no drift; use for shots under ~1.3x zoom change).
  --mask  : a box (reference px) to ignore, e.g. a window that moves on its own. Only the background is tracked.
peak = match quality (0..1). Under ~0.2 the reading may be unreliable: check those frames by eye.
--work: the width the frames are shrunk to. Readings are good to about one work pixel (5 px on a 1920 frame at 384);
        use 768 for slow drifts and small moves (about 4x slower). For pure pans pass --smin 1 --smax 1.
A flat background (plain colour) has nothing to lock onto: track the moving element's box instead (bbox.py)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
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
def opt(k, dflt):
    return a[a.index(k) + 1] if k in a else dflt
F0, F1 = int(a[0]), int(a[1]); D = opt('--dir', 'ref/full')
SMIN, SMAX, SST = float(opt('--smin', .94)), float(opt('--smax', 1.06)), float(opt('--sstep', .004))
anchor = int(opt('--anchor', -1))
first = Image.open(fpath(D, F0)); FW, FH = first.size
W = int(opt('--work', 384)); H = round(W * FH / FW); K = FW / W   # work width (px); results are in reference px
M = np.ones((H, W), np.float32)
if '--mask' in a:
    x0, y0, x1, y1 = [int(float(v) / K) for v in opt('--mask', '').split(',')]; M[max(0, y0):y1, max(0, x0):x1] = 0
win = np.outer(np.hanning(H), np.hanning(W)).astype(np.float32) * M
def g(F): return np.asarray(Image.open(fpath(D, F)).convert('L').resize((W, H), Image.BILINEAR), np.float32)
def zoom(img, s):                                              # scale about the frame centre
    c = (W / 2, H / 2)
    return np.asarray(Image.fromarray(img).transform((W, H), Image.AFFINE, (1 / s, 0, c[0] - c[0] / s, 0, 1 / s, c[1] - c[1] / s), Image.BILINEAR), np.float32)
def pc(moved, base):                                           # shift that carries base onto moved
    A = np.fft.fft2((moved - moved.mean()) * win); B = np.fft.fft2((base - base.mean()) * win)
    R = A * np.conj(B); R /= np.abs(R) + 1e-6; c = np.fft.ifft2(R).real
    i = np.unravel_index(np.argmax(c), c.shape)
    def sp(l, m, r): q = l - 2 * m + r; return 0.0 if q == 0 else .5 * (l - r) / q
    oy = sp(c[(i[0] - 1) % H, i[1]], c[i], c[(i[0] + 1) % H, i[1]]); ox = sp(c[i[0], (i[1] - 1) % W], c[i], c[i[0], (i[1] + 1) % W])
    dy = i[0] if i[0] < H // 2 else i[0] - H; dx = i[1] if i[1] < W // 2 else i[1] - W
    return dx + ox, dy + oy, float(c[i])
def best(base, moved):
    r = None
    for s in np.arange(SMIN, SMAX + 1e-9, SST):
        dx, dy, p = pc(moved, zoom(base, s))
        if r is None or p > r[3]: r = (float(s), dx, dy, p)
    return r
out = {F0: [1.0, 0.0, 0.0, 1.0]}
if anchor >= 0:
    A0 = g(anchor)
    for F in range(F0, F1 + 1):
        s, dx, dy, p = best(A0, g(F)); out[F] = [round(s, 5), round(dx * K, 2), round(dy * K, 2), round(p, 3)]
else:
    S, TX, TY = 1.0, 0.0, 0.0; prev = g(F0)
    for F in range(F0 + 1, F1 + 1):
        cur = g(F); s, dx, dy, p = best(prev, cur)
        S, TX, TY = S * s, TX * s + dx * K, TY * s + dy * K
        out[F] = [round(S, 5), round(TX, 2), round(TY, 2), round(p, 3)]; prev = cur
os.makedirs('measure', exist_ok=True); fn = f'measure/cam_{F0}_{F1}.json'
json.dump({str(k): v for k, v in out.items()}, open(fn, 'w'))
for F in range(F0, F1 + 1):
    s, tx, ty, p = out[F]; flag = '  CHECK' if p < .2 else ''
    print(f'f{F}  s {s:.4f}  tx {tx:8.2f}  ty {ty:8.2f}  peak {p:.3f}{flag}')
print('->', fn)
