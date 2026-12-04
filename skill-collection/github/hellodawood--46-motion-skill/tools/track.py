"""track.py F0 F1 [--ref ref/full] [--down 4] [--out an] -- measure a reference camera (numpy only, no OpenCV).

For frames F0..F1 it chains frame-to-frame similarity transforms (scale s, translation tx, ty) estimated from many
patch matches (FFT normalised cross-correlation, sub-pixel parabola peak, 3 rounds of outlier rejection).
Output an/cam_F0_F1.json: per frame {f, s, tx, ty, res, n}: the transform that maps a pixel of frame F0 to this frame,
in the reference's full-resolution pixels. res = median residual (px), n = patches kept.
Use it to rebuild a reference camera move exactly (zoom = s, pan = tx/ty), then feed the result to a page track.

Rules learned the hard way:
- Track from a >= 1080p copy of the reference. Below that, the measurements are noise; find a better copy or say so.
- Run tools/validate_tracks.py on the result. Never smooth the track with a generic curve: smoothing turns the measured
  snap into a mushy glide. Fix single bad reads only.
- A frame with 'nomatch' (a cut, a flash, a blank) breaks the chain: track each shot separately.
- Low-texture frames (flat colour) give few patches: check n and res before trusting a frame."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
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
F0, F1 = int(a[0]), int(a[1])
D = int(opt('--down', '4')); OUT = opt('--out', 'an')
files = dict(frame_files(opt('--ref', os.path.join('ref', 'full'))))
W0, H0 = Image.open(files[F0]).size


def load(n):
    return np.asarray(Image.open(files[n]).convert('L').resize((W0 // D, H0 // D), Image.BILINEAR), dtype=np.float32)


def ncc(tpl, img):
    th, tw = tpl.shape; H, W = img.shape
    t = tpl - tpl.mean(); t /= (np.linalg.norm(t) + 1e-6)
    num = np.fft.irfft2(np.fft.rfft2(img, s=(H, W)) * np.fft.rfft2(t[::-1, ::-1], s=(H, W)), s=(H, W))[th - 1:, tw - 1:]
    c1 = np.cumsum(np.cumsum(np.pad(img, ((1, 0), (1, 0))), 0), 1); c2 = np.cumsum(np.cumsum(np.pad(img ** 2, ((1, 0), (1, 0))), 0), 1)
    box = lambda c: c[th:, tw:] - c[:-th, tw:] - c[th:, :-tw] + c[:-th, :-tw]
    s1, s2 = box(c1), box(c2); var = np.maximum(s2 - s1 ** 2 / (th * tw), th * tw * 25.0)
    return num / np.sqrt(var)


def pair(a_, b_, P=48, R=40):
    H, W = a_.shape; src, dst = [], []
    for y in range(P, H - 2 * P, P):
        for x in range(P, W - 2 * P, P):
            tpl = a_[y:y + P, x:x + P]
            if tpl.std() < 6:
                continue
            y0, x0 = max(0, y - R), max(0, x - R); win = b_[y0:y + P + R, x0:x + P + R]
            if win.shape[0] < P + 2 or win.shape[1] < P + 2:
                continue
            c = ncc(tpl, win); i = np.unravel_index(np.argmax(c), c.shape)
            if c[i] < .85:
                continue
            sp = lambda m, l, r: 0 if abs(l - 2 * m + r) < 1e-6 else .5 * (l - r) / (l - 2 * m + r)
            oy = sp(c[i], c[max(i[0] - 1, 0), i[1]], c[min(i[0] + 1, c.shape[0] - 1), i[1]])
            ox = sp(c[i], c[i[0], max(i[1] - 1, 0)], c[i[0], min(i[1] + 1, c.shape[1] - 1)])
            src.append((x + P / 2, y + P / 2)); dst.append((x0 + i[1] + ox + P / 2, y0 + i[0] + oy + P / 2))
    src, dst = np.array(src), np.array(dst); best = None
    for _ in range(3):
        if len(src) < 4:
            return None
        A = np.zeros((2 * len(src), 3)); A[0::2, 0] = src[:, 0]; A[0::2, 1] = 1; A[1::2, 0] = src[:, 1]; A[1::2, 2] = 1
        bb = dst.reshape(-1); p = np.linalg.lstsq(A, bb, rcond=None)[0]
        res = np.linalg.norm((A @ p - bb).reshape(-1, 2), axis=1); keep = res < max(1.5, 2.5 * np.median(res))
        best = (p, float(np.median(res)), int(keep.sum())); src, dst = src[keep], dst[keep]
    return best


if __name__ == '__main__':
    out = [dict(f=F0, s=1, tx=0, ty=0, res=0, n=0)]; s, tx, ty = 1.0, 0.0, 0.0; prev = load(F0)
    for n in range(F0 + 1, F1 + 1):
        cur = load(n); r = pair(prev, cur)
        if r is None:
            out.append(dict(f=n, err='nomatch')); prev = cur; continue
        (k, bx, by), res, kept = r
        s, tx, ty = s * k, tx * k + bx, ty * k + by
        out.append(dict(f=n, s=round(s, 5), tx=round(tx * D, 2), ty=round(ty * D, 2), res=round(res * D, 2), n=kept)); prev = cur
    os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, f'cam_{F0}_{F1}.json')
    json.dump(out, open(p, 'w'), indent=0)
    for o in out:
        print(o)
    print('->', p)
