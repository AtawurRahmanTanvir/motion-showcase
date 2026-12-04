"""Music-led sound for the fly-over. Run FROM THE FILM FOLDER after cues.mjs:
    python3 $SKILL/engines/flyover/audio/mix.py [--music audio/music.mp3] [--drop 9.95] [--no-music]
-> audio/mix.wav (48 kHz stereo, 14.5 s) + out/cue_plot.png (loudness with every cue, via tools/cue_plot.py)

The recipe (approved film; the director rejected a constant noise bed and a click on every element):
- Music carries the film; a few designed sounds punctuate it: at most 8 effects in the whole film (audio/cues.json).
- The music's DROP lands exactly on the landing (9.97 s). Give --drop (the drop's time in the music file), or the
  script finds the biggest low-end energy jump between 7 and 12.5 s of the file and prints it: check it by ear.
  Trim or shift a track to fit; never time-stretch it more than 3 %.
- The music ducks: -8 dB for the overhead breath (9.32-9.88 s), -4 dB under the dive and landing, back to full over
  0.6 s. First 0.5 s fades in from silence, so the film never starts on a hit. 1.2 s fade at the end.
- Effects (audio/sfx/<kind>.wav|mp3, or paths in flyover.config.json audio.sfx): each placed so its LOUDEST point
  (whooshes, swells) or its FIRST transient (taps, clicks, chimes, impacts) sits on its cue, panned equal-power to where the
  element is on screen, low-passed at 8 kHz (nothing sharp up top), 6 ms fade-in so no click at the start.
- One shared soft dark room (1.6 s, low-passed 3.5 kHz) for effects and a touch of music, so everything sits in one space.
- Master: low cut 35 Hz, gentle shelf down above 12 kHz, loudness to -14 LUFS integrated with a soft tanh limiter,
  peak <= -1 dBFS. Licences: record every file's source and licence in audio/SOURCES.md.
You cannot hear this. The plot and the checks are not a listen: tell the human it is ready for THEM to listen."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(line_buffering=True)
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'lib'))
from ffbin import read_audio, write_wav, fft_filter, lufs, true_peak_db  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
FILM = os.getcwd(); SR = 48000; DUR = 14.5; N = int(SR * DUR); T_LAND = 9.97
db = lambda d: 10 ** (d / 20)
cfg = json.load(open(os.path.join(FILM, os.environ.get('CONFIG', 'flyover.config.json'))))
A = cfg.get('audio') or {}
cues = json.load(open(os.path.join(FILM, 'audio', 'cues.json')))['cues']
# per kind: level (dB), anchor ('peak' for whooshes and swells, 'onset' for hits: taps, clicks, chimes, impacts),
# fade-out tail (s). MEASURED: with the dive at -5 dB and the landing at -6 dB placed by its peak, the dive came out
# 2.4 dB LOUDER than the landing and the impact's attack sat 149 ms early. The levels below (dive -10, landing -3 on its
# onset) passed: landing 3.5 dB over the next effect, every cue within 20 ms (tools/sound/check_mix.py).
DEF = {'lift': (-10, 'peak', None), 'swoosh': (-9, 'peak', None), 'settle': (-14, 'onset', .6), 'rise': (-12, 'peak', .4),
       'overhead': (-10, 'onset', None), 'dive': (-10, 'peak', None), 'land': (-3, 'onset', 2.0), 'title': (-16, 'onset', None)}


def find(kind):
    p = (A.get('sfx') or {}).get(kind)
    cands = [p] if p else [os.path.join('audio', 'sfx', f'{kind}.{e}') for e in ('wav', 'mp3', 'aiff', 'flac')]
    for c in cands:
        if c and os.path.exists(os.path.join(FILM, c)):
            return os.path.join(FILM, c)
    return None


# ---------------- music, drop on the landing
mus = np.zeros((N, 2), np.float32)
mpath = None if '--no-music' in a else (opt('--music') or A.get('music'))
if mpath and os.path.exists(os.path.join(FILM, mpath)):
    m0 = read_audio(os.path.join(FILM, mpath), SR)
    drop = opt('--drop') or A.get('drop')
    if drop is None:   # biggest jump in low-end energy (kick + bass arriving) between 7 and 12.5 s of the file
        low = fft_filter(m0.mean(1), SR, lambda F: 1 / np.sqrt(1 + (F / 150) ** 8))
        h = int(.05 * SR); e = np.array([np.sqrt((low[i:i + h] ** 2).mean()) for i in range(0, len(low) - h, h)])
        jump = np.r_[np.zeros(4), e[4:] - np.array([e[i - 4:i].mean() for i in range(4, len(e))])]
        lo, hi = int(7 / .05), min(len(e) - 1, int(12.5 / .05))
        # the FIRST jump within 80 % of the biggest one: later bars of the groove jump almost as much as the drop itself
        drop = (lo + int(np.argmax(jump[lo:hi] >= .8 * jump[lo:hi].max()))) * .05 if hi > lo else T_LAND
        print(f'music drop guessed at {drop:.2f} s of the file (50 ms steps). Measure it to 10 ms with '
              'tools/sound/find_drop.py and pass --drop: in 50 ms steps one kick read 9.95 s that starts at 10.02 s')
    drop = float(drop); shift = int(round((T_LAND - drop) * SR))
    s0, d0 = max(0, -shift), max(0, shift); n = min(len(m0) - s0, N - d0)
    if n > 0:
        mus[d0:d0 + n] = m0[s0:s0 + n]
    if d0 > int(.3 * SR):
        # the track's drop is early, so the aligned copy starts late: lay an earlier copy of the track under the opening
        # and crossfade (equal power, 1 s) into the aligned copy, so the film never opens on silence
        head = m0[:min(len(m0), d0 + SR)]; xf = SR; a0 = max(0, d0 - xf // 2)
        w = np.ones(len(head), np.float32); seg = np.linspace(0, 1, min(xf, len(head) - a0))
        w[a0:a0 + len(seg)] = np.cos(seg * np.pi / 2); w[a0 + len(seg):] = 0
        tail = np.zeros(N, np.float32); tail[a0:a0 + len(seg)] = np.sin(seg * np.pi / 2); tail[a0 + len(seg):] = 1
        mus *= tail[:, None]; mus[:len(head)] += head * w[:, None]
        print(f'music head filled with an earlier copy, crossfade at {a0 / SR:.2f}-{(a0 + len(seg)) / SR:.2f} s')
    g = np.interp(np.arange(N) / SR, [0, .5, 9.2, 9.32, 9.88, 9.97, 10.0, 10.6, 13.3, 14.5],
                  [0, 1, 1, db(-8), db(-8), db(-4), db(-4), 1, 1, 0]).astype(np.float32)[:, None]
    mus *= g
    print(f'music: {mpath}, drop {drop:.2f} s -> {T_LAND} s (shift {shift / SR:+.2f} s)')
else:
    print('no music file: effects only (the recipe wants music; see audio/eleven.py or a licensed track)')
# ---------------- effects on their cues
fx = np.zeros((N, 2), np.float32); placed = []
for c in cues:
    k = c['kind']; path = find(k)
    if not path:
        print(f'  no sound for "{k}" at {c["t"]:.2f}s (audio/sfx/{k}.wav)'); continue
    d, at, fade = DEF.get(k, (-12, 'peak', None)); d = (A.get('levels') or {}).get(k, d)
    x = fft_filter(read_audio(path, SR), SR, lambda F: 1 / np.sqrt(1 + (F / 8000) ** 4))
    if fade:
        kf = min(len(x), int(fade * SR)); x[-kf:] *= np.linspace(1, 0, kf)[:, None] ** 2
    env = np.convolve(np.abs(x).mean(1), np.ones(int(SR * .01)) / int(SR * .01), 'same')
    anchor = int(np.argmax(env)) if at == 'peak' else int(np.argmax(env > env.max() * .1))
    s = int(c['t'] * SR) - anchor
    if s < 0:
        x = x[-s:]; s = 0
    x = x[:N - s]; mono = x.mean(1); w = np.ones(len(x), np.float32); kk = min(len(x), int(.006 * SR)); w[:kk] = np.linspace(0, 1, kk)
    pan = np.full(len(x), c.get('pan', 0), np.float32)
    if c.get('passes') and len(c['passes']) >= 2:   # one wide swoosh: pan sweeps from the first pass to the last
        pan = np.linspace(c['passes'][0]['pan'], c['passes'][-1]['pan'], len(x)).astype(np.float32)
    L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    fx[s:s + len(x)] += np.stack([mono * w * L, mono * w * R], 1) * db(d) * 1.414
    placed.append(k)
print('effects placed:', placed, f'({len(placed)}; the recipe allows at most 8)')
# ---------------- one shared room
rng = np.random.default_rng(5); n = int(1.6 * SR); tt = np.arange(n) / SR
ir = fft_filter(rng.standard_normal((n, 2)).astype(np.float32) * np.exp(-tt / .4)[:, None], SR, lambda F: 1 / np.sqrt(1 + (F / 3500) ** 4))
ir /= np.abs(ir).sum(0).max() / 6
send = fx * .25 + mus * .04; M = N + n
wet = np.stack([np.fft.irfft(np.fft.rfft(send[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] for c in range(2)], 1).astype(np.float32)
mix = mus * db(-3) + fx + wet * .5
# ---------------- master
mix = fft_filter(mix, SR, lambda F: ((F / 35) ** 2 / (1 + (F / 35) ** 2)) * (1 - .3 / (1 + (12000 / np.maximum(F, 1)) ** 4)))
if np.abs(mix).max() > 0:
    for _ in range(3):
        mix *= db(-14 - lufs(mix, SR)); mix = np.tanh(mix * 1.1) / 1.1
    tp = true_peak_db(mix)
    if tp > -1:
        mix *= db(-1 - tp)
k = int(1.2 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]
write_wav(os.path.join(FILM, 'audio', 'mix.wav'), mix, SR)
print(f'audio/mix.wav: ~{lufs(mix, SR):.1f} LUFS (approx), true peak ~{true_peak_db(mix):.1f} dBTP')
cj = os.path.join(FILM, 'audio', 'cues.json')
subprocess.run([sys.executable, os.path.join(HERE, '..', '..', '..', 'tools', 'cue_plot.py'), os.path.join(FILM, 'audio', 'mix.wav'), cj,
                '--loudest', str(T_LAND), '--out', os.path.join(FILM, 'out', 'cue_plot.png')])
