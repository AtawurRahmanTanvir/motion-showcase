"""sheet.py OUT.jpg COLS F1 F2 ... [--dir DIR] [--ext png]  -> a labelled grid of frames (a contact sheet).
    python3 sheet.py out/stills-sheet.jpg 4 0 40 80 120 --dir out/stills
    python3 sheet.py out/sheet-2fps.jpg 8 $(seq 0 15 899) --dir frames          # 2 per second at 30 fps
    python3 sheet.py out/ref-sheet.jpg 6 0 30 60 --dir ref/full --ext jpg
    python3 sheet.py out/mp4-sheet.jpg 10 --mp4 film.mp4 --every 0.5            # straight from the MP4 (what viewers see),
                                                                                  # exact frames, labelled frame + time
A missing frame shows as magenta. Env: PAD (4)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import io
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib'))
a = sys.argv[1:]
out, cols = a[0], int(a[1])
opt = lambda k, dflt=None: (a[a.index(k) + 1] if k in a else dflt)
d_, ext, mp4, every = opt('--dir', 'out/stills'), opt('--ext', 'png'), opt('--mp4'), float(opt('--every', '0.5'))
PAD, W, H = int(os.environ.get('PAD', '4')), 384, 216
ims = []
if mp4:
    # decode EVERY frame small and pick by frame number: ffmpeg's -r resampling drops/duplicates frames and its
    # timestamps drift (a sheet once showed a '15.0 s' frame from a 14.5 s film)
    from fractions import Fraction
    from ffbin import run_ff, probe_frames
    info = probe_frames(mp4) or {}
    fps = float(Fraction(opt('--fps') or info.get('r_frame_rate') or '30'))
    raw = run_ff(['-v', 'error', '-i', os.path.abspath(mp4), '-vf', f'scale={W}:{H}', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                 capture_output=True, check=True).stdout
    sig = b'\x89PNG\r\n\x1a\n'; parts = raw.split(sig)[1:]
    step = max(1, round(every * fps))
    ims = [(f'f{i} {i / fps:.2f}s', Image.open(io.BytesIO(sig + parts[i])).convert('RGB')) for i in range(0, len(parts), step)]
else:
    fl, i = [], 2
    while i < len(a):
        if a[i].startswith('--'): i += 2; continue
        fl.append(int(a[i])); i += 1
    for F in fl:
        p = os.path.join(d_, f'f{F:0{PAD}d}.{ext}')
        ims.append((f'f{F}', Image.open(p).convert('RGB').resize((W, H)) if os.path.exists(p) else Image.new('RGB', (W, H), (255, 0, 255))))
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * W, rows * (H + 18)), 'white'); dr = ImageDraw.Draw(S)
for k, (lab, im) in enumerate(ims):
    x, y = (k % cols) * W, (k // cols) * (H + 18)
    S.paste(im, (x, y + 18)); dr.text((x + 4, y + 3), lab, fill='red')
S.save(out, quality=86); print(out, len(ims), 'frames')
