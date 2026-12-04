"""find_drop.py: where is the drop in this music file, measured to 10 ms, and what is its beat grid?

    python3 find_drop.py music.mp3 PLANNED_SECONDS [BPM]

PLANNED_SECONDS is where you asked for the drop (or where you think it is). The script looks 0.6 s either side
of it for the kick that starts the drop: the low end (under 150 Hz) jumping up. It prints the kick's time,
how quiet the low end was in the 150 ms before it (a real drop has a gap first), and the beat grid of the whole file,
so you can line the drop up with the picture. Paste the kick time into your mix script as MUSIC_DROP.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 3:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import sys

import numpy as np

from sound_tools import fit_grid, kick_onsets, load, low_band_db

HOP = 0.01


def main():
    x = load(sys.argv[1])
    planned = float(sys.argv[2])
    L = low_band_db(x, hop=HOP)
    kicks = kick_onsets(L, hop=HOP)
    near = [t for t in kicks if abs(t - planned) <= 0.6]
    print(f"file {len(x) / 48000:.2f} s, {len(kicks)} kick-like onsets in the low end")
    if not near:
        print(f"NO kick within 0.6 s of {planned:.2f} s: the drop is not where you asked. Biggest low-end jumps:")
    rows = []
    for t in (near or kicks):
        i = int(round(t / HOP))
        before = 10 * np.log10(np.mean(10 ** (L[max(0, i - 15):i] / 10)))     # 150 ms before
        after = 10 * np.log10(np.mean(10 ** (L[i:i + 15] / 10)))             # 150 ms after
        rows.append((after - before, t, before, after))
    rows.sort(reverse=True)
    for step, t, b, a in rows[:3]:
        print(f"  kick at {t:6.2f} s ({(t - planned) * 1000:+5.0f} ms vs planned): low end {b:6.1f} dB "
              f"in the 150 ms before, {a:6.1f} dB after (step {step:+.1f} dB)")
    if len(sys.argv) > 3 and len(kicks) > 3:
        bpm = float(sys.argv[3])
        ph = fit_grid(kicks, bpm)
        per = 60 / bpm
        res = (((np.array(kicks) - ph) / per * 2 + 0.5) % 1 - 0.5) * per / 2   # distance to the nearest 8th note
        print(f"grid at {bpm:g} BPM: beat k at {ph:.3f} + {per:.4f}*k s; kicks sit within "
              f"{np.median(np.abs(res)) * 1000:.0f} ms (median) of an 8th note")
        bars = [round(ph + per * 4 * j, 3) for j in range(int(len(x) / 48000 / (per * 4)) + 1)]
        print("  bar downbeats (if the grid starts on a bar):", bars)


if __name__ == "__main__":
    main()
