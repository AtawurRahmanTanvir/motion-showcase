"""stack.py OUT.jpg F0 F1 [--n 10 | --step 1] [--ratio 2] [--ref ref/full] [--ours frames] [--blend]
Stacked sync sheet: per column one moment, the REFERENCE on top and OURS below (same frame number), optionally a
third row with both at 50% (onion skin: any position or size difference shows as a double edge).
Use it per shot (--n 10 spreads 10 moments over the shot) and on every seam (--step 1 over the 2 frames each side).
F0/F1 are REFERENCE frame numbers; with --ratio 2 our frame is 2 x F."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 4:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
from PIL import Image, ImageDraw

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
out, F0, F1 = a[0], int(a[1]), int(a[2]); R = int(opt('--ratio', 1))
RD, OD = opt('--ref', 'ref/full'), opt('--ours', 'frames')
if '--step' in a: fs = list(range(F0, F1 + 1, int(opt('--step'))))
else:
    n = int(opt('--n', 10)); fs = sorted({round(F0 + (F1 - F0) * i / max(1, n - 1)) for i in range(n)})
def load(d, F):
    m = [p for w in (4, 5, 6) for p in glob.glob(os.path.join(d, f'f{F:0{w}d}.*'))][:1]
    return Image.open(m[0]).convert('RGB').resize((384, 216), Image.LANCZOS) if m else Image.new('RGB', (384, 216), (255, 0, 255))
rows = 3 if '--blend' in a else 2
S = Image.new('RGB', (384 * len(fs), rows * 216 + 18), 'black'); g = ImageDraw.Draw(S)
for k, F in enumerate(fs):
    r, o = load(RD, F), load(OD, F * R)
    S.paste(r, (k * 384, 18)); S.paste(o, (k * 384, 18 + 216))
    if rows == 3: S.paste(Image.blend(r, o, .5), (k * 384, 18 + 432))
    g.text((k * 384 + 4, 3), f'ref f{F} / ours f{F * R}', fill=(120, 255, 120))
os.makedirs(os.path.dirname(out) or '.', exist_ok=True); S.save(out, quality=85); print(out)
