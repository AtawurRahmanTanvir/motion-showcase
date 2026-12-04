"""stitch.py (run from the film folder; capture.mjs runs it for you)
-> cap/page_K.png and cap/full_K.png: the viewport chunks stitched and cut into slices of 2048 PAGE px (4096 image px
   at scale 2; one WebGL texture each, under the usual 8192-16384 px texture limit)
-> cap/page_small.png, cap/full_small.png: the whole page, small, to check the capture at a glance
-> cap/chk_layers.jpg: every lifted piece on bright magenta, labelled. Transparent edges, missing corners, a piece that
   caught its neighbour or a cookie banner show up at once against magenta. Show this sheet to the human and wait
   for an OK before building anything."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os

from PIL import Image, ImageDraw

CAP = os.path.join(os.getcwd(), 'cap')
C = json.load(open(os.path.join(CAP, 'raw', 'chunks.json'))); H, VH, S = C['H'], C['VH'], C.get('S', 2)
for tag in ('page', 'full'):
    big = Image.new('RGB', (1440 * S, H * S), 'white')
    for s in C['chunks']:
        big.paste(Image.open(os.path.join(CAP, 'raw', f'{tag}_{s:05d}.png')).convert('RGB'), (0, s * S))
    k = 0
    for y in range(0, H, 2048):
        big.crop((0, y * S, 1440 * S, min(H, y + 2048) * S)).save(os.path.join(CAP, f'{tag}_{k}.png')); k += 1
    big.resize((360, max(1, H * 360 // 1440)), Image.LANCZOS).save(os.path.join(CAP, f'{tag}_small.png'))
    print(tag, k, 'slices', big.size)
L = json.load(open(os.path.join(CAP, 'layers.json')))['L']
ims = []
for n in L:
    im = Image.open(os.path.join(CAP, 'L', f'{n}.png')).convert('RGBA'); sc = min(1, 300 / im.width, 260 / im.height)
    bg = Image.new('RGBA', im.size, (255, 0, 200, 255)); bg.alpha_composite(im)
    ims.append((n, bg.convert('RGB').resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))))))
cols, cw, ch = 6, 310, 290
sheet = Image.new('RGB', (cols * cw, max(1, (len(ims) + cols - 1) // cols) * ch), 'white'); d = ImageDraw.Draw(sheet)
for i, (n, im) in enumerate(ims):
    x, y = (i % cols) * cw, (i // cols) * ch; sheet.paste(im, (x + 5, y + 22)); d.text((x + 5, y + 5), n, fill='black')
sheet.save(os.path.join(CAP, 'chk_layers.jpg'), quality=88)
print('pieces', len(ims), '-> cap/chk_layers.jpg')
