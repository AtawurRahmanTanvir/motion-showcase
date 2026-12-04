"""cuts.py FRAMES|video.mp4 [--fps 30] -- list the hard cuts of a reference (or of your render).

A cut = per-frame difference d > 10 AND > 2.5x the median of the 13 frames around it (d = mean |frame - previous| on a
96x96 grey copy). A whip or a fast zoom raises d for several frames in a row, so the local median keeps it from
being called a cut. Check every cut by eye on its frame +-1: an off-by-one cut in a remake shows as a one-frame flash.
Prints every candidate with its time; writes out/cuts.txt."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files, grey  # noqa: E402

a = sys.argv[1:]
FPS = float(a[a.index('--fps') + 1]) if '--fps' in a else 30.0
files = frame_files(a[0], size=(96, 96))
g = [grey(p, (96, 96)) for _, p in files]
d = np.r_[0.0, [np.abs(g[i] - g[i - 1]).mean() for i in range(1, len(g))]]
cuts = [i for i in range(1, len(d)) if d[i] > 10 and d[i] > 2.5 * np.median(d[max(1, i - 6):i + 7])]
os.makedirs('out', exist_ok=True)
with open(os.path.join('out', 'cuts.txt'), 'w') as f:
    for i in cuts:
        line = f'f{files[i][0]}  t={files[i][0] / FPS:.3f}s  d={d[i]:.1f}'
        print(line); f.write(line + '\n')
print(len(files), 'frames,', len(cuts), 'cut candidates')
