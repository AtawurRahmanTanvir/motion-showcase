"""Shared frame loader for the scan tools: a folder of fNNNN.png/.jpg frames, or an MP4 decoded to PNGs first (an MP4
is what viewers see, so the final gate runs on it). Stripped ffmpeg builds have no rawvideo output, so decoding goes
through PNG files in a temp folder."""
import glob
import os
import re
import sys
import tempfile

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))


def frame_files(src, size=None):
    """-> sorted list of (frame_number, path). MP4: decoded (optionally scaled to size=(w,h)) to a temp folder."""
    if src.lower().endswith(('.mp4', '.mov', '.webm', '.mkv')):
        from ffbin import run_ff
        tmp = tempfile.mkdtemp(prefix='frames_')
        vf = ['-vf', f'scale={size[0]}:{size[1]}'] if size else []
        run_ff(['-v', 'error', '-i', os.path.abspath(src), *vf, '-start_number', '0', os.path.join(tmp, 'f%05d.png')], check=True)
        src = tmp
    out = []
    for p in glob.glob(os.path.join(src, 'f*.*')):
        m = re.match(r'f_?(\d+)\.(png|jpg|jpeg)$', os.path.basename(p), re.I)
        if m:
            out.append((int(m.group(1)), p))
    return sorted(out)


def grey(path, size):
    return np.asarray(Image.open(path).convert('L').resize(size, Image.BILINEAR), np.float32)


def parse_ranges(s):
    """'269-287,785-801' -> [(269, 287), (785, 801)];  '72,101' -> [(72, 72), (101, 101)]"""
    out = []
    for r in (s or '').split(','):
        if not r:
            continue
        a, _, b = r.partition('-')
        out.append((int(a), int(b or a)))
    return out


def in_ranges(R, F):
    return any(a <= F <= b for a, b in R)
