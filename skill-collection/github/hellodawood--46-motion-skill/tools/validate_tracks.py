"""validate_tracks.py [TRACKS] [options] -- find one-frame outliers and bad first/last reads in measured tracks.

Why: every "random lag" in a frame-locked remake turned out to be ONE wrong measurement or a wrong start pose, not the
easing (two visible glitches were single bad reads: a logo x=4 on one frame, a text top on another). A real fast move
changes monotonically; a bad read spikes and comes back. render.mjs runs this before every full render and refuses to
render while it fails.

TRACKS: data/tracks.js (window.TR = {"<frame>": {key: [v0, v1, ...]}}) or a .json with the same object. Default data/tracks.js.
A value is an outlier when it is further than TOL from BOTH neighbours while the neighbours agree within TOL.
Endpoints: the first/last value vs a straight-line extrapolation from the next two (catches bad first/last reads).

Options:
  --tol key=a,b,c     tolerance per component for one key (default 40 for every component; scales: 0.02 is typical)
  --cuts 52,76,94     frames where shot-relative tracks restart (a jump there is real)
  --allow key@frame   accept one flagged point you have checked by eye (repeatable), e.g. cam@end@0
  --skip key          do not check this key (e.g. a gradient profile that is smooth by construction)
  --fix               replace each outlier with the mean of its neighbours and write the file back
Exit 1 if outliers remain (0 with --fix)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import sys

args = sys.argv[1:]
path = args[0] if args and not args[0].startswith('--') else 'data/tracks.js'
opt = lambda k: [args[i + 1] for i, a in enumerate(args) if a == k and i + 1 < len(args)]
TOL = {}
for t in opt('--tol'):
    k, v = t.split('='); TOL[k] = [float(x) for x in v.split(',')]
CUTS = {int(c) for s in opt('--cuts') for c in s.split(',') if c}
ALLOW = set(opt('--allow')); SKIP = set(opt('--skip')); FIX = '--fix' in args
src = open(path).read()
T = json.loads(src[src.index('=') + 1:].rstrip().rstrip(';')) if path.endswith('.js') else json.loads(src)
tol = lambda key, j: (TOL.get(key) or [40])[min(j, len(TOL.get(key) or [40]) - 1)]
keys = sorted({k for v in T.values() for k in v} - SKIP)
bad = []
for key in keys:
    fr = sorted(int(f) for f in T if key in T[f] and T[f][key] is not None)
    for i in range(1, len(fr) - 1):
        a, b, c = fr[i - 1], fr[i], fr[i + 1]
        if b - a != 1 or c - b != 1 or b in CUTS or c in CUTS:
            continue
        va, vb, vc = T[str(a)][key], T[str(b)][key], T[str(c)][key]
        for j in range(len(vb)):
            t = tol(key, j)
            if abs(vb[j] - va[j]) > t and abs(vb[j] - vc[j]) > t and abs(va[j] - vc[j]) < t:
                if f'{key}@{b}' in ALLOW:
                    continue
                bad.append((key, b, j, va[j], vb[j], vc[j]))
                if FIX:
                    vb[j] = (va[j] + vc[j]) / 2
    if len(fr) >= 3:
        for e, n1, n2, side in ((fr[0], fr[1], fr[2], 'start'), (fr[-1], fr[-2], fr[-3], 'end')):
            if abs(n1 - e) != 1 or abs(n2 - n1) != 1:
                continue
            v, a, b = T[str(e)][key], T[str(n1)][key], T[str(n2)][key]
            for j in range(len(v)):
                if abs(v[j] - (2 * a[j] - b[j])) > 2 * tol(key, j) and f'{key}@{side}@{e}' not in ALLOW:
                    bad.append((key + '@' + side, e, j, v[j], a[j], b[j]))
for x in bad:
    print('OUTLIER', x[0], 'frame', x[1], 'component', x[2], 'values (prev, this, next):', [round(v, 3) for v in x[3:]])
if FIX and bad:
    out = json.dumps(T)
    open(path, 'w').write(('window.TR=' + out + ';') if path.endswith('.js') else out)
print(f'{len(bad)} outliers' + (' (fixed: review the changed frames)' if FIX and bad else ''), f'in {len(keys)} keys')
sys.exit(1 if bad and not FIX else 0)
