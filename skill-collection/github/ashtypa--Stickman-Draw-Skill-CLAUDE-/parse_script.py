#!/usr/bin/env python3
"""
Parse a tone-coded script into timed beats.

  python3 tools/parse_script.py script.txt [--start 0.4] [--wps 2.8] [--gap 0.35] > beats.json

Script grammar (one beat per line):
  # comment / title lines are ignored
  [::NN::] [speaker] The line of narration/dialogue. Wrap *key words* in asterisks to highlight them.
  ::NN::   = tone code (no code = neutral).  01 offensive jokes · 02 humor · 03 serious · 04 mild · 05 dramatic · 06 wholesome
  [name]   = optional speaker tag, which character wears the tone's expression while the line is on screen
  @0.6s    = optional explicit duration for the beat (else words / --wps)
  @gap=1.0 = (on its own line) insert 1.0 s of silence/visual beat

Output: { "beats": [ {"id","code","tone","who","text","t0","t1"} ], "end": seconds }
Codes are stripped from `text`, so they never reach the captions.
"""
import argparse, json, re, sys

TONES = {'00': 'neutral', '01': 'offensive jokes', '02': 'humor', '03': 'serious', '04': 'mild', '05': 'dramatic', '06': 'wholesome'}

def parse(text, start=0.4, wps=2.8, gap=0.35):
    t = start; beats = []; default = '00'
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith('#'): continue
        m = re.fullmatch(r'@gap=([\d.]+)', line)
        if m: t += float(m.group(1)); continue
        m = re.fullmatch(r'::DEFAULT=(\d\d)::', line)          # whole-video default tone, e.g. from the user's request
        if m: default = m.group(1); continue
        code = default
        m = re.match(r'^::(\d\d)::\s*', line)
        if m: code = m.group(1); line = line[m.end():]
        who = None
        m = re.match(r'^\[([\w\- ]+)\]\s*', line)
        if m: who = m.group(1).strip(); line = line[m.end():]
        dur = None
        m = re.search(r'\s@([\d.]+)s\s*$', line)
        if m: dur = float(m.group(1)); line = line[:m.start()]
        words = line.split()
        if not words: continue
        d = dur if dur else max(0.6, len(words) / wps)
        beats.append({'id': len(beats) + 1, 'code': code, 'tone': TONES.get(code, 'custom'), 'who': who, 'text': line.strip(), 't0': round(t, 3), 't1': round(t + d, 3)})
        t += d + gap
    return {'beats': beats, 'end': round(t, 3)}

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('script'); ap.add_argument('--start', type=float, default=0.4)
    ap.add_argument('--wps', type=float, default=2.8); ap.add_argument('--gap', type=float, default=0.35)
    a = ap.parse_args(); json.dump(parse(open(a.script, encoding='utf-8').read(), a.start, a.wps, a.gap), sys.stdout, indent=1, ensure_ascii=False)
