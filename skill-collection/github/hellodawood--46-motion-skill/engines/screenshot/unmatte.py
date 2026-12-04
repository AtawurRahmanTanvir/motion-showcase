"""unmatte.py SCREENSHOT.png boxes.json [--trace NAME #RRGGBB [tol]] -- cut a static screenshot into pieces (no HTML).

Run from the film folder. Writes the same pieces/ folder as cut.mjs, so every template reads either.
boxes.json:
  { "bg": "#111111" | "auto",            the flat page colour the UI sits on ("auto" = median of the image border)
    "scale": 2,                          screenshot px per layout px (a retina capture: 2; box coords stay in screenshot px)
    "privacy": [[x0, y0, x1, y1], ...],  painted with bg FIRST (names, avatars, emails, private numbers), on every output
    "pieces": [ { "name": "total", "box": [x0, y0, x1, y1], "parent": null,
                  "paint": [[x0, y0, x1, y1]],             areas inside this piece painted out (a plate with a hole)
                  "number": { "text": "$48,210.75", "chars": [[x0, x1], ...], "font": "600 56px Inter", "color": "#131315" } } ] }
How a piece is cut: min-alpha UN-MATTING against the flat bg. For each pixel, the smallest alpha that can produce its
colour as (some colour) over bg; then the colour is un-premultiplied. Over the same bg the piece reproduces the
screenshot exactly (MEASURED on a real dashboard: worst round trip 0.85/255 over 59 pieces). Over another colour, grey
anti-aliased text shifts tone slightly, so keep the stage background = bg under every piece.
A lossy screenshot (WebP/JPEG) keeps its soft edges and ringing in every piece: get a PNG of the real page if you can.
"number" chars: each character's x range in the screenshot; those crops become glyph sprites (real pixels). Digits the
screenshot does not contain are typeset in "font" while rolling (fit the font first: render candidates, downscale like
the capture, compare; the closest scored a mean error of 5.7/255 on one dashboard).
--trace NAME #hex tol: a chart line's centre per pixel column (pixels within tol of the colour) -> the piece's chart path.
Also writes pieces/checks/roundtrip.txt (per-piece max error) and pieces/checks/contact.png (pieces on a checkerboard)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

a = sys.argv[1:]
src, cfgp = a[0], a[1]
cfg = json.load(open(cfgp)); S = float(cfg.get('scale', 1))
OUT = os.path.join(os.getcwd(), 'pieces'); os.makedirs(os.path.join(OUT, 'checks'), exist_ok=True); os.makedirs(os.path.join(OUT, 'glyphs'), exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB'), np.float32)
H, W = im.shape[:2]
if cfg.get('bg', 'auto') == 'auto':
    border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]])
    bg = np.median(border, 0)
else:
    h = cfg['bg'].lstrip('#'); bg = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
print('background', bg.astype(int).tolist())
for x0, y0, x1, y1 in cfg.get('privacy', []):
    im[y0:y1, x0:x1] = bg
base = im.copy()
Image.fromarray(base.astype(np.uint8)).save(os.path.join(OUT, 'base.png'))
empty = base.copy()


def unmatte(c):
    hi = np.where(c > bg, (c - bg) / np.maximum(255 - bg, 1e-3), (bg - c) / np.maximum(bg, 1e-3))
    al = np.clip(hi.max(2), 0, 1)
    f = np.where(al[..., None] > 1e-4, (c - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 1e-4), 0)
    return np.dstack([np.clip(f, 0, 255), al * 255])


meta = {'W': W / S, 'H': H / S, 'scale': S, 'bg': 'rgb(%d, %d, %d)' % tuple(bg.astype(int)), 'pieces': []}
report = []
traces = {}
if '--trace' in a:
    i = a.index('--trace'); traces[a[i + 1]] = (a[i + 2], float(a[i + 3]) if len(a) > i + 3 and not a[i + 3].startswith('--') else 40)
for p in cfg['pieces']:
    x0, y0, x1, y1 = p['box']; c = base[y0:y1, x0:x1].copy()
    for px0, py0, px1, py1 in p.get('paint', []):
        c[py0 - y0:py1 - y0, px0 - x0:px1 - x0] = bg
    rgba = unmatte(c)
    Image.fromarray(np.round(rgba).astype(np.uint8), 'RGBA').save(os.path.join(OUT, p['name'] + '.png'))
    al = rgba[..., 3:4] / 255; back = rgba[..., :3] * al + bg * (1 - al)
    err = float(np.abs(np.round(back) - c).max()); report.append(f"{p['name']}: max round-trip error {err:.2f}/255")
    empty[y0:y1, x0:x1] = bg
    rec = {'name': p['name'], 'file': p['name'] + '.png', 'box': [x0 / S, y0 / S, x1 / S, y1 / S], 'parent': p.get('parent')}
    if p.get('number'):
        n = p['number']; g = {}
        ch = n.get('chars') or []
        os.makedirs(os.path.join(OUT, 'glyphs', p['name']), exist_ok=True)
        for k, (cx0, cx1) in enumerate(ch):
            c0 = n['text'][k]
            if c0 in g:
                continue
            f = f"glyphs/{p['name']}/g{ord(c0)}.png"
            Image.fromarray(np.round(unmatte(base[y0:y1, cx0:cx1])).astype(np.uint8), 'RGBA').save(os.path.join(OUT, f))
            g[c0] = {'file': f, 'w': (cx1 - cx0) / S, 'h': (y1 - y0) / S, 'origin': 0, 'adv': (cx1 - cx0) / S, 'baseline': None}
        rec['number'] = {'text': n['text'], 'chars': [{'c': n['text'][k], 'x': cx0 / S, 'w': (cx1 - cx0) / S} for k, (cx0, cx1) in enumerate(ch)],
                         'baseline': None, 'glyphs': g, 'font': n.get('font'), 'color': n.get('color'), 'top': y0 / S}
    if p['name'] in traces:
        hx, tol = traces[p['name']]; col = np.array([int(hx.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
        m = np.abs(base[y0:y1, x0:x1] - col).max(2) < tol; pts = []
        for x in range(m.shape[1]):
            ys = np.nonzero(m[:, x])[0]
            if len(ys):
                pts.append([(x0 + x + .5) / S, (y0 + ys.mean() + .5) / S])
        rec['chart'] = {'path': pts, 'stroke': hx, 'width': None}
        print(f"traced {p['name']}: {len(pts)} columns")
    meta['pieces'].append(rec)
Image.fromarray(empty.astype(np.uint8)).save(os.path.join(OUT, 'base_empty.png'))
json.dump(meta, open(os.path.join(OUT, 'pieces.json'), 'w'), indent=1)
open(os.path.join(OUT, 'checks', 'roundtrip.txt'), 'w').write('\n'.join(report) + '\n')
# contact sheet: every piece over a checkerboard (holes, halos and bad boxes show at once)
tiles = []
for p in meta['pieces']:
    t = Image.open(os.path.join(OUT, p['file'])); k = min(1, 360 / t.width, 200 / t.height); t = t.resize((max(1, int(t.width * k)), max(1, int(t.height * k))))
    cb = Image.new('RGBA', t.size, (255, 255, 255, 255)); d = ImageDraw.Draw(cb)
    for yy in range(0, t.height, 10):
        for xx in range(0, t.width, 10):
            if (xx // 10 + yy // 10) % 2: d.rectangle([xx, yy, xx + 9, yy + 9], fill=(205, 205, 205, 255))
    cb.alpha_composite(t); tiles.append((p['name'], cb.convert('RGB')))
cols = 4; sheet = Image.new('RGB', (cols * 380, max(1, (len(tiles) + cols - 1) // cols) * 230), 'white'); dr = ImageDraw.Draw(sheet)
for i, (n, t) in enumerate(tiles):
    x, y = (i % cols) * 380, (i // cols) * 230; sheet.paste(t, (x + 10, y + 22)); dr.text((x + 10, y + 5), n, fill='black')
sheet.save(os.path.join(OUT, 'checks', 'contact.png'))
print('\n'.join(report)); print(f"pieces/: {len(meta['pieces'])} pieces, base.png, base_empty.png, checks/")
