"""scan.py OURS_DIR [--ref ref/full] [--ratio 2] [--cuts 52,76] [--skip 0.7] [--fps 60]
Choppiness scan of your render, with the reference as the allowance (do not copy its stepping, do keep its holds).
d[n] = mean abs change vs the previous frame, grey 192x108, 0-255.
  frozen run : >= 3 frames with d < 0.02 while the reference is moving there (ref d >= 0.15)  -> a dead stop
  jerky step : d[n-1] and d[n] both > 0.35 and one is > 2.2x the other, not within 2 frames of a reference cut
               or of the same pattern in the reference                                          -> a velocity kink
  jump       : d > 25 that is not a reference cut                                               -> a pop
  repeats    : single frames with d < 0.02 between two moving frames (d > 0.35 both sides)       -> stepping
               (e.g. 30 fps content placed in a 60 fps file, or footage at its own lower frame rate)
Measured target on a finished remake: 0 frozen runs, fewer than 5 jerky steps, 0 jumps, no stepping."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
R = int(opt('--ratio', 1)); FPS = float(opt('--fps', 30 * R)); skip = int(float(opt('--skip', 0)) * FPS)
cuts = {int(c) for c in opt('--cuts', '').split(',') if c}
def curve(files):
    prev, d = None, []
    for f in files:
        x = np.asarray(Image.open(f).convert('L').resize((192, 108), Image.BILINEAR), np.float32)
        d.append(0.0 if prev is None else float(np.abs(x - prev).mean())); prev = x
    return np.array(d)
d = curve(sorted(glob.glob(os.path.join(a[0], 'f*.*'))))
dr = curve(sorted(glob.glob(os.path.join(opt('--ref'), 'f*.*')))) if opt('--ref') else None
if len(d) < 3 or (dr is not None and len(dr) < 3):   # a check that saw nothing must not pass
    print('no frames found in', a[0] if len(d) < 3 else opt('--ref'), '(need at least 3 fNNNN images)'); sys.exit(1)
rmov = lambda n: dr is None or dr[min(len(dr) - 1, n // R)] >= .15
kink = lambda x, i: x[i] > .35 and x[i - 1] > .35 and max(x[i], x[i - 1]) / min(x[i], x[i - 1]) > 2.2
allow = set()
for c in cuts: allow.update(range(c * R - 2, c * R + 3))
if dr is not None:
    for i in range(2, len(dr)):
        if kink(dr, i) or dr[i] > 12: allow.update(range(i * R - 2 * R, i * R + 2 * R + 1))
frozen, i = [], max(1, skip)
while i < len(d):
    if d[i] < .02:
        j = i
        while j < len(d) and d[j] < .02: j += 1
        if j - i >= 3 and rmov(i) and rmov(j - 1): frozen.append((i, j - i))
        i = j
    else: i += 1
jerky = [i for i in range(max(2, skip), len(d)) if i not in allow and kink(d, i)]
jumps = [i for i in range(1, len(d)) if d[i] > 25 and i not in allow]
rep = [i for i in range(1, len(d) - 1) if d[i] < .02 and d[i - 1] > .35 and d[i + 1] > .35]
moving = max(1, int((d > .35).sum()))
print(f'{len(d)} frames | frozen runs: {len(frozen)} {[(f"f{s}", n) for s, n in frozen]}')
print(f'jerky steps: {len(jerky)} ' + ' '.join(f'f{i}({d[i - 1]:.2f}->{d[i]:.2f})' for i in jerky[:40]))
print(f'jumps: {len(jumps)} ' + ' '.join(f'f{i}({d[i]:.1f})' for i in jumps))
print(f'repeated frames inside motion: {len(rep)} ({100 * len(rep) / moving:.0f}% of moving frames) ' + ' '.join(f'f{i}' for i in rep[:20]))
ok = not frozen and len(jerky) < 5 and not jumps and len(rep) <= 0.02 * moving
print('RESULT:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
