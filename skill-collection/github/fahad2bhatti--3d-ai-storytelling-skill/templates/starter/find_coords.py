"""
Labeled pixel grid over your character image, to read exact (x, y) mouth positions
for MAIN_MOUTH and BUDDY_MOUTH in Reel.tsx.

Usage:
  pip install pillow
  python3 find_coords.py public/char.jpeg                      -> char_grid.jpg (whole image)
  python3 find_coords.py public/char.jpeg 420 1000 900 1350    -> char_grid.jpg (zoomed region x0 y0 x1 y1)

Zoom into the mouth region, read the x/y labels at the center of the lips, then delete char_grid.jpg.
"""
import sys
from PIL import Image, ImageDraw

src = sys.argv[1] if len(sys.argv) > 1 else "public/char.jpeg"
im = Image.open(src).convert("RGB")
x0, y0, x1, y1 = 0, 0, im.width, im.height
if len(sys.argv) >= 6:
    x0, y0, x1, y1 = map(int, sys.argv[2:6])
region = im.crop((x0, y0, x1, y1))

# whole image: 100px grid. zoomed region: 50px grid.
step = 100 if (x1 - x0) > 700 else 50
scale = 1 if (x1 - x0) > 700 else 2
region = region.resize((region.width * scale, region.height * scale), Image.LANCZOS)
d = ImageDraw.Draw(region)

for x in range((x0 // step + 1) * step, x1, step):
    px = (x - x0) * scale
    d.line([(px, 0), (px, region.height)], fill=(255, 255, 255), width=1)
    d.text((px + 3, 3), str(x), fill=(255, 235, 0))
for y in range((y0 // step + 1) * step, y1, step):
    py = (y - y0) * scale
    d.line([(0, py), (region.width, py)], fill=(255, 255, 255), width=1)
    d.text((3, py + 3), str(y), fill=(255, 235, 0))

region.save("char_grid.jpg", quality=90)
print(f"Saved char_grid.jpg  (region {x0},{y0} -> {x1},{y1}, grid every {step}px)")
