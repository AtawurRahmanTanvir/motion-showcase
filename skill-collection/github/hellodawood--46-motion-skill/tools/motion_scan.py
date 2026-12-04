"""motion_scan.py FRAMES|film.mp4 [--fps 30] [--cuts 72,101] [--hold-ok 269-287] -- choppiness, frozen frames, jumps.

Per frame: d = mean |frame - previous| on a 192x108 grey copy (0-255). Run it on the MP4: that is what viewers see.
FAIL:
  frozen run   >= 3 frames in a row with d < 0.02 (pixel-identical after encoding) outside --hold-ok: a freeze in motion
  jump         d > 25 on a frame that is not a planned hard cut (--cuts; the frame on the cut and the next are exempt)
  kink         a ONE-frame spike or dip in speed: d[i] > 2.2x both neighbours, or < 1/2.2 of both (both > 0.35 or
               the spike > 0.35). A steady 1.5x-per-frame acceleration out of a hold (the whip grammar) is NOT a kink.
WARN (look at those frames, they are often fine):
  near-still   >= 3 frames with d < 0.2: slow creeps, a thin line drawing, a small counter can sit under it
  static hold  >= 1.5 s under 0.8 at 96x54 (calibrated on grainy film)
Also prints cut candidates (d > 10 and > 2.5x the local median of 13 frames).
MEASURED: one remake went from 30 frozen runs and 51 jerky steps (counted with a stricter rule: any two consecutive
frames whose d differs > 2.2x) to 0 and 17 by replacing piecewise-linear keyframes
with a monotone spline, adding slow drifts to every hold, and easing every on/off edge.
Writes out/motion_diff.txt (one d per frame)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files, grey, parse_ranges, in_ranges  # noqa: E402

a = sys.argv[1:]
opt = lambda k, dflt=None: a[a.index(k) + 1] if k in a else dflt
FPS = float(opt('--fps', '30'))
CUTS = {int(c) for c in (opt('--cuts', '') or '').split(',') if c}
CUTS |= {c + 1 for c in CUTS}
OK = parse_ranges(opt('--hold-ok', ''))
NZ, JUMP, FLOOR, RATIO = 0.2, 25.0, 0.35, 2.2
files = frame_files(a[0], size=(192, 108))
if len(files) < 3:
    raise SystemExit('need at least 3 frames')
g = [grey(p, (192, 108)) for _, p in files]
g96 = [grey(p, (96, 54)) for _, p in files]
d = np.r_[0, [np.abs(g[i] - g[i - 1]).mean() for i in range(1, len(g))]]
d96 = np.r_[0, [np.abs(g96[i] - g96[i - 1]).mean() for i in range(1, len(g96))]]


def runs_of(mask, minlen):
    out, cur = [], []
    for i, m in enumerate(mask):
        if m:
            cur.append(i)
        else:
            if len(cur) >= minlen:
                out.append((cur[0], cur[-1]))
            cur = []
    if len(cur) >= minlen:
        out.append((cur[0], cur[-1]))
    return out


dead = runs_of([i > 0 and d[i] < 0.02 and not in_ranges(OK, i) for i in range(len(d))], 3)
still = runs_of([i > 0 and d[i] < NZ and not in_ranges(OK, i) for i in range(len(d))], 3)
jumps = [(i, round(float(d[i]), 1)) for i in range(1, len(d)) if d[i] > JUMP and i not in CUTS]
jerky = [i for i in range(2, len(d) - 1) if not ({i - 1, i, i + 1} & CUTS) and max(d[i - 1], d[i], d[i + 1]) > FLOOR and (
    (d[i] > RATIO * d[i - 1] and d[i] > RATIO * d[i + 1]) or (d[i] * RATIO < d[i - 1] and d[i] * RATIO < d[i + 1]))]
holds = runs_of([i > 0 and d96[i] < .8 and not in_ranges(OK, i) for i in range(len(d96))], int(1.5 * FPS))
cuts = [i for i in range(1, len(d)) if d[i] > 10 and d[i] > 2.5 * np.median(d[max(1, i - 6):i + 7])]
os.makedirs('out', exist_ok=True); np.savetxt(os.path.join('out', 'motion_diff.txt'), d, fmt='%.3f')
print(f'frames {len(d)}  mean d {d[1:].mean():.2f}  max {d.max():.1f} (f{int(d.argmax())})')
print(f'frozen runs (>=3 identical frames): {len(dead)}', [(s, e, f'{s / FPS:.2f}s') for s, e in dead[:12]])
print(f'WARN near-still runs (>=3 frames < {NZ}): {len(still)}', [(s, e, f'{s / FPS:.2f}s') for s, e in still[:12]])
print(f'jumps (> {JUMP}, not a planned cut): {len(jumps)}', jumps[:12])
print(f'kinks (one-frame speed spikes/dips > {RATIO}x): {len(jerky)}', ' '.join(f'f{i}({d[i - 1]:.2f}->{d[i]:.2f}->{d[i + 1]:.2f})' for i in jerky[:30]))
print(f'WARN static holds (>= 1.5 s): {len(holds)}', [(s, e, f'{s / FPS:.2f}-{e / FPS:.2f}s') for s, e in holds[:10]])
print('cut candidates:', cuts[:40])
ok = not dead and not jumps and not jerky
print('RESULT:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
