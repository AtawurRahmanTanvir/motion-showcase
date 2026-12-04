"""flash_scan.py FRAMES [--ref REF] [--ref-offset K] [--cuts 52,76] [--skip 52-59] [--thr 6] [--grid 8]
-- find one-frame flashes: an element that jumps away for ONE frame and comes back.

Frame F is a flash where, in some grid cell, F differs from both neighbours while F-1 and F+1 agree with each other.
The test runs per cell of an 8x8 grid on a 384x216 grey copy, so a small element (a word, a logo) cannot hide in a
full-frame average. Frames next to a planned hard cut (--cuts) are skipped. With --ref, the same test runs on the
reference and only flashes that ours has and the reference does not (or that are > 2x stronger) are reported: some
references flash on purpose.
FRAMES / REF: a folder of fNNNN.png|jpg or an MP4. --ref-offset: reference frame number = ours + K (1-based exports: 1).
Score is in grey levels (0-255). Threshold 6 is a RULE OF THUMB. MEASURED once: a bright element strobing across a fast
camera strike scored 12.5; after opening the shutter on those frames it scored 4.4 (under the threshold).
--skip a-b: frame ranges not to test, e.g. whip exits. Above ~50 px per frame the test's "neighbours agree" assumption
breaks (an accelerating exit's frames never agree), so whips report false flashes (TESTED: scores 27-40 on a clean
whip exit). Check those frames by eye instead, on the frame +-1 sheet.
A spinning odometer column also scores in its own cell: digits passing through are out-and-back by nature.
Exit 1 if any flash is found."""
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
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
G, THR, OFF = int(opt('--grid', '8')), float(opt('--thr', '6')), int(opt('--ref-offset', '0'))
CUTS = {int(c) for c in (opt('--cuts', '') or '').split(',') if c}
SKIP = parse_ranges(opt('--skip', ''))


def cells(path):
    g = grey(path, (384, 216))
    return g.reshape(G, 216 // G, G, 384 // G).mean((1, 3))


def flashes(files):
    idx = {n: p for n, p in files}
    ns = sorted(idx); c = {n: cells(idx[n]) for n in ns}; out = {}
    for n in ns:
        if n - 1 not in c or n + 1 not in c:
            continue
        jump = np.minimum(np.abs(c[n] - c[n - 1]), np.abs(c[n] - c[n + 1]))
        back = np.abs(c[n + 1] - c[n - 1])
        sc = jump - back; s = float(sc.max())
        if s > THR:
            i, j = np.unravel_index(int(np.argmax(sc)), sc.shape)   # which cell: where to look
            out[n] = (round(s, 1), f'cell x {j * 100 // G}-{(j + 1) * 100 // G} %, y {i * 100 // G}-{(i + 1) * 100 // G} %')
    return out


OURS_F = frame_files(a[0]); REF_F = frame_files(opt('--ref')) if opt('--ref') else None
for src, ff in ((a[0], OURS_F), (opt('--ref'), REF_F)):
    if ff is not None and len(ff) < 3:   # a check that saw nothing must not pass
        print('no frames found in', src, '(need at least 3 fNNNN images, or a video)'); sys.exit(1)
ours = flashes(OURS_F)
ref = {}
if REF_F:
    ref = {n - OFF: s for n, s in flashes(REF_F).items()}
hits = [(n, s, ref.get(n)) for n, s in sorted(ours.items())
        if not ({n - 1, n, n + 1} & CUTS) and not in_ranges(SKIP, n) and (n not in ref or s[0] > 2 * ref[n][0])]
for n, (s, where), r in hits:
    print(f'FLASH f{n}: score {s} at {where} of the frame' + (f' (reference {r[0]})' if r else ''))
print(len(hits), 'flash(es)', '(ours only)' if opt('--ref') else '')
sys.exit(1 if hits else 0)
