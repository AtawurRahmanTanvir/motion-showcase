#!/usr/bin/env python3
"""Draws a grid and mouth crosshairs on the character image so a human can confirm positions.
Usage:
  python3 <skill_dir>/scripts/mouth_preview.py <image> --main X,Y --buddy X,Y [--out out/mouth_preview.png]
Grid squares are 100 px. Coordinates are in the pixels of <image> (same space as set_character.py --w/--h).
Needs: pip install pillow
"""
import argparse, os, sys
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("image")
ap.add_argument("--main", required=True)
ap.add_argument("--buddy", required=True)
ap.add_argument("--out", default=None)
a = ap.parse_args()

img = Image.open(a.image).convert("RGB")
W, H = img.size
d = ImageDraw.Draw(img, "RGBA")

STEP = 100
for x in range(0, W, STEP):
    d.line([(x, 0), (x, H)], fill=(255, 255, 255, 70), width=1)
    if x % 200 == 0:
        d.text((x + 3, 3), str(x), fill=(255, 255, 0, 255))
for y in range(0, H, STEP):
    d.line([(0, y), (W, y)], fill=(255, 255, 255, 70), width=1)
    if y % 200 == 0:
        d.text((3, y + 3), str(y), fill=(255, 255, 0, 255))

def mark(pt, color, label):
    x, y = [int(v) for v in pt.split(",")]
    r = max(14, W // 90)
    d.ellipse([x - r, y - r, x + r, y + r], outline=color + (255,), width=3)
    d.line([(x - 2 * r, y), (x + 2 * r, y)], fill=color + (255,), width=2)
    d.line([(x, y - 2 * r), (x, y + 2 * r)], fill=color + (255,), width=2)
    d.text((x + r + 4, y - r - 12), f"{label} {x},{y}", fill=color + (255,))

mark(a.main, (255, 0, 0), "MAIN")
mark(a.buddy, (0, 160, 255), "BUDDY")

out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.image)), "..", "out", "mouth_preview.png")
out = os.path.normpath(out)
os.makedirs(os.path.dirname(out), exist_ok=True)
img.save(out)
print(f"Saved {out} ({W}x{H}). Grid = {STEP}px squares.")
