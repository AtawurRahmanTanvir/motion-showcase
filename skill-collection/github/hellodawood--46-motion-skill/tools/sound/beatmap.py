"""beatmap.py: the beat grid as a table in seconds AND frames, plus where each picture event sits on it.

    python3 beatmap.py BPM PHASE FPS DURATION [event_seconds:name ...]

    python3 beatmap.py 120 0.0 60 14.5 0.32:lift 2.42:swoosh 9.47:dive 9.97:landing

PHASE is the time of beat 0 in the FILM (after you have placed the music). Each event gets its nearest beat
and how far off it is, in ms and frames. Cuts and landings should sit 0 to 2 frames BEFORE a beat (the
picture leads, the beat confirms). Write the output into audio/BEATS.md and storyboard on it.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 5:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import sys


def main():
    bpm, phase, fps, dur = (float(v) for v in sys.argv[1:5])
    beat = 60.0 / bpm
    print(f"# Beat grid: {bpm:g} BPM, beat k at {phase:.3f} + {beat:.4f}*k s; one beat = {beat * fps:.2f} frames "
          f"at {fps:g} fps; one bar (4 beats) = {4 * beat:.3f} s\n")
    print("| beat | bar.beat | time (s) | frame |")
    print("|---|---|---|---|")
    k = 0
    while phase + k * beat <= dur:
        t = phase + k * beat
        print(f"| {k} | {k // 4 + 1}.{k % 4 + 1} | {t:.3f} | {t * fps:.1f} |")
        k += 1
    if len(sys.argv) > 5:
        print("\n| event | time (s) | frame | nearest beat | offset | verdict |")
        print("|---|---|---|---|---|---|")
        for arg in sys.argv[5:]:
            t, name = arg.split(":", 1)
            t = float(t)
            kk = round((t - phase) / beat)
            off = t - (phase + kk * beat)
            fr = off * fps
            ok = "on the grid" if -2.01 <= fr <= 0.01 else ("after the beat: a cut here reads late" if fr > 0 else "off the grid (fine for a whoosh leading into a beat, not for a cut)")
            print(f"| {name} | {t:.3f} | {t * fps:.1f} | {kk} ({phase + kk * beat:.3f} s) | {off * 1000:+.0f} ms = {fr:+.1f} f | {ok} |")


if __name__ == "__main__":
    main()
