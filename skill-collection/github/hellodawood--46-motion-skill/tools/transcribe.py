"""transcribe.py AUDIO [--fps 30] [--model small.en] [--lang en] [--out data/words.js] -- word times for captions,
word-synced reveals and cut timing. Needs: pip install faster-whisper (runs offline after the first model download;
set HF_HUB_OFFLINE=1 once the model is cached).

Whisper's word times drift up to ~0.8 s across long pauses (MEASURED on a talking-head remake). So the audio is split
into speech islands first (energy above -40 dBFS, gaps longer than 0.35 s split), and each island is transcribed on
its own with its own offset. Output data/words.js: window.WORDS = [[word, startFrame, endFrame], ...] at --fps, plus
an/words.json with seconds. core.js words(a, b) and syncLine() read it.
Picture rule (RULE OF THUMB): a cut keyed to a word lands ~50 ms BEFORE the word."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import sys
from fractions import Fraction

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from ffbin import read_audio  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
FPS = float(Fraction(opt('--fps', '30')))
try:
    from faster_whisper import WhisperModel
except ImportError:
    raise SystemExit('faster-whisper is not installed: pip install faster-whisper (in a venv)')
SR = 16000
x = read_audio(a[0], SR, 1)[:, 0]
hop = int(.02 * SR); e = np.array([np.sqrt((x[i:i + hop] ** 2).mean() + 1e-12) for i in range(0, len(x) - hop, hop)])
on = 20 * np.log10(e) > -40
islands, cur = [], None
gap = 0
for i, v in enumerate(on):
    if v:
        cur = [i, i] if cur is None else [cur[0], i]; gap = 0
    elif cur is not None:
        gap += 1
        if gap * .02 > .35:
            islands.append(cur); cur = None; gap = 0
if cur:
    islands.append(cur)
m = WhisperModel(opt('--model', 'small.en'), device='cpu', compute_type='int8')
words = []
for s, e_ in islands:
    t0 = max(0, s * .02 - .15); t1 = min(len(x) / SR, e_ * .02 + .25)
    seg, _ = m.transcribe(x[int(t0 * SR):int(t1 * SR)], language=opt('--lang', 'en'), word_timestamps=True)
    for q in seg:
        for w in q.words:
            words.append({'w': w.word.strip(), 't0': round(t0 + w.start, 3), 't1': round(t0 + w.end, 3)})
out = opt('--out', os.path.join('data', 'words.js')); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
with open(out, 'w') as f:
    f.write('window.WORDS=' + json.dumps([[w['w'], round(w['t0'] * FPS, 2), round(w['t1'] * FPS, 2)] for w in words]) + ';\n')
os.makedirs('an', exist_ok=True); json.dump(words, open(os.path.join('an', 'words.json'), 'w'), indent=0)
print(f'{len(islands)} speech islands, {len(words)} words ->', out)
print(' '.join(f"{w['t0']:.2f}:{w['w']}" for w in words[:80]))
