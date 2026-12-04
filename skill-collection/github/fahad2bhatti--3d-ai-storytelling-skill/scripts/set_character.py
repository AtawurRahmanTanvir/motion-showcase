#!/usr/bin/env python3
"""Sets the character image size and mouth positions in Reel.tsx and series.json.
Usage (from anywhere):
  python3 <skill_dir>/scripts/set_character.py <project_dir> --w 1438 --h 2576 \
      --main 638,1170 --buddy 505,1962 [--main-name Fahad] [--buddy-name Cloudy]
--w/--h = image size in pixels (the coordinate space the mouths are measured in, see find_coords.py).
"""
import argparse, json, os, re, sys

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--w", type=int, required=True)
ap.add_argument("--h", type=int, required=True)
ap.add_argument("--main", required=True, help="x,y of the main character's mouth")
ap.add_argument("--buddy", required=True, help="x,y of the buddy's mouth")
ap.add_argument("--main-name")
ap.add_argument("--buddy-name")
a = ap.parse_args()

def xy(v):
    x, y = v.split(",")
    return int(x), int(y)

mx, my = xy(a.main)
bx, by = xy(a.buddy)

reel = os.path.join(a.project, "src/reel/Reel.tsx")
s = open(reel).read()
for name, val in [
    ("IMG_W", str(a.w)),
    ("IMG_H", str(a.h)),
    ("MAIN_MOUTH", f"{{ x: {mx}, y: {my} }}"),
    ("BUDDY_MOUTH", f"{{ x: {bx}, y: {by} }}"),
]:
    s, n = re.subn(rf"^const {name} = .*;$", f"const {name} = {val};", s, count=1, flags=re.M)
    if n == 0:
        sys.exit(f"Could not find `const {name} = ...;` in {reel}")
open(reel, "w").write(s)

sj = os.path.join(a.project, "series.json")
if os.path.exists(sj):
    d = json.load(open(sj))
    d.setdefault("image", {}).update({"w": a.w, "h": a.h})
    d["characters"]["main"]["mouth"] = [mx, my]
    d["characters"]["buddy"]["mouth"] = [bx, by]
    if a.main_name:
        d["characters"]["main"]["name"] = a.main_name
    if a.buddy_name:
        d["characters"]["buddy"]["name"] = a.buddy_name
    json.dump(d, open(sj, "w"), indent=2)
print(f"Updated Reel.tsx and series.json: image {a.w}x{a.h}, main ({mx},{my}), buddy ({bx},{by})")
