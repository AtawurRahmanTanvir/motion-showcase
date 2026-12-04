"""fit_move.py TRACK.json INDEX F_REST F_END [--target V] [--exit]
Fit ONE move of ONE measured value with its own curve. Every move gets its own fit; never one ease for the whole film.

  F_REST : the last frame before the move starts (progress 0)      F_END : a frame where it has settled (or the cut)
  --target V : the value it settles at, when the track ends before it fully settles (e.g. at a cut)
  INDEX  : which number in the track's per-frame list (bbox.py: 0 = left edge x0, 1 = top y0, 4 = centre x ...;
           camera.py: 0 = scale, 1 = tx, 2 = ty)

Arrival (default): progress p(n) = (v(F_REST + n) - v0) / (v1 - v0), fitted to the snap-settle family
    p(0) = 0,  p(n) = 1 - a * r^(n - 1)  for n >= 1
  a = how much is LEFT after the first frame (1 - a = the first-frame jump), r = how much of the remaining distance
  is left after each later frame (1 - r = the fraction covered per frame). Measured on a 4K ad: a = 0.61, r = 0.78.
--exit: an accelerating exit into a cut, fitted to  p(n) = (g^n - 1) / (g^N - 1)  (g = growth per frame, ~1.5 measured).
Prints the per-frame table, the fit, the worst error in the track's own units, and a JS line to paste."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 5:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json, sys
import numpy as np

a = sys.argv[1:]
T = json.load(open(a[0])); idx, fr, fe = int(a[1]), int(a[2]), int(a[3])
tgt = float(a[a.index('--target') + 1]) if '--target' in a else None
val = lambda F: (T.get(str(F)) or [None] * (idx + 1))[idx]
fs = [F for F in range(fr, fe + 1) if val(F) is not None]
if fs[0] != fr: raise SystemExit(f'no value at F_REST f{fr}')
v = np.array([val(F) for F in fs], float); n = np.array(fs) - fr
v0 = v[0]; v1 = tgt if tgt is not None else v[-1]; span = v1 - v0
if abs(span) < 1e-9: raise SystemExit('no movement between F_REST and F_END')
p = (v - v0) / span
print(' n   frame   value     progress  share-of-remaining')
for i in range(len(n)):
    k = '' if i == 0 or p[i - 1] >= 1 else f'{(p[i] - p[i - 1]) / (1 - p[i - 1]):.3f}'
    print(f'{n[i]:2d}  f{fs[i]:<5d} {v[i]:9.2f}  {p[i]:8.3f}  {k}')
if '--exit' in a:
    N = n[-1]; best = None
    for g in np.arange(1.05, 3.0, .005):
        m = (g ** n - 1) / (g ** N - 1); e = np.abs(m - p).max()
        if best is None or e < best[0]: best = (e, g)
    e, g = best
    print(f'\nEXIT fit: g = {g:.3f} per frame over N = {N} frames, worst error {e * abs(span):.2f} units')
    print(f'JS: const ex = n => n <= 0 ? 0 : n >= {N} ? 1 : (Math.pow({g:.3f}, n) - 1) / (Math.pow({g:.3f}, {N}) - 1);')
else:
    sel = n >= 1; best = None
    for aa in np.arange(.02, 1.0001, .005):
        for r in np.arange(.40, .985, .002):
            m = 1 - aa * r ** (n[sel] - 1); e = np.abs(m - p[sel]).max()
            if best is None or e < best[0]: best = (e, aa, r)
    e, aa, r = best
    settle = int(np.ceil(1 + np.log(1 / (aa * abs(span))) / np.log(r))) if aa * abs(span) > 1 else 1
    print(f'\nARRIVAL fit: first frame covers {1 - aa:.2f} of the move, then {1 - r:.3f} of what is left per frame '
          f'(a = {aa:.3f}, r = {r:.3f}); worst error {e * abs(span):.2f} units; within 1 unit of the end after ~{settle} frames')
    print(f'JS: const mv = n => n <= 0 ? 0 : n < 1 ? {1 - aa:.3f} * n : 1 - {aa:.3f} * Math.pow({r:.3f}, n - 1);'
          f'   // value = {v0:.2f} + ({span:.2f}) * mv(F - {fr})')
