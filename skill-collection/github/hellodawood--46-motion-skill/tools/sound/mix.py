"""mix.py: a music-led mix. The music carries the film; at most 8 effects mark its biggest moments.

    cd my-film/audio && python3 mix.py   -> mix.wav, music_only.wav, stems/sfx.wav, cues.json

Edit only the CONFIG block. Every time in it comes from the picture's own timeline (the camera or shot code),
never from listening. Then run check_mix.py.
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os

import numpy as np

from sound_tools import (SR, convolve, gain_curve, load, lowpass, master, measure_anchor, place, room_ir,
                         spectral, write_wav)

HERE = os.path.dirname(os.path.abspath(__file__))

# ============================== CONFIG ==============================
DUR = 14.5                    # film length in seconds (frames / fps)
FPS = 60
MUSIC = "src/music.mp3"     # None = an effects-only film (then run check_mix.py --effects-only)
MUSIC_DROP = 10.03            # the drop kick, seconds into the MUSIC FILE (measure it: find_drop.py)
PICTURE_DROP = 9.97           # the frame it must land on, seconds into the FILM
KICK_LAG_FRAMES = 0           # 0 to 2: the kick may land up to 2 frames after the picture moment, never before
MUSIC_DB = -3.0               # music level before mastering (effects are set against it)
# music gain over the film, dB, straight lines between points. Here: fade in, a breath before the landing,
# a 4 dB dip under the landing that recovers over 0.6 s, and the end.
MUSIC_SHAPE = [(0, -60), (0.5, 0), (9.20, 0), (9.32, -8), (9.88, -8), (9.97, -4), (10.0, -4), (10.6, 0), (14.5, 0)]
# one row per effect: name, file, time (s, from the picture), level (dB), pan (-1..1), anchor ('peak' for
# whooshes and swells, 'onset' for hits: taps, chimes, impacts), low-pass (Hz, None = off), fade the tail over (s)
CUES = [
    ("lift",     "sfx/lift.mp3",     0.32,  -10, 0.0,  "peak",  10000, None),
    ("swoosh",   "sfx/swoosh.mp3",   2.42,   -9, 0.0,  "peak",  10000, None),
    ("rise",     "sfx/rise.mp3",     8.66,  -12, 0.0,  "peak",  10000, 0.4),
    ("overhead", "sfx/overhead.mp3", 9.30,  -10, 0.0,  "onset", 10000, None),
    ("dive",     "sfx/dive.mp3",     9.84,  -10, 0.0,  "peak",  10000, None),
    ("land",     "sfx/land.mp3",     9.97,   -3, 0.0,  "onset", 10000, 2.0),   # a hit: its attack on the frame
    ("chime",    "sfx/chime.mp3",   10.12,  -16, 0.1,  "onset", 10000, None),
]
CLIMAX = "land"               # the one moment that must be the loudest
ROOM = dict(seconds=1.6, decay=0.4, dark_hz=3500, fx_send=0.25, music_send=0.04, wet=0.5)
MASTER = dict(target_lufs=-14.0, ceiling_dbtp=-1.0, low_cut_hz=35, shelf_hz=12000, shelf_db=-3.0, drive=1.1,
              fade_out_s=1.2)
# ====================================================================


def p(rel):
    return rel if os.path.isabs(rel) else os.path.join(HERE, rel)


def main():
    assert len(CUES) <= 8, "more than 8 effects: the music should be carrying this film"
    n = int(round(DUR * SR))
    # music: shift the file so its drop kick lands on the picture moment (+ the allowed lag)
    music, shift = np.zeros((n, 2)), 0.0
    if MUSIC:                                          # MUSIC = None makes an effects-only mix
        m0 = load(p(MUSIC))
        shift = PICTURE_DROP + KICK_LAG_FRAMES / FPS - MUSIC_DROP
        s0, d0 = max(0, int(round(-shift * SR))), max(0, int(round(shift * SR)))
        k = max(0, min(len(m0) - s0, n - d0))
        music[d0:d0 + k] = m0[s0:s0 + k]
        if k < n - d0:
            print(f"WARNING: the music ends at {(d0 + k) / SR:.2f} s, before the film ({DUR} s)")
        music *= (gain_curve(n, MUSIC_SHAPE) * 10 ** (MUSIC_DB / 20))[:, None]

    fx = np.zeros((n, 2))
    log = []
    for name, f, t, gdb, pan, anchor, lp, fade in CUES:
        a = load(p(f))
        if lp:
            a = spectral(a, lowpass(lp))
        if fade:
            j = min(len(a), int(fade * SR))
            a[-j:] *= (np.linspace(1, 0, j) ** 2)[:, None]
        start = place(fx, a, t, gdb, pan, anchor)
        solo = np.zeros((n, 2))                        # the same effect alone, to prove where it landed
        place(solo, a, t, gdb, pan, anchor)
        got, _ = measure_anchor(solo, t, anchor)
        log.append(dict(name=name, file=f, t=t, db=gdb, pan=pan, anchor=anchor, clip_start=round(start, 4),
                        solo_measured=round(got, 4), solo_error_ms=round((got - t) * 1000, 1)))

    ir = room_ir(ROOM["seconds"], ROOM["decay"], ROOM["dark_hz"])
    wet = convolve(fx * ROOM["fx_send"] + music * ROOM["music_send"], ir)
    mix, rep = master(music + fx + wet * ROOM["wet"], **MASTER)
    # stems through the same master gain, so their levels match the mix
    fx_stem, _ = master(fx, **{**MASTER, "gain_db": rep["gain_db"]})
    out = HERE
    write_wav(os.path.join(out, "mix.wav"), mix)
    write_wav(os.path.join(out, "stems", "sfx.wav"), fx_stem)
    rep_m = {}
    if MUSIC:                                          # always ship a music-only version next to the mix
        music_only, rep_m = master(music + convolve(music * ROOM["music_send"], ir) * ROOM["wet"], **MASTER)
        write_wav(os.path.join(out, "music_only.wav"), music_only)
    json.dump(dict(dur=DUR, fps=FPS, picture_drop=PICTURE_DROP if MUSIC else None, music_drop_in_file=MUSIC_DROP,
                   music_shift_s=round(shift, 4), climax=CLIMAX, master=rep, music_only_master=rep_m, cues=log),
              open(os.path.join(out, "cues.json"), "w"), indent=1)
    if MUSIC:
        print(f"music shifted {shift:+.3f} s (file drop {MUSIC_DROP:.3f} s -> film {MUSIC_DROP + shift:.3f} s)")
    print(f"mix: {rep['lufs']} LUFS, true peak {rep['true_peak_dbtp']} dBTP, master gain {rep['gain_db']:+.1f} dB, "
          f"limiter active on {rep['limiter_active_share'] * 100:.2f} % of samples (keep under 1 %)")
    if rep_m:
        print(f"music only: {rep_m['lufs']} LUFS, true peak {rep_m['true_peak_dbtp']} dBTP")


if __name__ == "__main__":
    main()
