"""cursor.py F0 F1 TF TX TY [--cam an/cam_F0_F1.json] [--base K] [--ref ref/full] [--out an]
-- track a mouse cursor's tip in a reference, robust to any background.

A UI cursor is a black body with a white outline. Each frame is turned into two binary maps (dark < 45, light > 215) and
matched against a template cut from frame TF at tip (TX, TY) (full-resolution px): black-on-black + white-on-white,
minus black-where-white-expected and vice versa. That beats plain correlation on busy screens.
The cursor lives in SCENE space, so when the reference camera zooms, its on-screen size changes: pass --cam (from
track.py) and the template is scaled by s(F)/s(TF). --base K: scale of this shot vs the template's frame (cross-shot).
Output an/cur_F0_F1.json: per frame {f, x, y, score, k}. Keep frames with score > 0.8; validate_tracks.py after."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 6:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from framesrc import frame_files  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
f0, f1, TF, TX, TY = map(int, a[:5])
cam = {o['f']: o for o in json.load(open(opt('--cam'))) if 's' in o} if opt('--cam') else None
BASE = float(opt('--base')) if opt('--base') else None
files = dict(frame_files(opt('--ref', os.path.join('ref', 'full')))); OUT = opt('--out', 'an')
D = 2; PAD = 14; W0, H0 = 84, 124
g = lambda n: np.asarray(Image.open(files[n]).convert('L'), dtype=np.float32)
IW, IH = Image.open(files[TF]).size
T = g(TF)[TY - PAD:TY - PAD + H0, TX - PAD:TX - PAD + W0]
maps = lambda x: ((x < 45).astype(np.float32), (x > 215).astype(np.float32))


def corr(t, img):
    H, W = img.shape; th, tw = t.shape
    return np.fft.irfft2(np.fft.rfft2(img, s=(H, W)) * np.fft.rfft2(t[::-1, ::-1], s=(H, W)), s=(H, W))[th - 1:, tw - 1:]


out = []
for n in range(f0, f1 + 1):
    k = (cam[n]['s'] * BASE if BASE else cam[n]['s'] / cam[TF]['s']) if cam else 1.0
    tw, th = max(6, round(W0 * k / D)), max(6, round(H0 * k / D))
    tb, tw_ = maps(np.asarray(Image.fromarray(T).resize((tw, th), Image.BILINEAR), dtype=np.float32))
    ib, iw = maps(np.asarray(Image.fromarray(g(n)).resize((IW // D, IH // D), Image.BILINEAR), dtype=np.float32))
    s = (corr(tb, ib) + corr(tw_, iw) - corr(tb, iw) - corr(tw_, ib)) / (tb.sum() + tw_.sum() + 1e-6)
    i = np.unravel_index(np.argmax(s), s.shape)
    out.append(dict(f=n, x=round(float(i[1] * D + PAD * k), 1), y=round(float(i[0] * D + PAD * k), 1), score=round(float(s[i]), 3), k=round(k, 3)))
os.makedirs(OUT, exist_ok=True); json.dump(out, open(os.path.join(OUT, f'cur_{f0}_{f1}.json'), 'w'), indent=0)
for o in out:
    print(o)
