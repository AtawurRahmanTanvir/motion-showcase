"""audio_grid.py ref/audio.wav FPS [--side]
The reference's timing skeleton from its sound: tempo, beat phase, onsets (hits) as frames, loudness per second.
--side: analyse L-R only. A narrator mixed dead-centre cancels out, so tempo and hits are measured on music + effects.
Prints a beat formula you can paste into the spec: beat k = PHASE + k * 60/BPM s = frame (PHASE + k*60/BPM) * FPS.
It cannot hear. Which hit is a whoosh, a click or a drum is a guess from numbers: label it as a guess.
Whooshes: their LOUDEST point is the moment (the cut); their first rise is 100-600 ms earlier.
Phase from the onset envelope can sit 20-35 ms off (about 1 frame at 30 fps). For a tighter phase, slide one isolated
kick from the track along the audio (a matched filter) and take the best match."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import sys, wave
import numpy as np

path, fps = sys.argv[1], float(sys.argv[2])
w = wave.open(path); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if ch == 2:
    x = x.reshape(-1, 2); x = (x[:, 0] - x[:, 1]) if '--side' in sys.argv else x.mean(1)
hop, n = 512, 2048; win = np.hanning(n)
fr = np.lib.stride_tricks.sliding_window_view(np.r_[x, np.zeros(n)], n)[::hop] * win
S = np.log1p(np.abs(np.fft.rfft(fr, axis=1)) * 10)
flux = np.maximum(0, np.diff(S, axis=0)).sum(1); flux = np.r_[0, flux]
flux -= np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
t = np.arange(len(flux)) * hop / sr; rate = sr / hop
ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
cand = []
for bpm in np.arange(70, 180.01, .05):
    lag = 60 / bpm * rate; i = int(lag); f = lag - i
    cand.append((ac[i] * (1 - f) + ac[i + 1] * f, bpm))
cand.sort(reverse=True); bpm = cand[0][1]; P = 60 / bpm
ph = np.linspace(0, P, 400, endpoint=False)
score = [np.interp(np.arange(p, len(x) / sr, P) * rate, np.arange(len(flux)), flux).sum() for p in ph]
phase = float(ph[int(np.argmax(score))])
thr = np.median(flux) + 2.5 * flux.std()
on = [i for i in range(2, len(flux) - 2) if flux[i] > thr and flux[i] == flux[i - 2:i + 3].max()]
print(f'{len(x) / sr:.3f} s, {sr} Hz, {"side (L-R)" if "--side" in sys.argv and ch == 2 else "mono mix"}')
print(f'tempo candidates (BPM): {[round(float(b), 2) for _, b in cand[:5]]}   (half or double of the true tempo can win: check)')
print(f'beat k = {phase:.3f} + k * {P:.4f} s  ->  frame {phase * fps:.2f} + k * {P * fps:.3f}   ({bpm:.2f} BPM)')
print('onsets (s, frame, beat offset in frames):')
for i in on:
    k = round((t[i] - phase) / P); off = (t[i] - (phase + k * P)) * fps
    print(f'  {t[i]:7.3f}  f{t[i] * fps:7.1f}  b{k} {off:+.1f}f')
print('loudness per second (dBFS RMS):', ' '.join(f'{20 * np.log10(np.sqrt((x[int(s * sr):int((s + 1) * sr)] ** 2).mean()) + 1e-9):.0f}' for s in range(int(len(x) / sr))))
