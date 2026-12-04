"""around.py OUT.jpg DIR F1 F2 ... -> one row per frame F: frames F-2, F-1, F, F+1, F+2 (to confirm cuts by eye).

    python3 tools/around.py out/cuts.jpg ref/full 52 76 94
    python3 tools/around.py out/ourcuts.jpg frames 52 76 94       # the same check on your render"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 4:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, os, sys
from PIL import Image, ImageDraw

out, d, fs = sys.argv[1], sys.argv[2], [int(a) for a in sys.argv[3:]]
def frame(F):
    m = [p for w in (4, 5, 6) for p in glob.glob(os.path.join(d, f'f{F:0{w}d}.*'))][:1]
    return Image.open(m[0]).convert('RGB').resize((384, 216)) if m else Image.new('RGB', (384, 216), (255, 0, 255))
S = Image.new('RGB', (5 * 384, len(fs) * 234), 'white'); g = ImageDraw.Draw(S)
for r, F in enumerate(fs):
    for c, k in enumerate(range(F - 2, F + 3)):
        S.paste(frame(k), (c * 384, r * 234 + 18))
        g.text((c * 384 + 4, r * 234 + 3), f'f{k}' + ('  <- candidate' if k == F else ''), fill='red' if k == F else 'black')
os.makedirs(os.path.dirname(out) or '.', exist_ok=True); S.save(out, quality=85); print(out)
