"""kokoro_vo.py: free local voice-over with Kokoro-82M (Apache-2.0, commercial use allowed), one take per line.

    pip install kokoro-onnx soundfile numpy
    (download kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx project's GitHub releases into kokoro/)
    Run it from inside my-film/audio.

    python3 kokoro_vo.py audit                      -> median pitch and brightness of every candidate voice
    python3 kokoro_vo.py lines vo.json VOICE        -> vo/<id>.wav for each line, plus a report

vo.json: [{"id": "L01", "text": "Your launch film, made from code.", "say": "optional phonetic spelling"}]
Each take is generated whole, trimmed of silence at the ends, and checked: longest pause inside the line must be
0.35 s or less. Nothing is stretched or spliced. If a line is too long for its moment, change the words or give
the moment more frames.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np
import soundfile as sf

KDIR = "kokoro"
TEST = "Every frame of this film was written as code, and you can change any of it by saying what is wrong."
VOICES = ["am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck",
          "bm_george", "bm_lewis", "bm_daniel", "bm_fable", "af_heart", "af_bella", "bf_emma"]


def engine():
    from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(KDIR, "kokoro-v1.0.onnx"), os.path.join(KDIR, "voices-v1.0.bin"))


def trim(w, sr, thr_db=-45.0, pad=0.015):
    fr = int(0.005 * sr)
    k = len(w) // fr
    lev = 10 * np.log10((w[:k * fr] ** 2).reshape(k, fr).mean(1) + 1e-12)
    on = np.where(lev > thr_db)[0]
    if not len(on):
        return w
    return w[max(0, on[0] * fr - int(pad * sr)):min(len(w), (on[-1] + 1) * fr + int(pad * sr))]


def longest_pause(w, sr, thr_db=-35.0):
    fr = int(0.010 * sr)
    k = len(w) // fr
    lev = 10 * np.log10((w[:k * fr] ** 2).reshape(k, fr).mean(1) + 1e-12)
    quiet = lev < lev.max() + thr_db
    best = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best * 0.010


def median_pitch(w, sr):
    """Median voice pitch in Hz from autocorrelation of 40 ms frames (60-300 Hz), voiced frames only."""
    n, hop = int(0.04 * sr), int(0.01 * sr)
    lo, hi = int(sr / 300), int(sr / 60)
    f0 = []
    for i in range(0, len(w) - n, hop):
        x = w[i:i + n] - w[i:i + n].mean()
        if (x ** 2).mean() < 1e-5:
            continue
        ac = np.correlate(x, x, "full")[n - 1:]
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.45 * ac[0]:
            f0.append(sr / lag)
    return float(np.median(f0)) if f0 else float("nan")


def brightness(w, sr):
    S = np.abs(np.fft.rfft(w)) ** 2
    f = np.fft.rfftfreq(len(w), 1 / sr)
    band = f < 8000
    return float((f[band] * S[band]).sum() / S[band].sum())


def main():
    k = engine()
    if sys.argv[1] == "audit":
        print("voice        median pitch   brightness   length   (cinematic narrators measure about 85-105 Hz)")
        for v in VOICES:
            w, sr = k.create(TEST, voice=v, speed=1.0, lang="en-gb" if v.startswith("b") else "en-us")
            w = trim(np.asarray(w, np.float64), sr)
            print(f"{v:12s} {median_pitch(w, sr):7.1f} Hz   {brightness(w, sr):7.0f} Hz   {len(w) / sr:5.2f} s")
        return
    lines, voice = json.load(open(sys.argv[2])), sys.argv[3]
    os.makedirs("vo", exist_ok=True)
    report = []
    for ln in lines:
        w, sr = k.create(ln.get("say") or ln["text"], voice=voice, speed=1.0,
                         lang="en-gb" if voice.startswith("b") else "en-us")
        w = trim(np.asarray(w, np.float64), sr)
        out = os.path.join("vo", ln["id"] + ".wav")
        sf.write(out, w, sr)
        gap = longest_pause(w, sr)
        report.append(dict(id=ln["id"], file=out, dur=round(len(w) / sr, 3), longest_pause=round(gap, 2),
                           pitch_hz=round(median_pitch(w, sr), 1)))
        print(f"{ln['id']}: {len(w) / sr:5.2f} s, longest pause {gap:.2f} s"
              f"{'  <-- over 0.35 s: split into two lines or reword' if gap > 0.35 else ''}")
    json.dump(report, open("vo_takes.json", "w"), indent=1)


if __name__ == "__main__":
    main()
