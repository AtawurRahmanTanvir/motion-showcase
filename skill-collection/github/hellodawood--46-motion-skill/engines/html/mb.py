"""Motion-blur co-process for render.mjs (MB=1). One command per line on stdin, one answer per line on stdout:
   DIFF <key> <path>          -> mean abs diff (0-255, 192x108 grey) of this image vs the previous image sent with that key
   AVG <out.png> <p1> <p2>..  -> writes the float average of the subframes (rounded) as PNG, deletes the inputs, prints ok
Averaging is done in numpy, not with ffmpeg's tmix (missing from stripped builds). Subframes are deleted as soon as
their frame is written: a whole film's subframes kept on disk once filled 18 GB and killed the render."""
import os
import sys

import numpy as np
from PIL import Image

prev = {}


def small(p):
    return np.asarray(Image.open(p).convert('L').resize((192, 108), Image.BILINEAR), dtype=np.float32)


for line in sys.stdin:
    a = line.rstrip('\n').split('\t')
    try:
        if a[0] == 'DIFF':
            s = small(a[2])
            d = float(np.abs(s - prev[a[1]]).mean()) if a[1] in prev else 0.0
            prev[a[1]] = s
            print(f'{d:.3f}', flush=True)
        elif a[0] == 'AVG':
            acc = None
            for p in a[2:]:
                im = np.asarray(Image.open(p).convert('RGB'), dtype=np.float32)
                acc = im if acc is None else acc + im
            out = np.clip(acc / (len(a) - 2) + 0.5, 0, 255).astype(np.uint8)
            Image.fromarray(out).save(a[1], compress_level=1)
            for p in a[2:]:
                try:
                    os.remove(p)
                except OSError:
                    pass
            print('ok', flush=True)
        else:
            print('err unknown command', flush=True)
    except Exception as e:  # report and keep serving
        print('err ' + str(e).replace('\n', ' '), flush=True)
