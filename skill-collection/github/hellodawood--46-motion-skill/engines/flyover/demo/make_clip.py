"""make_clip.py -> demo/clip.webm: a 4 s product "video" for the invented demo landing page (a report filling in).
Everything is drawn here with Pillow (no third-party footage), then encoded to VP8 WebM through an image2pipe, so it
works with stripped ffmpeg builds. Run from engines/flyover:  python3 demo/make_clip.py"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import subprocess
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'lib'))
from ffbin import popen_ff, png_bytes  # noqa: E402

W, H, FPS, N = 960, 540, 30, 120
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clip.webm')
p = popen_ff(['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libvpx', '-b:v', '1M',
              '-pix_fmt', 'yuv420p', '-auto-alt-ref', '0', out], stdin=subprocess.PIPE)
ss = lambda n: 0 if n <= 0 else 1 - .61 * .78 ** (n - 1) if n >= 1 else .39 * n
for i in range(N):
    im = Image.new('RGB', (W, H), (250, 249, 246)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([40, 40, W - 40, H - 40], 22, fill=(255, 255, 255), outline=(232, 230, 226))
    d.text((80, 74), 'Weekly digest', fill=(19, 19, 21))
    for k in range(7):
        h = [120, 180, 150, 240, 210, 300, 330][k] * ss(i / 1.0 - 6 * k)
        x = 100 + k * 110
        d.rounded_rectangle([x, 440 - h, x + 64, 440], 10, fill=(211, 96, 44) if k == 6 else (236, 214, 200))
    typed = 'Revenue up, churn flat, three accounts to call.'[:max(0, int((i - 50) * 1.4))]
    d.text((80, 470), typed, fill=(110, 110, 115))
    p.stdin.write(png_bytes(im))
p.stdin.close(); p.wait(); print('wrote', out)
