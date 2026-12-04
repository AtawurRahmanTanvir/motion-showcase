#!/usr/bin/env python3
"""build_film.py - turn src/film.html (times as voice cues) into index.html (times as seconds).

HyperFrames reads data-start on <video>/<audio> as fixed numbers, but the voice decides when
things happen. film.html uses tokens; this script fills them from assets/timing.json:
  __DUR__ __MAPDUR__ __BOARD__ __TABLE__ __LOBBY__, __FT_<K>__ / __FT_<K>_D__ (full-bleed footage
  start / length) and <!--SFX--> (the soft kit). Volumes come from assets/sfx_gains.json, which the
  sound step measures against this voice (sfx_kit.py --voice).
Re-run after every new voice take: python build_film.py
"""
import json, re

T = json.load(open("assets/timing.json", encoding="utf-8"))
segs = T["segments"]
vdur = round(T["duration"], 2)
dur = round(T["duration"] + 2.5, 2)          # tail: the closing slate needs ~2 s after the last word
S = {s["id"]: s["start"] for s in segs}


def W(sid, word):
    key = re.sub(r"[^a-z0-9]", "", word.lower())
    for w in next(s for s in segs if s["id"] == sid)["words"]:
        if re.sub(r"[^a-z0-9]", "", w["w"].lower()) == key:
            return w["start"]
    return S[sid]


map_end = W("hook", "By") - 0.1
tok = {"__VDUR__": vdur, "__MDUR__": min(dur, 145.0), "__DUR__": dur, "__MAPDUR__": round(min(16, map_end + 0.6), 2), "__BOARD__": round(map_end, 2),
       "__TABLE__": round(W("hook", "has"), 2), "__LOBBY__": round(W("freeze", "paused") - 0.4, 2)}

# full-bleed footage: each clip plays from 0.3 s before its scene until just after the next scene is in
FT = {"BUT": (S["butbanks"] - 0.3, S["chart"] + 0.2), "WHO": (S["who"] - 0.3, S["suspects"] + 0.5),
      "SUS": (S["suspects"] - 0.3, S["ch1"] + 0.3), "QUIT": (S["quit"] - 0.3, S["fix"] + 0.2)}
for k, (a, b) in FT.items():
    tok["__FT_%s__" % k], tok["__FT_%s_D__" % k] = round(a, 2), round(b - a, 2)

# soft kit (measured on the reference, see QUALITY.md section 8): a warm swell on about 60 % of the cuts,
# peaking 0.1 s before the cut; a long swell into slates; a round pop when a chip lands; a soft hit on stamps.
G = json.load(open("assets/sfx_gains.json", encoding="utf-8"))   # written by the sound step, measured vs this voice
sfx = []
def add(file, at):
    sfx.append('<audio id="x%d" class="clip" src="assets/%s.wav" data-start="%.2f" data-duration="%.2f" data-volume="%.3f"></audio>'
               % (len(sfx), file, max(0.05, at), G["len"][file], G["gain"][file]))
cut = lambda k: S[k] - 0.1                                     # scenes cross-fade S-0.4 .. S+0.3: the change is at ~S-0.1
cuts = [map_end] + [cut(k) for k in ["blame", "proposal", "butbanks", "chart", "who", "menu", "gorengan", "drop", "quit", "end"]]
for i, c in enumerate(cuts):                                   # 11 of 18 cuts; the quiet ones (lost, why, fix...) stay silent
    add("swell_" + "abc"[i % 3], c - 0.35)
add("swell_long", cut("ch1") - 0.65)                           # chapter slate
add("swell_long", W("end", "currency") + 0.85 - 0.65)          # closing red wipe into the next slate
for sid, w in [("hook", "twelve"), ("chart", "sank"), ("kicked", "sell"), ("gorengan", "Gorengan"), ("gorengan", "Fried"),
               ("pump", "sell"), ("quit", "down"), ("fix", "twice")]:
    add("hit", W(sid, w))
for i, (sid, w) in enumerate([("blame", "trillions"), ("chart", "BCA"), ("chart", "Mandiri"), ("menu", "size"), ("menu", "openness"),
               ("menu", "foreigners"), ("funds", "buy"), ("funds", "sell"), ("pump", "Push"), ("pump", "attract"),
               ("suspects", "index"), ("suspects", "currency"), ("suspects", "government")]):
    add("pop_" + "ab"[i % 2], W(sid, w))

h = open("src/film.html", encoding="utf-8").read()   # kept out of the root: HyperFrames treats every root .html as a film
for k, v in tok.items():
    h = h.replace(k, str(v))
h = h.replace("<!--SFX-->", "\n  ".join(sfx))
open("index.html", "w", encoding="utf-8").write(h)
print("index.html: %.2f s, %d sounds, map ends %.2f" % (dur, len(sfx), map_end))
