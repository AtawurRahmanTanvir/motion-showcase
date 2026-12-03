#!/usr/bin/env python3
"""DAE rescue: load each remaining .dae with trimesh/pycollada, export GLB.
Writes results to research/dae-rescue-results.csv (path,status,glb_path,error)."""
import csv
import os
import sys

import trimesh

ROOT = os.path.expanduser("~/workspace/motion_lab")
MODELS = os.path.join(ROOT, "assets/models")
OUT = os.path.join(ROOT, "research/dae-rescue-results.csv")


def verify_glb(path):
    try:
        if os.path.getsize(path) <= 0:
            return False
        with open(path, "rb") as f:
            return f.read(4) == b"glTF"
    except OSError:
        return False


def main():
    daes = []
    for dirpath, _dirs, files in os.walk(MODELS):
        for fn in files:
            if fn.lower().endswith(".dae"):
                daes.append(os.path.join(dirpath, fn))
    daes.sort()
    print(f"found {len(daes)} DAE files")

    rows = []
    ok = fail = 0
    for src in daes:
        glb = os.path.splitext(src)[0] + ".glb"
        status, err = "fail", ""
        try:
            if os.path.exists(glb) and verify_glb(glb):
                status, err = "ok", "glb already existed"
            else:
                loaded = trimesh.load(src, force=None)
                geoms = []
                if isinstance(loaded, trimesh.Scene):
                    geoms = list(loaded.geometry.values())
                elif isinstance(loaded, trimesh.Trimesh):
                    geoms = [loaded]
                if not geoms or all(
                    g.vertices is None or len(g.vertices) == 0 for g in geoms
                ):
                    raise ValueError("no geometry in file")
                loaded.export(glb)
                if not verify_glb(glb):
                    raise ValueError("exported GLB failed verification")
                status = "ok"
        except Exception as e:  # noqa: BLE001
            err = f"{type(e).__name__}: {e}"[:300]
            if os.path.exists(glb) and not verify_glb(glb):
                try:
                    os.remove(glb)
                except OSError:
                    pass
        if status == "ok":
            ok += 1
        else:
            fail += 1
        rows.append(
            {
                "path": os.path.relpath(src, ROOT),
                "status": status,
                "glb_path": os.path.relpath(glb, ROOT) if status == "ok" else "",
                "error": err,
            }
        )
        print(f"[{status}] {os.path.relpath(src, ROOT)}" + (f" -- {err}" if err else ""))

    with open(OUT, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["path", "status", "glb_path", "error"])
        w.writeheader()
        w.writerows(rows)
    print(f"DONE ok={ok} fail={fail} results -> {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
