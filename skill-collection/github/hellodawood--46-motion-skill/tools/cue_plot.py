"""cue_plot.py AUDIO CUES.json [--loudest 9.97] [--quiet-start 0.4] [--out out/cue_plot.png] -- check a mix you
cannot hear.

Claude cannot listen. This plots the mix's loudness (peak dBFS per pixel column, plus a 50 ms RMS line) with a red
line at every cue, and checks the things that went wrong in real mixes:
  1. every cue is an audible event: its level in [t - 80 ms, t + 150 ms] rises >= 3 dB over the 0.5 s before it
     (WARN: masked or missing)
  2. the loudest moment of the film is where it should be (--loudest, +-150 ms): the landing / drop / logo hit
  3. the first --quiet-start seconds start quiet, never on a hit (peak below -12 dBFS)
  4. no constant hiss bed between cues: a gap > 0.5 s whose noise is spectrally flat (flatness > 0.45) and louder
     than -55 dBFS is flagged (one mix had an "air bed" the director called a constant 'shhh' and it was removed)
  5. integrated loudness (numpy approximation) and peak
CUES.json: [{"t": 9.97, "label": "land"}, ...] or {"cues": [{"t":..., "kind":...}]} (flyover cues.mjs output).
Then tell the human it is ready for THEM to listen. A plot is not a listen."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from ffbin import read_audio, lufs  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
SR = 48000
x = read_audio(a[0], SR); m = np.abs(x).max(1); n = len(m); dur = n / SR
cj = json.load(open(a[1])); cues = cj['cues'] if isinstance(cj, dict) else cj
cues = [(float(c['t']), str(c.get('label') or c.get('kind') or '')) for c in cues]
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
k50 = int(.05 * SR); r50 = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(k50) / k50, 'same'))
lvl = lambda t0, t1: float(db(m[max(0, int(t0 * SR)):max(1, int(t1 * SR))].max())) if t1 > t0 else -120.0
bad = []
print(f'duration {dur:.2f} s, peak {db(m.max()):.1f} dBFS, integrated ~{lufs(x, SR):.1f} LUFS (approx)')
for t, lab in cues:
    pre = float(db(np.sqrt((x[max(0, int((t - .5) * SR)):max(1, int((t - .08) * SR))].mean(1) ** 2).mean() + 1e-12)))
    ev = float(db(r50[max(0, int((t - .08) * SR)):int((t + .15) * SR)].max()))
    rise = ev - pre; flag = 'ok' if rise >= 3 else 'WARN masked/missing'
    if rise < 3:
        bad.append(lab)
    print(f'  cue {t:6.2f}s {lab:14s} event {ev:6.1f} dB vs before {pre:6.1f} dB  (+{rise:4.1f})  {flag}')
loud_t = float(np.argmax(r50) / SR)
print(f'loudest 50 ms at {loud_t:.2f} s', end='')
if opt('--loudest'):
    want = float(opt('--loudest')); ok = abs(loud_t - want) <= .15; print(f' (want {want:.2f}: {"ok" if ok else "FAIL"})', end='')
    if not ok:
        bad.append('loudest')
print()
qs = float(opt('--quiet-start', '0.4')); st = lvl(0, qs)
print(f'first {qs} s peak {st:.1f} dBFS', 'ok' if st < -12 else 'FAIL (starts on a hit)')
if st >= -12:
    bad.append('start')
ts = sorted(t for t, _ in cues) + [dur]
prev = 0.0
for t in ts:
    if t - prev > .5:
        s = x[int((prev + .15) * SR):int((t - .1) * SR)].mean(1)
        if len(s) > 4096:
            X = np.abs(np.fft.rfft(s[:len(s) // 4096 * 4096].reshape(-1, 4096) * np.hanning(4096), axis=1)).mean(0)[20:1500] + 1e-9
            flat = float(np.exp(np.log(X).mean()) / X.mean()); L = float(db(np.sqrt((s ** 2).mean())))
            if flat > .45 and L > -55:
                print(f'  WARN hiss-like bed {prev:.2f}-{t:.2f}s: flatness {flat:.2f}, level {L:.1f} dB'); bad.append('hiss')
    prev = t
W, H = 1450, 300
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im); spp = max(1, n // W)
yof = lambda v: int((1 - (max(-60, v) + 60) / 60) * (H - 30)) + 4
for c in range(W):
    seg = m[c * spp:(c + 1) * spp]
    if len(seg):
        d.line([(c, H - 26), (c, yof(db(seg.max())))], fill=(70, 70, 70))
pts = [(c, yof(db(r50[min(n - 1, c * spp)]))) for c in range(W)]; d.line(pts, fill=(40, 120, 220), width=1)
for i, (t, lab) in enumerate(cues):
    X_ = int(t / dur * W); d.line([(X_, 0), (X_, H - 26)], fill=(220, 60, 40)); d.text((X_ + 2, 4 + (i % 5) * 12), lab, fill=(220, 60, 40))
for s in range(int(dur) + 1):
    d.text((int(s / dur * W) + 1, H - 18), f'{s}s', fill=(0, 0, 0))
for v in (-12, -24, -36, -48):
    d.text((2, yof(v) - 6), f'{v}', fill=(150, 150, 150))
out = opt('--out', os.path.join('out', 'cue_plot.png')); os.makedirs(os.path.dirname(out) or '.', exist_ok=True); im.save(out)
print('plot ->', out); print('RESULT:', 'PASS' if not bad else 'CHECK ' + ', '.join(bad), '| a plot is not a listen: the human judges the sound')
