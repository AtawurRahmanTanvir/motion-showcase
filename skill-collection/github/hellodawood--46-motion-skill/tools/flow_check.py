"""flow_check.py FRAMES [--step 2] [--t0 0.1] [--t1 7.3] [--fps 60] [--y 0.45] -- the IMAGE cross-check of a camera
glide: does the rendered film keep one steady speed, and does a zoom-out ever turn into a zoom-in?

Use engines/flyover/cam_check.mjs first: it measures the camera exactly from its own maths. This tool measures the
pictures, which also catches render problems (stale or duplicated frames, a page slice drawn in the wrong place).
Render a quick preview (STEP=2: every 2nd frame of the 60 fps film = a 30 fps step), then run this on it.
Method: block matching (sum of absolute differences, parabolic sub-pixel) on a half-size copy, 8 patches across one
row at --y of the frame height (one row = one depth on a tilted page, so every patch should move the same). A patch
counts only if it has texture (grey std > 8) and a DISTINCT best match (best SAD < 0.6 x the median of its window).
Speed changes are compared on the patches reliable in BOTH steps, so patches coming and going do not fake a dip.
Caveat: lifted pieces move against the page; on a page that is mostly blank between pieces, the numbers get noisy.
Reports dips (> 4 % or > 0.6 px in one step), zoom-in steps during the flight, and unmeasured steps.
Writes out/flow.csv. Exit 1 if a dip or a zoom-in is found."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys

import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as swv
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
STEP, FPS = int(opt('--step', '2')), float(opt('--fps', '60'))
T0, T1, YF = float(opt('--t0', '0.1')), float(opt('--t1', '7.3')), float(opt('--y', '0.45'))
files = dict(frame_files(a[0]))
g = lambda n: np.asarray(Image.open(files[n]).convert('L').reduce(2), dtype=np.float32)
H2, W2 = g(min(files)).shape
PS, DY, DX = 48, 40, 8


def match(A, B, y, x):
    p = A[y:y + PS, x:x + PS]
    if p.std() < 8:
        return None
    win = B[y - DY:y + DY + PS, x - DX:x + DX + PS]
    E = np.abs(swv(win, (PS, PS)) - p).mean((2, 3))
    i, j = np.unravel_index(np.argmin(E), E.shape)
    if E[i, j] > .6 * np.median(E) or not (0 < i < E.shape[0] - 1 and 0 < j < E.shape[1] - 1):
        return None
    sp = lambda l, m, h: 0 if (l - 2 * m + h) <= 1e-6 else .5 * (l - h) / (l - 2 * m + h)
    return (i - DY + sp(E[i - 1, j], E[i, j], E[i + 1, j])) * 2, (j - DX + sp(E[i, j - 1], E[i, j], E[i, j + 1])) * 2


xs = np.linspace(DX + 4, W2 - PS - DX - 4, 8).astype(int)
yc = min(H2 - PS - DY - 2, max(DY + 2, int(H2 * YF)))
ns = [n for n in sorted(files) if n % STEP == 0 and T0 * FPS <= n <= T1 * FPS + STEP]
rows, prev, unmeasured, last = [], g(ns[0]), [], None
dips = []
for n in ns[1:]:
    cur = g(n); vy, pts = {}, []
    for x in xs:
        m = match(prev, cur, yc, x)
        if m:
            vy[int(x)] = -m[0]; pts.append((x * 2 + PS - W2, m[1]))
    if len(vy) < 3:
        unmeasured.append(round(n / FPS, 2)); prev = cur; last = None; continue
    P = np.array(pts); zoom = float(np.polyfit(P[:, 0], P[:, 1], 1)[0]) if np.ptp(P[:, 0]) > 200 else 0.0
    if last:
        common = sorted(set(vy) & set(last[1]))
        if len(common) >= 3:
            a0, a1 = np.median([last[1][k] for k in common]), np.median([vy[k] for k in common])
            if a1 < a0 - max(.6, .04 * a0):
                dips.append((round(n / FPS, 2), round(float(a0), 2), round(float(a1), 2)))
    rows.append((n / FPS, float(np.median(list(vy.values()))), zoom, len(vy))); last = (n, vy); prev = cur
v = np.array(rows)
for t, s_, z, k in v[::max(1, len(v) // 12)]:
    print(f't={t:5.2f}  speed {s_:6.2f} px/step  zoom {z * 100:+.3f} %/step  ({int(k)} patches)')
cr = v[(v[:, 0] > 1.7) & (v[:, 0] < min(T1, 7.25))]
if len(cr):
    print(f'cruise 1.7-7.25 s: min {cr[:, 1].min():.2f}  max {cr[:, 1].max():.2f}  mean {cr[:, 1].mean():.2f} px per step')
# a breathing camera zooms in for several steps in a row; one noisy step is not that
zin, run = [], []
for t, _, z, _ in v:
    if z > .001:
        run.append((round(t, 2), round(z * 100, 3)))
    else:
        if len(run) >= 3: zin += run
        run = []
if len(run) >= 3: zin += run
print(f'speed dips: {len(dips)}', dips[:10])
print(f'zoom-in runs (>= 3 steps > 0.1 %): {len(zin)} steps', zin[:10])
print(f'unmeasured steps (no texture): {len(unmeasured)}', unmeasured[:10])
os.makedirs('out', exist_ok=True)
np.savetxt(os.path.join('out', 'flow.csv'), v, delimiter=',', header='t,speed_px_per_step,zoom_per_step,patches', fmt='%.4f')
ok = not dips and not zin
print('RESULT:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
