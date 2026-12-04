"""Print the word tokens of timing.json with their index and time, to pick HFW.cue(seg, idx) keys.
Usage: python words.py <project>/assets/timing.json
"""
import json
import sys

d = json.load(open(sys.argv[1], encoding="utf-8"))
for s in d["segments"]:
    print(f"[{s['id']}] {s['start']:.2f}-{s['end']:.2f}")
    print("  " + "  ".join(f"{i}:{w['w']}@{w['start']:.2f}" for i, w in enumerate(s["words"])))
