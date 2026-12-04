"""loudness.py FILE(.wav|.mp4) [--target -14] -- integrated loudness (LUFS) and true peak (dBTP), PASS/FAIL.

Web delivery target (RULE OF THUMB, the common platform norm): -14 LUFS integrated (+-1), true peak <= -1 dBTP.
Measures with ffmpeg's ebur128 filter when the build has it; stripped builds often do not, so it falls back to the
loudnorm measurement pass, then to the numpy approximation in lib/ffbin.py (labelled APPROX). Says which one it used.
If nothing could measure, it prints LUFS NOT CHECKED: say exactly that in the report."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from ffbin import run_ff, read_audio, lufs, true_peak_db  # noqa: E402

a = sys.argv[1:]
f = os.path.abspath(a[0]); TARGET = float(a[a.index('--target') + 1]) if '--target' in a else -14.0
I = TP = None; how = None
txt = run_ff(['-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
if 'Summary:' in txt:
    tail = txt[txt.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+) LUFS', tail); tp = re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail)
    if i and tp:
        I, TP, how = float(i.group(1)), float(tp.group(1)), 'ffmpeg ebur128'
if I is None:
    txt = run_ff(['-nostats', '-i', f, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', txt, re.S)
    if m:
        j = json.loads(m.group(0)); I, TP, how = float(j['input_i']), float(j['input_tp']), 'ffmpeg loudnorm'
if I is None:
    try:
        x = read_audio(f, 48000); I, TP, how = lufs(x), true_peak_db(x), 'numpy APPROX'
    except Exception as e:
        print('LUFS NOT CHECKED:', e); sys.exit(2)
print(f'integrated {I:.2f} LUFS, true peak {TP:.2f} dBTP ({how})')
ok = abs(I - TARGET) <= 1 and TP <= -1
print('RESULT:', 'PASS' if ok else f'FAIL (target {TARGET:g} LUFS +-1, true peak <= -1 dBTP)'); sys.exit(0 if ok else 1)
