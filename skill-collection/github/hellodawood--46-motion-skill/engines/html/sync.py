"""sync.py -> out/side-by-side.mp4: the reference and your render, frame-locked, with your mix as the sound.
This is the remake deliverable and the only honest motion check: stills cannot show lag, float or rhythm.

    python3 $SKILL/engines/html/sync.py                       side by side, 1920x1080, rounded panels with labels
    LAYOUT=stacked python3 .../sync.py                         reference on top, render below (1920x2160, full size each)

Reads ref/full/fNNNN.jpg and frames/fNNNN.png for frames 0..N-1 (N = the smaller count). Every row is the same frame
number, with a frame counter on each panel in stacked mode. The reference's own audio is never used.
Audio is padded/trimmed to the video length in numpy (never -shortest).
Env: FPS (frames/_meta.json, else 30), PAD (4), LAYOUT (side | stacked), LABELS ("original,remake"), OUT_NAME,
     REF_DIR (ref/full), REF_EXT (jpg), FRAMES (frames), FONT (a .ttf), FFMPEG / FFMPEG_DIR."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob
import json
import os
import subprocess
import sys
import tempfile
from fractions import Fraction

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib'))
from ffbin import popen_ff, run_ff, png_bytes, read_audio, write_wav  # noqa: E402

FILM = os.getcwd()
FR_DIR = os.path.join(FILM, os.environ.get('FRAMES', 'frames'))
mf = os.path.join(FR_DIR, '_meta.json')
FPS = os.environ.get('FPS') or str((json.load(open(mf)) if os.path.exists(mf) else {}).get('fps', 30))
PAD, LAYOUT = int(os.environ.get('PAD', '4')), os.environ.get('LAYOUT', 'side')
LABELS = os.environ.get('LABELS', 'original,remake').split(',')
REF_DIR, REF_EXT = os.path.join(FILM, os.environ.get('REF_DIR', os.path.join('ref', 'full'))), os.environ.get('REF_EXT', 'jpg')
n = min(len(glob.glob(os.path.join(REF_DIR, f'f*.{REF_EXT}'))), len(glob.glob(os.path.join(FR_DIR, 'f*.png'))))
if not n:
    raise SystemExit('need ref/full/f*.jpg and frames/f*.png')


def font(sz):
    for f in [os.environ.get('FONT'), '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/Library/Fonts/Arial Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf']:
        if f and os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


FNT = font(28)


def tag(d, x, y, t):
    b = d.textbbox((0, 0), t, font=FNT); w, h = b[2] - b[0] + 28, b[3] - b[1] + 20
    d.rounded_rectangle([x, y, x + w, y + h], 12, fill=(15, 20, 25)); d.text((x + 14, y + 8 - b[1]), t, fill='white', font=FNT)


if LAYOUT == 'stacked':
    CW, CH = 1920, 2160
else:
    CW, CH = 1920, 1080
    PW = (CW - 96) // 2; PH = PW * 9 // 16; boxes = [(32, (CH - PH) // 2 + 24), (64 + PW, (CH - PH) // 2 + 24)]
os.makedirs(os.path.join(FILM, 'out'), exist_ok=True)
vid = os.path.join(FILM, 'out', '_sync.mp4')
p = popen_ff(['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow',
              '-crf', '17', '-pix_fmt', 'yuv420p', '-frames:v', str(n), vid], stdin=subprocess.PIPE)
for F in range(n):
    srcs = (os.path.join(REF_DIR, f'f{F:0{PAD}d}.{REF_EXT}'), os.path.join(FR_DIR, f'f{F:0{PAD}d}.png'))
    c = Image.new('RGB', (CW, CH), (242, 243, 245)); d = ImageDraw.Draw(c)
    if LAYOUT == 'stacked':
        for i, s in enumerate(srcs):
            c.paste(Image.open(s).convert('RGB').resize((1920, 1080), Image.LANCZOS), (0, 1080 * i))
            tag(d, 16, 16 + 1080 * i, f'{LABELS[i].upper()}  f{F}')
    else:
        for i, s in enumerate(srcs):
            x, y = boxes[i]
            im = Image.open(s).convert('RGB').resize((PW, PH), Image.LANCZOS)
            m = Image.new('L', (PW, PH), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, PW - 1, PH - 1], 16, fill=255)
            c.paste(im, (x, y), m); tag(d, x, y - 62, LABELS[i] if i < len(LABELS) else '')
    p.stdin.write(png_bytes(c))
p.stdin.close()
if p.wait() != 0:
    raise SystemExit('ffmpeg encode failed')
out = os.path.join(FILM, 'out', os.environ.get('OUT_NAME', 'side-by-side') + '.mp4')
aud = os.path.join(FILM, 'audio', 'mix.wav')
if os.path.exists(aud):
    a = read_audio(aud, 48000); k = int(round(n / float(Fraction(FPS)) * 48000))
    a = np.concatenate([a, np.zeros((max(0, k - len(a)), 2), np.float32)])[:k]
    tmp = os.path.join(tempfile.gettempdir(), f'_sync_{os.getpid()}.wav'); write_wav(tmp, a)
    run_ff(['-v', 'error', '-y', '-i', vid, '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
            '-movflags', '+faststart', out], check=True)
    os.remove(tmp); os.remove(vid)
else:
    os.replace(vid, out)
print('wrote', os.path.relpath(out, FILM), f'({n} frames, {LAYOUT})')
