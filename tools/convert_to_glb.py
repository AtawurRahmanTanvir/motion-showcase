#!/usr/bin/env python3
"""Batch-convert 3D model files to GLB using Blender's Python API.

Usage (inside Blender):
    blender -b --factory-startup --python convert_to_glb.py -- <listfile> <log_csv>

- Reads source paths (one per line) from <listfile>.
- For each file: clears the scene, imports by extension, exports <stem>.glb
  next to the source.
- Resumable: if a valid GLB (size > 0, 'glTF' magic) already sits next to the
  source, the file is skipped and logged as 'skip'.
- Every result is appended to <log_csv> immediately (single O_APPEND write
  per row) so progress survives a crash.
- Never stops on error: failures are logged and the loop continues.
"""

import csv
import io
import os
import sys

import bpy


def glb_valid(path):
    try:
        if os.path.getsize(path) <= 0:
            return False
        with open(path, "rb") as fh:
            return fh.read(4) == b"glTF"
    except OSError:
        return False


def main():
    argv = sys.argv[sys.argv.index("--") + 1:]
    list_file, log_csv = argv[0], argv[1]

    with open(list_file, "r", encoding="utf-8") as fh:
        files = [ln.strip() for ln in fh if ln.strip()]

    log_fd = os.open(log_csv, os.O_APPEND | os.O_CREAT | os.O_WRONLY, 0o644)

    def log_row(source, glb, status, error=""):
        buf = io.StringIO()
        csv.writer(buf).writerow(
            [source, glb, status, str(error).replace("\n", " ")[:500]]
        )
        os.write(log_fd, buf.getvalue().encode("utf-8"))

    def clear_scene():
        bpy.ops.wm.read_factory_settings(use_empty=True)

    def import_file(path, ext):
        if ext == ".fbx":
            bpy.ops.import_scene.fbx(filepath=path)
        elif ext == ".obj":
            bpy.ops.wm.obj_import(filepath=path)
        elif ext == ".stl":
            bpy.ops.wm.stl_import(filepath=path)
        elif ext == ".dae":
            bpy.ops.wm.collada_import(filepath=path)
        else:
            raise ValueError("unsupported ext: %s" % ext)

    done = 0
    for path in files:
        done += 1
        stem, ext = os.path.splitext(path)
        ext = ext.lower()
        glb = stem + ".glb"

        if glb_valid(glb):
            log_row(path, glb, "skip", "valid glb already exists")
            continue

        try:
            if ext == ".blend":
                bpy.ops.wm.open_mainfile(filepath=path)
            else:
                clear_scene()
                import_file(path, ext)

            meshes = [o for o in bpy.data.objects if o.type == "MESH"]
            if not meshes:
                log_row(path, glb, "fail", "no mesh objects after import")
                continue

            bpy.ops.export_scene.gltf(
                filepath=glb, export_format="GLB", export_apply=True
            )
            if glb_valid(glb):
                log_row(path, glb, "ok", "")
            else:
                log_row(path, glb, "fail", "export produced invalid glb")
        except Exception as exc:  # noqa: BLE001 - never stop the batch
            log_row(path, glb, "fail", exc)

        if done % 250 == 0:
            print("PROGRESS %d/%d" % (done, len(files)), flush=True)

    os.close(log_fd)
    print("WORKER DONE %d files" % len(files), flush=True)


main()
