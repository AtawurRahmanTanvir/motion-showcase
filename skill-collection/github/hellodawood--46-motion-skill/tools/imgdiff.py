"""imgdiff.py A B [--save diff.png] -- how different are two images, or two frame folders (same names)?

Use it after an edit that should change NOTHING visible (a refactor, a speed-up): render the same frames before and
after and diff them. Any max above 0 means the edit changed the picture. Also the honest way to compare your rest
frame against the real screenshot under the same camera.
Prints mean, p99 and max absolute difference (0-255) per pair; --save writes an amplified (x4) difference image."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob
import os
import sys

import numpy as np
from PIL import Image

a = sys.argv[1:]
A, B = a[0], a[1]
pairs = [(A, B)] if os.path.isfile(A) else [(p, os.path.join(B, os.path.basename(p))) for p in sorted(glob.glob(os.path.join(A, 'f*.*')))]
worst = 0
for pa, pb in pairs:
    if not os.path.exists(pb):
        print('missing', pb); continue
    x = np.asarray(Image.open(pa).convert('RGB'), np.float32); y = np.asarray(Image.open(pb).convert('RGB'), np.float32)
    if x.shape != y.shape:
        print(os.path.basename(pa), 'size differs', x.shape, y.shape); worst = 255; continue
    d = np.abs(x - y).max(2); worst = max(worst, float(d.max()))
    print(f'{os.path.basename(pa)}: mean {d.mean():.3f}  p99 {np.percentile(d, 99):.1f}  max {d.max():.0f}')
    if '--save' in a and len(pairs) == 1:
        Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).save(a[a.index('--save') + 1])
print('identical' if worst == 0 else f'max difference {worst:.0f}')
sys.exit(0 if worst == 0 else 1)
