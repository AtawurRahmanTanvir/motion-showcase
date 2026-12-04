"""gate.py --cuts 52,76,94 [--ref ref/full] [--ours frames] [--ratio 2]
The numeric sync gate, per shot. Run it on your frames (or frames decoded from the final MP4).

1. Cuts: for every reference cut, where is OUR biggest frame change within +-3 frames? Offset must be 0.
2. Motion energy: per shot, the curve d[F] (mean abs change vs the previous frame, grey 192x108) of the reference
   and of ours, cross-correlated over lags -6..+6. PASS = best lag within +-1 frame AND correlation >= 0.80.
   It catches moves that start or land a few frames early or late even when the stills look right.
Shots are the spans between cuts (reference numbering). --ratio: our frames per reference frame."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
RD, OD, R = opt('--ref', 'ref/full'), opt('--ours', 'frames'), int(opt('--ratio', 1))
cuts = sorted(int(c) for c in opt('--cuts', '').split(',') if c)
def curve(files):
    prev, d = None, []
    for f in files:
        x = np.asarray(Image.open(f).convert('L').resize((192, 108), Image.BILINEAR), np.float32)
        d.append(0.0 if prev is None else float(np.abs(x - prev).mean())); prev = x
    return np.array(d)
rf = sorted(glob.glob(os.path.join(RD, 'f*.*'))); of = sorted(glob.glob(os.path.join(OD, 'f*.*')))
for dd, ff in ((RD, rf), (OD, of)):
    if len(ff) < 3:   # a check that saw nothing must not pass
        print('no frames found in', dd, '(need at least 3 fNNNN images)'); sys.exit(1)
dr = curve(rf); do = curve(of[::R][:len(rf)]); n = min(len(dr), len(do))
dfull = curve(of) if R > 1 else do
print('CUTS  ref -> ours (offset in our frames)')
bad = 0
for c in cuts:
    lo, hi = max(1, c * R - 3), min(len(dfull) - 1, c * R + 3)
    k = lo + int(np.argmax(dfull[lo:hi + 1])); off = k - c * R; bad += off != 0
    print(f'  f{c} -> f{k}   {off:+d}   {"ok" if off == 0 else "FIX"}')
print('\nSHOT        frames      lag  corr@lag  corr@0')
edges = [0] + cuts + [n]
for s0, s1 in zip(edges[:-1], edges[1:]):
    x, y = dr[s0 + 1:s1], do[s0 + 1:s1]
    if len(x) < 8 or x.std() < 1e-6 or y.std() < 1e-6: print(f'  {s0:5d}-{s1 - 1:<5d}  too short or no motion: check by eye'); continue
    def c(l):
        u, v = (x[l:], y[:len(y) - l]) if l >= 0 else (x[:l], y[-l:])
        u, v = u - u.mean(), v - v.mean(); return float((u * v).sum() / (np.sqrt((u * u).sum() * (v * v).sum()) + 1e-9))
    cs = {l: c(l) for l in range(-6, 7)}; L = max(cs, key=cs.get); ok = abs(L) <= 1 and cs[L] >= .8; bad += not ok
    print(f'  {s0:5d}-{s1 - 1:<5d}  {L:+d}   {cs[L]:.2f}     {cs[0]:.2f}   {"PASS" if ok else "FAIL"}')
print('\nRESULT:', 'PASS' if not bad else f'{bad} FAIL'); sys.exit(1 if bad else 0)
