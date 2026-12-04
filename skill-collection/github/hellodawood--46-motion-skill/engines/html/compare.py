"""compare.py TAG F1 F2 ... -> out/<OUT>/cmp/sheet_TAG.jpg: per row REFERENCE | OURS | 50 % overlay (onion skin).

The overlay column is the fast way to see a position or size mismatch: anything that does not line up doubles.
REF frames: ref/full/fNNNN.jpg (tools/extract_ref.py writes them, 0-based, at the reference's own fps).
OURS: out/<OUT>/stills/fNNNN.png (render.mjs frames|compare writes them).
Env: OUT (sub-folder of out/), PAD (4), FPS (for the time label), REF_DIR (ref/full), REF_EXT (jpg)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys
from fractions import Fraction

from PIL import Image, ImageDraw

FILM = os.getcwd()
OUT = os.path.join(FILM, 'out', os.environ.get('OUT', ''))
PAD, FPS = int(os.environ.get('PAD', '4')), float(Fraction(os.environ.get('FPS', '30')))
REF_DIR, REF_EXT = os.environ.get('REF_DIR', os.path.join('ref', 'full')), os.environ.get('REF_EXT', 'jpg')
os.makedirs(os.path.join(OUT, 'cmp'), exist_ok=True)
W, H = 640, 360
tag, fr = sys.argv[1], [int(a) for a in sys.argv[2:]]
S = Image.new('RGB', (W * 3 + 20, (H + 22) * len(fr)), 'white'); d = ImageDraw.Draw(S)
for i, F in enumerate(fr):
    rp = os.path.join(FILM, REF_DIR, f'f{F:0{PAD}d}.{REF_EXT}')
    ref = Image.open(rp).convert('RGB').resize((W, H)) if os.path.exists(rp) else Image.new('RGB', (W, H), (255, 0, 255))
    ours = Image.open(os.path.join(OUT, 'stills', f'f{F:0{PAD}d}.png')).convert('RGB').resize((W, H))
    y = i * (H + 22) + 20
    S.paste(ref, (0, y)); S.paste(ours, (W + 10, y)); S.paste(Image.blend(ref, ours, .5), (2 * W + 20, y))
    d.text((4, y - 16), f'REF f{F}  t={F / FPS:.3f}s' + ('' if os.path.exists(rp) else '  (MISSING: magenta)'), fill='black')
    d.text((W + 14, y - 16), f'OURS f{F}', fill='black'); d.text((2 * W + 24, y - 16), 'overlay 50/50', fill='black')
p = os.path.join(OUT, 'cmp', f'sheet_{tag}.jpg'); S.save(p, quality=86); print('sheet ->', os.path.relpath(p, FILM))
