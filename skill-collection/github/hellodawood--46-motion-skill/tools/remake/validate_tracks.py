"""validate_tracks.py measure/A.json [measure/B.json | data/tracks.js ...] [--tol 25] [--cuts 52,76] [--only 0,1]
                     [--allow A.json@f246,tracks.js:cam@f0] [--fix]
Run before EVERY render. Exit code 1 if any measured value looks like a bad reading.
Reads measure/*.json ({frame: [numbers] or null}) and data/tracks.js (window.TR = {frame: {key: [numbers]}},
checked key by key, named tracks.js:KEY).

  one-frame outlier : the value jumps away from BOTH neighbours by more than tol while the two neighbours agree
                      (a real fast move changes steadily; a bad read spikes and comes back)
  bad first/last    : the first (last) value is more than 2 x tol off the line through the next (previous) two
  gap               : a null inside the track (nothing measured): look at that frame, never fill it silently
--tol  : one number for every component, or one per component ("0.02,25,25" for [scale, tx, ty]). Reference px.
         Rule of thumb: 25 px at 1920 wide for positions, 0.02 for scale.
--cuts : frames where a new shot starts; values are never compared across a cut.
--only : which components to check, e.g. "0,1,2,3" (skip pixel counts and other non-positions).
--allow: NAME@fFRAME pairs you checked by eye and that are real (write why in your notes).
--fix  : replace each one-frame outlier with the mean of its neighbours and save. Only single bad reads; anything
         else you fix by hand. Never smooth a whole track."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json, os, sys

a = sys.argv[1:]
files = [x for x in a if (x.endswith('.json') or x.endswith('.js')) and '@' not in x]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
tol = [float(t) for t in opt('--tol', '25').split(',')]
only = {int(c) for c in opt('--only', '').split(',') if c}
cuts = {int(c) for c in opt('--cuts', '').split(',') if c}
allow = set(opt('--allow', '').split(',')) - {''}
fix = '--fix' in a; bad = 0
def same_shot(*fs): return not any(c in cuts for c in range(min(fs) + 1, max(fs) + 1))
def check(name, T):
    fr = sorted(T); found = []
    for F in fr:
        if T[F] is None and fr[0] < F < fr[-1]: found.append(('GAP', F, None, None))
    for F in fr:
        if T.get(F) is None or T.get(F - 1) is None or T.get(F + 1) is None or not same_shot(F - 1, F + 1): continue
        for j, vb in enumerate(T[F]):
            if only and j not in only: continue
            t = tol[j] if j < len(tol) else tol[-1]; va, vc = T[F - 1][j], T[F + 1][j]
            if abs(vb - va) > t and abs(vb - vc) > t and abs(va - vc) < t:
                found.append(('OUTLIER', F, j, (va, vb, vc)))
                if fix: T[F][j] = (va + vc) / 2
    for e, n1, n2 in ((fr[0], fr[0] + 1, fr[0] + 2), (fr[-1], fr[-1] - 1, fr[-1] - 2)):
        if any(T.get(x) is None for x in (e, n1, n2)) or not same_shot(e, n1, n2): continue
        for j, v in enumerate(T[e]):
            if only and j not in only: continue
            t = tol[j] if j < len(tol) else tol[-1]; guess = 2 * T[n1][j] - T[n2][j]
            if abs(v - guess) > 2 * t: found.append(('BAD END', e, j, (v, round(guess, 2))))
    found = [x for x in found if f'{name}@f{x[1]}' not in allow]
    for kind, F, j, info in found: print(f'{kind:8s} {name} f{F}' + (f' [{j}] {info}' if j is not None else ''))
    return sum(1 for x in found if not (fix and x[0] == 'OUTLIER'))
if not files:
    print('no tracks given: pass measure/*.json or data/tracks.js'); sys.exit(1)
seen = 0
for fn in files:
    base = os.path.basename(fn)
    if fn.endswith('.js'):
        src = open(fn).read(); TR = json.loads(src[src.index('=') + 1:].strip().rstrip(';'))
        for key in sorted({k for v in TR.values() for k in v}):
            T = {int(F): (v[key] if isinstance(v[key], list) else [v[key]]) for F, v in TR.items() if key in v}
            seen += len(T)
            bad += check(f'{base}:{key}', T)
            if fix:
                for F, v in T.items(): TR[str(F)][key] = v if isinstance(TR[str(F)][key], list) else v[0]
        if fix: open(fn, 'w').write('window.TR=' + json.dumps(TR) + ';')
    else:
        T = {int(k): v for k, v in json.load(open(fn)).items()}
        seen += len(T)
        bad += check(base, T) if T else 0
        if fix: json.dump({str(k): v for k, v in T.items()}, open(fn, 'w'))
if not seen:   # a check that saw nothing must not pass
    print('no tracks found in', ' '.join(files)); sys.exit(1)
print(f'{bad} problems' + (' (one-frame outliers fixed)' if fix else ''))
sys.exit(1 if bad else 0)
