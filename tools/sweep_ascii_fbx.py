#!/usr/bin/env python3
"""Sweep ASCII FBX files with FBX2glTF (Blender cannot import ASCII FBX).

Usage: sweep_ascii_fbx.py <listfile> <log_csv>
Appends rows to the shared conversion log. Skips files whose sibling GLB is
already strictly valid. Verifies output strictly (magic + declared length).
"""

import csv
import io
import os
import struct
import subprocess
import sys

FBX2GLTF = os.path.expanduser("~/workspace/motion_lab/tools/FBX2glTF")


def glb_strict_valid(path):
    try:
        size = os.path.getsize(path)
        if size < 12:
            return False
        with open(path, "rb") as fh:
            head = fh.read(12)
        if head[:4] != b"glTF":
            return False
        declared = struct.unpack("<I", head[8:12])[0]
        return declared == size
    except OSError:
        return False


def main():
    list_file, log_csv = sys.argv[1], sys.argv[2]
    files = [ln.strip() for ln in open(list_file) if ln.strip()]
    log_fd = os.open(log_csv, os.O_APPEND | os.O_CREAT | os.O_WRONLY, 0o644)

    def log_row(source, glb, status, error=""):
        buf = io.StringIO()
        csv.writer(buf).writerow(
            [source, glb, status, str(error).replace("\n", " ")[:500]]
        )
        os.write(log_fd, buf.getvalue().encode("utf-8"))

    for path in files:
        stem = os.path.splitext(path)[0]
        glb = stem + ".glb"
        if glb_strict_valid(glb):
            log_row(path, glb, "skip", "valid glb already exists (FBX2glTF sweep)")
            continue
        try:
            proc = subprocess.run(
                [FBX2GLTF, "-b", "-i", path, "-o", stem],
                capture_output=True, text=True, timeout=300,
            )
            if glb_strict_valid(glb):
                log_row(path, glb, "ok", "converted with FBX2glTF (ASCII FBX)")
            else:
                err = (proc.stderr or proc.stdout or "unknown error").strip()
                log_row(path, glb, "fail", "FBX2glTF: " + err[-300:])
        except Exception as exc:  # noqa: BLE001
            log_row(path, glb, "fail", "FBX2glTF: %s" % exc)

    os.close(log_fd)
    print("SWEEP DONE %d files" % len(files), flush=True)


main()
