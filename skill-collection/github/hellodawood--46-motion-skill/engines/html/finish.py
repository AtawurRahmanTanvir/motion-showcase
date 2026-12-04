"""Film finish, applied per frame in numpy right before the frame goes into the encoder (encode.py FINISH=ui|cinema).

Order (float32, 0..255):
  1. halation (cinema only): pixels with luma > 0.72, tinted (1, .42, .18), blurred at quarter size (radius 18),
     added back at 0.16
  2. 1 px chromatic fringe (cinema only), EDGE-CLAMPED: red one pixel right, blue one pixel left. Never np.roll: it wraps
     the last column onto the first and draws a coloured line down both frame edges.
  3. vignette: x (1 - k (nx^2 + ny^2) / 2), corners end at 65 % for cinema (k .35), 88 % for UI films (k .12)
  4. FRESH grain every frame: a fixed bank of 10 grain patterns loops and reads as a static overlay. Seeded by the frame
     number, so a re-render is identical. Weighted toward midtones.
Strength rule (RULE OF THUMB): if you can identify the finish in a single still, it is too strong. UI product films:
vignette + grain only.
"""
import numpy as np
from PIL import Image, ImageFilter

PRESETS = {
    'ui': dict(halation=0, fringe=False, vignette=.12, grain=.9 * .55),
    'cinema': dict(halation=.16, fringe=True, vignette=.35, grain=.55),
}


def finish(img, i, preset='ui'):
    o = PRESETS[preset]
    x = np.asarray(img.convert('RGB'), np.float32)
    H, W = x.shape[:2]
    if o['halation']:
        L = x.mean(2) / 255
        hi = np.clip((L - .72) / .28, 0, 1)[..., None] * x * np.array([1, .42, .18], np.float32)
        small = Image.fromarray(np.clip(hi, 0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(18))
        x += np.asarray(small.resize((W, H), Image.BILINEAR), np.float32) * o['halation']
    if o['fringe']:
        x[:, 1:, 0] = x[:, :-1, 0].copy()
        x[:, :-1, 2] = x[:, 1:, 2].copy()
    if o['vignette']:
        ny, nx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]
        x *= (1 - o['vignette'] * (nx * nx + ny * ny) / 2)[..., None]
    if o['grain']:
        rng = np.random.default_rng(1000 + i)
        g = rng.normal(0, 1, (H // 2, W // 2)) * 30 + 128
        g = np.asarray(Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) - 128
        L = np.clip(x.mean(2) / 255, 0, 1)
        x += (g * (.35 + .65 * 4 * L * (1 - L)) * o['grain'])[..., None]
    return Image.fromarray(np.clip(x + .5, 0, 255).astype(np.uint8))
