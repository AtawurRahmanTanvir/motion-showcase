"""audio_analyze.py AUDIO [--fps 30] [--out an/audio.json] -- read a reference soundtrack as numbers (numpy only).

Prints and saves: peak, RMS, approximate integrated loudness, first/last sound above -50 dBFS, a short-term loudness arc
(0.5 s steps: the film's energy curve), every onset (spectral flux peak) with its FRAME number and its low/mid/high
weight, low-band hits (kicks, impacts), tempo candidates by autocorrelation, the best beat phase and the beat grid in
frames, the voice-band share, and 0.25 s segments (level, spectral centroid, band shares).
Use it to storyboard ON the audio: cuts and hits land on onsets and beats, not on round numbers.
Rules this encodes: the beat grid comes from the music's own onsets (comb search over phases), and a sidechain-ducked
mix fools onset phase by 20-35 ms, so measure the phase on the drum stem or with a matched filter when you have it."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from ffbin import read_audio, lufs  # noqa: E402

a_ = sys.argv[1:]
opt = lambda k, d=None: a_[a_.index(k) + 1] if k in a_ else d
FPS = float(opt('--fps', '30')); SR = 48000
x = read_audio(a_[0], SR); mid = x.mean(1); side = (x[:, 0] - x[:, 1]) / 2; n = len(mid)
db = lambda v: float(20 * np.log10(max(v, 1e-9)))
res = {'duration_s': round(n / SR, 3), 'peak_dbfs': round(db(np.abs(x).max()), 2), 'rms_dbfs': round(db(np.sqrt((x ** 2).mean())), 2),
       'lufs_approx': round(lufs(x, SR), 1), 'side_to_mid_db': round(db(np.sqrt((side ** 2).mean())) - db(np.sqrt((mid ** 2).mean())), 1)}
idx = np.nonzero(np.abs(mid) > 10 ** (-50 / 20))[0]
res['first_sound_s'] = round(idx[0] / SR, 3) if len(idx) else None
res['last_sound_s'] = round(idx[-1] / SR, 3) if len(idx) else None
res['loudness_arc_0.5s'] = [[round(t, 1), round(db(np.sqrt((mid[int(t * SR):int((t + .5) * SR)] ** 2).mean() + 1e-12)), 1)]
                            for t in np.arange(0, n / SR - .25, .5)]
# spectral flux onset envelope (hop 256 = 5.3 ms)
N, H = 2048, 256
S = np.abs(np.fft.rfft(np.array([mid[i:i + N] * np.hanning(N) for i in range(0, n - N, H)]), axis=1))
freqs = np.fft.rfftfreq(N, 1 / SR); L = np.log1p(100 * S)
flux = np.r_[0, np.maximum(np.diff(L, axis=0), 0).sum(1)]
t_env = (np.arange(len(flux)) * H + N / 2) / SR
band = lambda lo, hi: np.r_[0, np.maximum(np.diff(L[:, (freqs >= lo) & (freqs < hi)], axis=0), 0).sum(1)]
low, mi, hi = band(20, 150), band(150, 2000), band(2000, 16000)


def peaks(env, k=2.5, win_s=.05):
    w = int(win_s * SR / H); W = int(1.0 * SR / H); out = []
    for i in range(1, len(env) - 1):
        if env[i] < env[max(0, i - w):i + w + 1].max():
            continue
        seg = env[max(0, i - W):i + W]; med = np.median(seg); mad = np.median(np.abs(seg - med)) + 1e-9
        if env[i] > med + k * mad * 1.4826 and env[i] > .15 * env.max():
            out.append(i)
    return out


nz = lambda v: v / (v.max() + 1e-9)
res['onsets'] = [{'t': round(float(t_env[i]), 3), 'frame': int(round(t_env[i] * FPS)), 'strength': round(float(nz(flux)[i]), 3),
                  'low': round(float(nz(low)[i]), 2), 'mid': round(float(nz(mi)[i]), 2), 'high': round(float(nz(hi)[i]), 2)} for i in peaks(flux)]
res['low_hits'] = [{'t': round(float(t_env[i]), 3), 'frame': int(round(t_env[i] * FPS)), 'strength': round(float(nz(low)[i]), 3)} for i in peaks(low, 3.0)]
e = flux - flux.mean(); ac = np.correlate(e, e, 'full')[len(e) - 1:]; ac /= ac[0] + 1e-12
lags = np.arange(len(ac)) * H / SR; sel = np.nonzero((lags >= 60 / 200) & (lags <= 60 / 60))[0]
cands = sorted([(round(float(60 / lags[i]), 2), round(float(ac[i]), 3)) for i in sel[1:-1] if ac[i] > ac[i - 1] and ac[i] >= ac[i + 1]], key=lambda c: -c[1])
res['tempo_candidates_bpm'] = cands[:6]
if cands:
    period = 60 / cands[0][0]; phases = np.linspace(0, period, 200, endpoint=False)
    sc = [flux[np.clip(np.round((np.arange(ph, n / SR, period) * SR - N / 2) / H).astype(int), 0, len(flux) - 1)].mean() for ph in phases]
    ph = phases[int(np.argmax(sc))]
    res['beat_phase_s'] = round(float(ph), 3)
    res['beats'] = [{'t': round(float(t), 3), 'frame': int(round(t * FPS))} for t in np.arange(ph, n / SR, period)]
X = np.abs(np.fft.rfft(mid)) ** 2; f = np.fft.rfftfreq(n, 1 / SR); tot = X.sum() + 1e-12
res['share_voice_300_3400'] = round(float(X[(f >= 300) & (f < 3400)].sum() / tot), 3)
res['share_low_below_150'] = round(float(X[f < 150].sum() / tot), 3)
res['share_high_above_4k'] = round(float(X[f >= 4000].sum() / tot), 3)
seg = []
for t0 in np.arange(0, n / SR - .25, .25):
    s = mid[int(t0 * SR):int((t0 + .25) * SR)]; Xs = np.abs(np.fft.rfft(s * np.hanning(len(s)))) ** 2; fs = np.fft.rfftfreq(len(s), 1 / SR); ts = Xs.sum() + 1e-12
    seg.append({'t': round(float(t0), 2), 'rms_db': round(db(np.sqrt((s ** 2).mean())), 1), 'centroid_hz': int((fs * Xs).sum() / ts),
                'low': round(float(Xs[fs < 150].sum() / ts), 2), 'voice': round(float(Xs[(fs >= 300) & (fs < 3400)].sum() / ts), 2), 'high': round(float(Xs[fs >= 4000].sum() / ts), 2)})
res['segments_0.25s'] = seg
p = opt('--out', os.path.join('an', 'audio.json')); os.makedirs(os.path.dirname(p) or '.', exist_ok=True); json.dump(res, open(p, 'w'), indent=1)
for k, v in res.items():
    if k in ('segments_0.25s', 'onsets', 'low_hits', 'beats', 'loudness_arc_0.5s'):
        continue
    print(k, v)
print('arc (s, dB):', ' '.join(f'{t}:{v}' for t, v in res['loudness_arc_0.5s']))
print('onsets (frame:strength):', ' '.join(f"{o['frame']}:{o['strength']}" for o in res['onsets'][:60]))
print('low hits (frame):', ' '.join(str(o['frame']) for o in res['low_hits'][:40]))
if res.get('beats'):
    print('beats (frame):', ' '.join(str(b['frame']) for b in res['beats'][:40]))
print('->', p)
