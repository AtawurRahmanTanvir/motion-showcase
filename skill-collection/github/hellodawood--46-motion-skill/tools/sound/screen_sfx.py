"""screen_sfx.py: look at sound effects before anyone listens, and say how to anchor each one.

Adapted from echris6/motion-video-kit scripts/sfx-candidates.py, MIT License, Copyright (c) 2026 echris6
(full notice: THIRD_PARTY_NOTICES.md).

    python3 screen_sfx.py audio/sfx/*.mp3

Per file: length, rise time (from 10 % to within 3 dB of its peak), share of energy under 150 Hz (boom)
and over 6 kHz (hiss, click), a suggested anchor, and a verdict. Rejects: more than half the energy under
150 Hz (reads as a boom), more than 40 % over 6 kHz (harsh), longer than 0.8 s for a repeated transition.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys

import numpy as np

from sound_tools import SR, highpass, load, spectral

for f in sys.argv[1:]:
    a = load(f)
    m = np.abs(spectral(a, highpass(40.0))).mean(1)
    k = int(0.005 * SR)
    e = np.convolve(m, np.ones(k) / k, "same")
    pk = int(np.argmax(e))
    act = np.where(e > e.max() * 0.05)[0]
    dur = (act[-1] - act[0]) / SR
    i10 = int(np.argmax(e >= 0.1 * e.max()))
    i3 = int(np.argmax(e >= e.max() * 10 ** (-3 / 20)))
    rise_ms = (i3 - i10) / SR * 1000
    P = np.abs(np.fft.rfft(a.mean(1))) ** 2
    fr = np.fft.rfftfreq(len(a), 1 / SR)
    low, high = P[fr < 150].sum() / P.sum(), P[fr > 6000].sum() / P.sum()
    anchor = "onset (a hit: its attack goes on the frame)" if rise_ms < 50 else "peak (a swell: its loudest point goes on the frame)"
    bad = [w for w, b in (("boomy", low > 0.5), ("harsh", high > 0.4), ("long for a repeated transition", dur > 0.8)) if b]
    print(f"{os.path.basename(f):22s} {dur:4.2f} s  rise {rise_ms:5.0f} ms  <150 Hz {low * 100:3.0f} %  >6 kHz {high * 100:3.0f} %"
          f"  anchor: {anchor}  {'-> ' + ', '.join(bad) if bad else ''}")
