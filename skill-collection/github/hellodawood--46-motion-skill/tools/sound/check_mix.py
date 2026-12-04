"""check_mix.py: check a mix you cannot hear. Reads mix.wav, stems/sfx.wav, music_only.wav and cues.json
(all written by mix.py, in the same folder), prints PASS / FAIL per check and draws mix_plot.png.

    python3 check_mix.py [--effects-only]

It measures timing, level and shape. It cannot tell you whether the sound is good: only a person listening at
full speed can. Say that in your report.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys

import numpy as np

from sound_tools import SR, integrated_lufs, load, low_band_db, measure_anchor, momentary, true_peak_db

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE


def env_db(x, win):
    h = max(1, int(win * SR))
    m = np.abs(x).mean(1)
    return 20 * np.log10(np.convolve(m, np.ones(h) / h, "same") + 1e-9)


def rms_db(x, t0, t1):
    s = x[max(0, int(t0 * SR)):max(1, int(t1 * SR))]
    return 10 * np.log10((s ** 2).mean() + 1e-12)


def main():
    effects_only = "--effects-only" in sys.argv
    C = json.load(open(os.path.join(OUT, "cues.json")))
    mix, stem = load(os.path.join(OUT, "mix.wav")), load(os.path.join(OUT, "stems", "sfx.wav"))
    ok = True

    # 1. loudness of the file on disk
    lu, tp = integrated_lufs(mix), true_peak_db(mix)
    p = abs(lu + 14) <= 1 and tp <= -1
    ok &= p
    print(f"1 LOUDNESS {lu:.2f} LUFS (target -14 +-1), true peak {tp:.2f} dBTP (ceiling -1)  {'PASS' if p else 'FAIL'}")

    # 2. every effect's anchor where the picture needs it (+-20 ms). Measured on the effects stem; the window
    #    shrinks when two effects sit close, and the solo measurement from mix.py settles any overlap.
    good = 0
    ts = [c["t"] for c in C["cues"]]
    for c in C["cues"]:
        gap = min([abs(c["t"] - u) for u in ts if abs(c["t"] - u) > 1e-9] or [1.0])
        hw = float(np.clip(gap / 2, 0.04, 0.15))
        got, flat = measure_anchor(stem, c["t"], c["anchor"], hw)
        err = (got - c["t"]) * 1000
        solo = c.get("solo_error_ms")
        # the solo reading (mix.py placed the same clip alone and measured it) settles a stem reading that a neighbour
        # disturbs: a close cue, or a long swell still sounding underneath (TESTED: a 2.2 s riser under a hit 0.64 s later
        # pulled the hit's stem onset 50 ms early while its solo reading was +0.7 ms)
        on_time = abs(err) <= 20 or (c["anchor"] == "peak" and flat >= -1.0) or (solo is not None and abs(solo) <= 20)
        good += on_time
        why = "" if abs(err) <= 20 else (" (flat top: within 1 dB at the planned time)" if c["anchor"] == "peak" and flat >= -1.0
                                         else (f" (stem reading disturbed by a neighbour; solo {solo:+.1f} ms)" if on_time else "   <-- OFF"))
        print(f"   {c['name']:10s} planned {c['t']:6.2f} s  stem {got:7.3f} s  {err:+6.1f} ms  ({c['anchor']}){why}")
    p = good == len(C["cues"])
    ok &= p
    print(f"2 CUE TIMING {good}/{len(C['cues'])} on time (+-20 ms)  {'PASS' if p else 'FAIL'}")

    # 3. the climax is the loudest moment, at least 3 dB above the next loudest effect (120 ms windows)
    lv = {}
    for c in C["cues"]:
        t = c["t"]
        lv[c["name"]] = rms_db(mix, t - 0.06, t + 0.06) if c["anchor"] == "peak" else rms_db(mix, t, t + 0.12)
    top = C.get("climax")
    tm, M = momentary(mix)
    loudest_t = tm[int(np.argmax(M))]
    if top in lv:
        others = max(v for k, v in lv.items() if k not in (top,))
        margin = lv[top] - others
        p = margin >= 3
        ok &= p
        print(f"3 CLIMAX '{top}' {lv[top]:.1f} dB vs next loudest effect {others:.1f} dB: margin {margin:+.1f} dB "
              f"(want >= +3)  {'PASS' if p else 'FAIL'}; loudest 400 ms of the whole mix at {loudest_t:.2f} s")
    for k, v in sorted(lv.items(), key=lambda kv: -kv[1]):
        print(f"   {k:10s} {v:6.1f} dB RMS")

    # 4. no hiss bed: in an effects-only film the gaps between effects must go quiet
    h = int(0.05 * SR)
    k = len(mix) // h
    r = 10 * np.log10((mix[:k * h] ** 2).mean(1).reshape(k, h).mean(1) + 1e-12)
    body = r[int(0.5 / 0.05):int((C["dur"] - 0.5) / 0.05)]
    p5, p50 = np.percentile(body, 5), np.percentile(body, 50)
    if effects_only:
        p = p5 < -50
        ok &= p
        print(f"4 GAPS quietest 5 % of 50 ms windows {p5:.1f} dBFS (want under -50), median {p50:.1f}  "
              f"{'PASS' if p else 'FAIL: something fills every gap (a noise bed?)'}")
    else:
        print(f"4 GAPS (music-led, info only) quietest 5 % {p5:.1f} dBFS, median {p50:.1f} dBFS")

    # 5. the drop: in the music-only file, a gap in the low end, then the kick on the picture frame or up to 2 frames after
    mo = os.path.join(OUT, "music_only.wav")
    if os.path.exists(mo) and C.get("picture_drop") is not None:
        L = low_band_db(load(mo), hop=0.01)
        pd = C["picture_drop"]
        i0, i1 = int((pd - 0.15) / 0.01), int((pd + 0.15) / 0.01)
        d = np.diff(L, prepend=L[0])
        j = i0 + int(np.argmax(d[i0:i1]))
        kick = j * 0.01
        lag_f = (kick - pd) * C["fps"]
        before = 10 * np.log10(np.mean(10 ** (L[j - 15:j] / 10)))
        after = 10 * np.log10(np.mean(10 ** (L[j:j + 15] / 10)))
        p = -0.6 <= lag_f <= 2.6 and after - before >= 12
        ok &= p
        print(f"5 DROP kick at {kick:.2f} s vs picture {pd:.2f} s = {lag_f:+.1f} frames (want 0 to +2); low end "
              f"{before:.1f} -> {after:.1f} dB, step {after - before:+.1f} dB (want >= +12)  {'PASS' if p else 'FAIL'}")
    else:
        print("5 DROP NOT CHECKED (no music_only.wav or no picture_drop)")

    # 6. the picture: 10 ms peak envelope, momentary loudness, a line per cue
    try:
        from PIL import Image, ImageDraw
        W, H, top_y, bot = 1600, 340, 24, 300
        im = Image.new("RGB", (W, H), "white")
        d = ImageDraw.Draw(im)
        dur = len(mix) / SR
        y = lambda v: int(top_y + (bot - top_y) * (min(0, max(-60, v)) / -60))  # noqa: E731
        e = env_db(mix, 0.010)
        step = len(e) / W
        for x in range(W):
            d.line([(x, bot), (x, y(e[int(x * step):int((x + 1) * step) + 1].max()))], fill=(200, 200, 205))
        pts = [(int(t / dur * W), y(v)) for t, v in zip(tm, M)]
        d.line(pts, fill=(30, 30, 30), width=2)
        for i, c in enumerate(C["cues"]):
            x = int(c["t"] / dur * W)
            d.line([(x, top_y), (x, bot)], fill=(211, 96, 44), width=2)
            d.text((x + 3, 4 + (i % 3) * 10), c["name"], fill=(211, 96, 44))
        for s in range(int(dur) + 1):
            d.text((int(s / dur * W) + 2, bot + 6), f"{s}s", fill=(0, 0, 0))
        for v in (0, -20, -40, -60):
            d.text((2, y(v) - 6), f"{v}", fill=(120, 120, 120))
        im.save(os.path.join(OUT, "mix_plot.png"))
        print("6 PLOT mix_plot.png: grey = 10 ms peaks (dBFS), black = momentary loudness (LUFS), "
              "orange = cues. Look: does each orange line sit on a bump, and is the climax the highest point?")
    except ImportError:
        print("6 PLOT skipped (pip install pillow)")

    print("RESULT", "PASS" if ok else "FAIL", "| by-ear judgement: NOT CHECKED (a person must listen at full speed)")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
