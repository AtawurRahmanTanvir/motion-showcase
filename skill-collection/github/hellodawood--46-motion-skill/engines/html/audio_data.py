"""audio_data.py AUDIO [FPS] -> data/audio.js: per-frame loudness the page can read (window.RMS, window.BANDS).

Use it to drive waveforms, light pulses and any element that should breathe with the sound (core.js rms(F), bands(F)).
RMS is the root-mean-square level of each frame's slice of audio, normalised so the loudest frame = 1 and smoothed
over 3 frames (raw per-frame RMS flickers). BANDS = [low < 150 Hz, mid 150-2000 Hz, high > 2000 Hz] per frame,
each normalised to its own maximum.
Run from the film folder:  python3 $SKILL/engines/html/audio_data.py audio/mix.wav 30"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import os
import sys
from fractions import Fraction

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib'))
from ffbin import read_audio  # noqa: E402

SR = 48000
a = read_audio(sys.argv[1], SR).mean(1)
fps = float(Fraction(sys.argv[2] if len(sys.argv) > 2 else '30'))
hop = SR / fps
n = int(len(a) / hop)
rms, bands = [], []
F = np.fft.rfftfreq(int(hop * 2), 1 / SR)
for i in range(n):
    s = a[int(i * hop):int(i * hop + hop * 2)]
    if len(s) < int(hop * 2):
        s = np.pad(s, (0, int(hop * 2) - len(s)))
    rms.append(float(np.sqrt((s[:int(hop)] ** 2).mean())))
    X = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2
    bands.append([float(X[F < 150].sum()), float(X[(F >= 150) & (F < 2000)].sum()), float(X[F >= 2000].sum())])
rms = np.convolve(np.array(rms), np.ones(3) / 3, 'same'); rms /= rms.max() + 1e-9
B = np.sqrt(np.array(bands)); B = np.stack([np.convolve(B[:, k], np.ones(3) / 3, 'same') for k in range(3)], 1); B /= B.max(0) + 1e-9
os.makedirs('data', exist_ok=True)
with open(os.path.join('data', 'audio.js'), 'w') as f:
    f.write('window.RMS=' + str([round(float(v), 3) for v in rms]).replace(' ', '') + ';\n')
    f.write('window.BANDS=' + str([[round(float(v), 3) for v in r] for r in B]).replace(' ', '') + ';\n')
print(f'data/audio.js: {n} frames at {fps:g} fps ({len(a) / SR:.2f} s)')
