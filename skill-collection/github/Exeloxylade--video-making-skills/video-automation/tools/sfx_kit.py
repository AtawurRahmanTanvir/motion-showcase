#!/usr/bin/env python3
"""sfx_kit.py - the SOFT sound kit for documentary / news films.

Measured from the finance-documentary reference with `reva\\scripts\\sfx_lab.py` (voice removed, L-R):
  transition swell: slow rise ~150-250 ms, PEAK ~0.1 s BEFORE the cut, warm (brightness ~400 Hz, almost no
                    2-5 kHz), long soft tail ~0.6 s, a little stereo width, at ~8 of 13 cuts (not every cut)
  chip pop:         round, low (~400 Hz), ~20 ms rise, ~20-40 ms tail, about 22 dB under the voice
  soft hit:         40 ms rise, 0.6-0.8 s tail, ~400 Hz, about 18-22 dB under the voice
Our old kit was the opposite (0 ms attack clicks, 1.5-2 kHz brightness): that is why it sounded annoying.

Writes stereo 48 kHz WAVs into --out:
  swell_a / swell_b / swell_c   scene change           start = cut - 0.35 s
  swell_long                    chapter slate / reveal start = cut - 0.65 s
  pop_a / pop_b                 a chip, note or card arrives (on its word)
  hit                           a stamp or a big number lands (on its word)
Levels are NOT baked in: build_film.py sets each clip's gain from the voice (gain_for), see the SKILL.

  python sfx_kit.py --out <project>\\assets [--seed 41] [--voice <project>\\assets\\voice.wav]
  --voice also writes <out>\\sfx_gains.json: {"voice_db": .., "gain": {name: volume}, "len": {name: seconds}}
  so the build script can set data-volume / data-duration without importing this file.
"""
import argparse
import json
import os
import wave

import numpy as np

SR = 48000


def lp_var(x, cut):
    """one-pole low-pass with a cutoff (Hz) per sample"""
    a = 1.0 - np.exp(-2 * np.pi * np.asarray(cut, dtype=float) / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def lp(x, c):
    return lp_var(x, np.full(len(x), float(c)))


def hp(x, c):
    return x - lp(x, c)


def brown(rnd, n):
    """brown-ish (red) noise: much softer than white noise, energy sits low"""
    w = rnd.standard_normal(n)
    y = np.empty(n)
    s = 0.0
    for i in range(n):
        s = 0.985 * s + 0.12 * w[i]
        y[i] = s
    return y / (np.abs(y).max() + 1e-9)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def to_stereo(mid, side, pan):
    """mid/side to L/R with an equal-power pan curve (pan -1 left .. +1 right)"""
    th = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([(mid + side) * np.cos(th) * np.sqrt(2), (mid - side) * np.sin(th) * np.sqrt(2)], axis=1)


def norm(st, dbfs):
    return st * (10 ** (dbfs / 20) / (np.abs(st).max() + 1e-9))


def swell(seed, length=0.9, peak=0.25, lo=260, hi=1100, pan=(-0.3, 0.3), tail=0.22, width=0.6):
    rnd = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    up = smooth(t / peak)
    cut = lo + (hi - lo) * up * np.exp(-np.clip(t - peak, 0, None) / (tail * 1.6))   # opens, then closes
    m = hp(lp_var(brown(rnd, n), cut), 170)
    d = hp(lp_var(brown(rnd, n), cut), 170)
    env = np.where(t < peak, np.sin(0.5 * np.pi * np.clip(t / peak, 0, 1)) ** 2, np.exp(-(t - peak) / tail))
    env *= np.clip((length - t) / 0.06, 0, 1)
    p = pan[0] + (pan[1] - pan[0]) * smooth(t / length)
    return norm(to_stereo(m * env, width * d * env, p), -12)


def pop(seed, f0=440, length=0.12):
    rnd = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.18 * np.exp(-t / 0.010))                     # tiny pitch drop = round "tock"
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.12 * np.sin(2 * ph)
    env = np.minimum(1, t / 0.006) * np.exp(-t / 0.034)
    x = lp(tone * env, 2200)
    x *= np.clip((length - t) / 0.02, 0, 1)
    # WIDE, not centre: the reference pops sit beside the voice (side ~-22 dB), so they are heard while soft.
    # A centre pop hides behind the voice and has to be louder to be noticed.
    p = np.full(n, rnd.choice([-1, 1]) * rnd.uniform(0.35, 0.55))
    return norm(to_stereo(x, 0.55 * np.roll(x, 24), p), -14)


def hit(seed, length=0.9):
    rnd = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 56 + 34 * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * smooth(t / 0.025) * np.exp(-t / 0.30)
    et = smooth(t / 0.035) * np.exp(-t / 0.20)
    tm = hp(lp(brown(rnd, n), 1600), 260) * et
    td = hp(lp(brown(rnd, n), 1600), 260) * et
    mid = 0.22 * body + 1.0 * tm
    mid *= np.clip((length - t) / 0.08, 0, 1)
    side = 0.75 * td * np.clip((length - t) / 0.08, 0, 1)            # wide tail, like the reference hits
    return norm(to_stereo(mid, side, np.zeros(n)), -10)


def _read(path):
    with wave.open(path, "rb") as w:
        ch, n = w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64) / 32768.0
        sr = w.getframerate()
    return (x.reshape(-1, ch).mean(axis=1) if ch > 1 else x), sr


def _rms20(x, sr):
    k = max(1, int(sr * 0.02))
    m = len(x) // k
    return 20 * np.log10(np.sqrt((x[: m * k].reshape(m, k) ** 2).mean(axis=1)) + 1e-12)


def voice_level(voice_wav):
    """median 20 ms RMS (dBFS) of the voiced parts of the narration"""
    v, sr = _read(voice_wav)
    r = _rms20(v, sr)
    return float(np.median(r[r > -45]))


def level_vs_voice(sfx_wav, voice_db, gain=1.0):
    """loudest 20 ms of the sound, in dB relative to the voice (negative = under the voice)"""
    x, sr = _read(sfx_wav)
    return float(_rms20(x * gain, sr).max() - voice_db)


def gain_for(sfx_wav, voice_db, target_db):
    """the clip volume that puts this sound `target_db` under the voice"""
    return round(min(1.0, 10 ** ((target_db - level_vs_voice(sfx_wav, voice_db)) / 20)), 3)


# how far under the voice each sound sits in the film (dB). Reference: swells ~-11..-16 at section
# changes, pops ~-22, hits ~-18..-22. Softer timbre lets the swell be audible without annoying.
TARGET_DB = {"swell": -17, "swell_long": -15, "pop": -24, "hit": -20}


def write(path, st):
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


KIT = {  # filter tops tuned so the film measures ~330-450 Hz brightness like the reference (was 551 Hz with 1500-1900)
    "swell_a": lambda s: swell(s + 1, 0.80, 0.25, 360, 1150, (-0.30, 0.30), tail=0.16),
    "swell_b": lambda s: swell(s + 2, 0.75, 0.22, 330, 1050, (0.30, -0.25), tail=0.16),
    "swell_c": lambda s: swell(s + 3, 0.85, 0.28, 380, 1250, (-0.20, 0.35), tail=0.16),
    "swell_long": lambda s: swell(s + 4, 1.40, 0.55, 320, 1400, (-0.50, 0.50), tail=0.28, width=0.8),
    "pop_a": lambda s: pop(s + 5, 440),
    "pop_b": lambda s: pop(s + 6, 520),
    "hit": lambda s: hit(s + 7),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True)
    ap.add_argument("--seed", type=int, default=41)
    ap.add_argument("--voice", help="narration WAV: also write sfx_gains.json (each sound's volume vs this voice)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    lens = {}
    for name, fn in KIT.items():
        st = fn(a.seed)
        write(os.path.join(a.out, name + ".wav"), st)
        lens[name] = round(len(st) / SR, 3)
    msg = "soft kit: " + ", ".join(KIT) + " -> " + a.out
    if a.voice:
        vdb = voice_level(a.voice)
        kind = lambda n: "swell_long" if n == "swell_long" else n.split("_")[0]
        gains = {n: gain_for(os.path.join(a.out, n + ".wav"), vdb, TARGET_DB[kind(n)]) for n in KIT}
        json.dump({"voice_db": round(vdb, 2), "target_db": TARGET_DB, "gain": gains, "len": lens},
                  open(os.path.join(a.out, "sfx_gains.json"), "w"), indent=1)
        msg += "  |  voice %.1f dBFS, gains %s" % (vdb, ", ".join("%s %.3f" % kv for kv in gains.items()))
    print(msg)


if __name__ == "__main__":
    main()
