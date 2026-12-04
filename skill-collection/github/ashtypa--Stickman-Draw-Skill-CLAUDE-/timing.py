#!/usr/bin/env python3
"""
Turn a voice-over script into word-level timings for captions (and absolute start times for the audio files).

  python3 tools/timing.py script.json > timings.json

script.json:
  { "start": 0.3, "gap": 0.25,
    "lines": [ { "text": "Nobody knew what this *button* did", "audio": "vo/01.mp3" },
               { "text": "until a man found it",              "audio": "vo/02.mp3" },
               { "text": "BOOM", "dur": 0.8 } ] }          # "dur" is used when there is no audio file

Output: { "lines": [ { "t0", "t1", "audio", "words": [ {"w","t0","t1"} ] } ], "end": seconds }
In a scene:  const T = await (await fetch('/scene/timings.json')).json();
             T.lines.forEach(l => { ctx.voice.add(l.audio, l.t0); cap.fromTimings(l.words); });
Words are spread across each line's duration in proportion to their length — close enough for single-word captions.
(For frame-exact sync, run a forced aligner such as whisper-timestamped on the audio and write the word list yourself.)
"""
import json, subprocess, sys

def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(out.stdout.strip())

def main():
    spec = json.load(open(sys.argv[1])); t = spec.get('start', 0.3); gap = spec.get('gap', 0.25); lines = []
    for ln in spec['lines']:
        d = duration(ln['audio']) if ln.get('audio') else float(ln['dur'])
        words = ln['text'].split(); wts = [0.6 + len(w.replace('*', '')) for w in words]; tot = sum(wts); cur = t; ws = []
        for w, wt in zip(words, wts):
            span = d * wt / tot; ws.append({'w': w, 't0': round(cur, 3), 't1': round(cur + span, 3)}); cur += span
        lines.append({'t0': round(t, 3), 't1': round(t + d, 3), 'audio': ln.get('audio'), 'words': ws}); t += d + gap
    json.dump({'lines': lines, 'end': round(t, 3)}, sys.stdout, indent=1)

if __name__ == '__main__':
    main()
