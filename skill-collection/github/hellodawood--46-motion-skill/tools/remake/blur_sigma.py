"""blur_sigma.py SHARP_FRAME F0 F1 [--box x0,y0,x1,y1] [--dir ref/full]
How blurred is each frame of a blur ramp, as a Gaussian sigma in px? Compares the gradient energy of frame F with a
sharp frame of the SAME content (SHARP_FRAME) blurred by increasing sigmas. Also prints the direction from the
mean x and y gradients: gx/gy under 0.67 = horizontal motion blur (vertical edges smeared), over 1.5 = vertical.
A one-direction blur reads as a smaller round sigma: use the number to compare frames of one ramp, the ratio for
the direction. Valid only inside one shot where the content stays the same. Under ~0.35 px it is compression noise."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 4:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter

def fpath(d, F):  # frame file F in folder d, named f0000.* or f00000.*
    for p in (4, 5, 6):
        m = glob.glob(os.path.join(d, f'f{F:0{p}d}.*'))
        if m: return m[0]
    raise SystemExit(f'frame {F} not found in {d}')

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
S, F0, F1, D = int(a[0]), int(a[1]), int(a[2]), opt('--dir', 'ref/full')
box = tuple(int(v) for v in opt('--box').split(',')) if opt('--box') else None
def im(F):
    x = Image.open(fpath(D, F)).convert('L')
    return x.crop(box) if box else x
ge = lambda g: float((np.diff(g, axis=0)[:, :-1] ** 2 + np.diff(g, axis=1)[:-1] ** 2).mean())
sharp = im(S); table = [(s, ge(np.asarray(sharp.filter(ImageFilter.GaussianBlur(float(s))), np.float32))) for s in np.arange(0, 40.01, .25)]
for F in range(F0, F1 + 1):
    g = np.asarray(im(F), np.float32); e = ge(g)
    sig = next((s for s, v in table if v <= e), 40.0)
    gx, gy = np.abs(np.diff(g, axis=1)).mean(), np.abs(np.diff(g, axis=0)).mean()
    d = 'horizontal blur' if gy > 1.5 * gx else 'vertical blur' if gx > 1.5 * gy else 'even'
    print(f'f{F}  sigma ~{sig:.2f} px   gx/gy {gx / max(gy, 1e-6):.2f} ({d})')
