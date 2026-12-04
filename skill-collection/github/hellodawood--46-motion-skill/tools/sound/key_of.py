"""key_of.py: the strongest notes in a music file, and how far to pitch a tonal effect to match.

    python3 key_of.py music.mp3 [effect.mp3]

Builds a 12-note profile (chroma) of the music and names the top notes. With an effect (a chime, a ping), it
finds the effect's main note and prints the resample factor that moves it to the nearest note the music really
uses (up to 7 notes, each at least 20 % as strong as the strongest). Use that factor with resample_pitch(); it
also changes the effect's length by the same ratio.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import sys

import numpy as np

from sound_tools import SR, load

NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def chroma(x, fmin=250, fmax=4000):   # below ~250 Hz the FFT bins are wider than a semitone
    m = x.mean(1)
    n = 8192
    prof = np.zeros(12)
    f = np.fft.rfftfreq(n, 1 / SR)
    band = (f > fmin) & (f < fmax)
    pc = np.round(12 * np.log2(f[band] / 440.0)).astype(int) % 12   # 0 = A
    for i in range(0, len(m) - n, n // 2):
        s = np.abs(np.fft.rfft(m[i:i + n] * np.hanning(n)))[band] ** 2
        np.add.at(prof, pc, s)
    return np.roll(prof / prof.max(), 9)                                 # rotate so index 0 = C


def main():
    prof = chroma(load(sys.argv[1]))
    order = np.argsort(prof)[::-1]
    print("strongest notes in the music:", ", ".join(f"{NAMES[i]} {prof[i]:.2f}" for i in order[:5]))
    if len(sys.argv) > 2:
        e = load(sys.argv[2]).mean(1)
        S = np.abs(np.fft.rfft(e * np.hanning(len(e))))
        f = np.fft.rfftfreq(len(e), 1 / SR)
        ok = (f > 150) & (f < 5000)
        f0 = f[ok][np.argmax(S[ok])]
        semis = 12 * np.log2(f0 / 440.0)
        targets = [i for i in order[:7] if prof[i] >= 0.2] or list(order[:3])   # the notes the music really uses
        best = min([(((t - 9 - semis + 6) % 12) - 6, t) for t in targets], key=lambda v: abs(v[0]))
        shift, t = best
        print(f"effect's main note {f0:.0f} Hz; move it {shift:+.2f} semitones to {NAMES[t]}: "
              f"resample factor {2 ** (shift / 12):.4f}")
        if abs(shift) > 2:
            print("  more than 2 semitones (the effect gets 12 %+ shorter or longer): make a new effect in the key "
                  f"instead, e.g. ask for 'a single soft chime on {NAMES[t]}'")


if __name__ == "__main__":
    main()
