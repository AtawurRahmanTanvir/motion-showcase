#!/usr/bin/env python3
"""build_film.py - lele-style 3D Short: story.json (word cues) + src/film.html -> assets/story.js + index.html.

story.json holds the camera keys, title bubbles, cards, stickers, tags and extra sounds, all timed by cues:
  "c2"            segment start          "c2:$"        segment end        "end"   film end
  "c2:panennya"   that word              "c2:kilo#2"   2nd time the word  "+0.3" / "-0.2" shift
Sounds come from the story itself (about 76 a minute, like the reference): a pop on every bubble, card, row,
tag and pill; a hit on stickers, big text and totals; a low swell on every camera move longer than 8 m.
Volumes are measured against THIS voice (sfx_kit.gain_for). Re-run after every new voice take.
"""
import json
import math
import os
import re
import sys
import wave

sys.path.insert(0, os.path.join(os.path.expanduser("~"), ".kiro", "crew", "skills", "video-automation", "tools"))   # sfx_kit
import sfx_kit as K  # noqa: E402

T = json.load(open("assets/timing.json", encoding="utf-8"))
ST = json.load(open("story.json", encoding="utf-8"))
DUR = round(T["duration"], 2)
SEG = {s["id"]: s for s in T["segments"]}
MISS = []


def nrm(x):
    return re.sub(r"[^a-z0-9]", "", str(x).lower())


def align(s):
    """script tokens with times (edge-tts merges '4 meter' into one word); same rule as W3.align"""
    if "_tok" in s:
        return s["_tok"]
    toks, out, j = s["text"].split(), [], 0
    for w in s["words"]:
        want, frm, got = len(nrm(w["w"])), j, ""
        while j < len(toks) and (len(got) < want or j == frm):
            got += nrm(toks[j])
            j += 1
        n = j - frm
        for k in range(n):
            out.append((toks[frm + k], w["start"] + (w["end"] - w["start"]) * k / n))
    last = s["words"][-1]["end"] if s["words"] else s["start"]
    while j < len(toks):
        out.append((toks[j], last))
        j += 1
    s["_tok"] = out
    return out


def cue(c):
    if c is None:
        return None
    if isinstance(c, (int, float)):
        return float(c)
    s, add = str(c).strip(), 0.0
    m = re.search(r"([+-]\d*\.?\d+)$", s)
    if m and m.start() > 0:
        add, s = float(m.group(1)), s[:m.start()]
    if s == "end":
        return DUR + add
    sid, _, wp = s.partition(":")
    seg = SEG.get(sid)
    if not seg:
        MISS.append(str(c))
        return add
    t = seg["start"]
    if wp == "$":
        t = seg["end"]
    elif wp:
        word, _, n = wp.partition("#")
        hits = [ts for tx, ts in align(seg) if nrm(tx) == nrm(word)]
        k = int(n or 1) - 1
        if k < len(hits):
            t = hits[k]
        else:
            MISS.append(str(c))
    return round(t + add, 3)


# ---------------------------------------------------------------- resolve the story
S = {"dur": DUR, "keys": ST.get("keys", [])}
cam = []
for k in ST["cam"]:
    q = {"p": k["p"], "l": k["l"]}
    if k.get("pass"):
        q["pass"] = True
    else:
        q["t"] = cue(k["at"])
    for f in ("f", "hold"):
        if f in k:
            q[f] = k[f]
    cam.append(q)
last_f = 42
for q in cam:                                           # fov carries forward
    if "f" in q:
        last_f = q["f"]
    elif not q.get("pass"):
        q["f"] = last_f
S["cam"] = cam
bub = [dict(b, on=cue(b["on"])) for b in ST.get("bubbles", [])]
for i, b in enumerate(bub):
    b["off"] = bub[i + 1]["on"] if i + 1 < len(bub) else DUR + 1
S["bubbles"] = bub
if "pill" in ST:
    S["pill"] = dict(ST["pill"], on=cue(ST["pill"]["on"]), off=cue(ST["pill"].get("off", "end")))
cards = []
for c in ST.get("cards", []):
    rows = []
    for r in c.get("rows", []):
        r = dict(r, on=cue(r["on"]))
        for f in ("lowAt",):
            if f in r:
                r[f] = cue(r[f])
        if "at" in r:
            r["at"] = [cue(a) for a in r["at"]]
        rows.append(r)
    cards.append(dict(c, on=cue(c["on"]), off=cue(c.get("off", "end")), rows=rows))
S["cards"] = cards
S["big"] = [dict(b, on=cue(b["on"]), off=cue(b["off"])) for b in ST.get("big", [])]
S["stickers"] = [dict(b, on=cue(b["on"]), off=cue(b["off"])) for b in ST.get("stickers", [])]
S["tags"] = [dict(g, on=cue(g["on"]), off=cue(g.get("off", "end"))) for g in ST.get("tags", [])]
with open("assets/story.js", "w", encoding="utf-8") as f:
    f.write("window.__STORY=" + json.dumps(S, ensure_ascii=False) + ";\n")

# ---------------------------------------------------------------- sounds
def darker(st, cut):
    for ch in range(2):
        st[:, ch] = K.lp(st[:, ch], cut)
    return K.norm(st, -14)


for name, f0, seed in [("pop_lo_a", 220, 51), ("pop_lo_b", 250, 52)]:
    K.write(os.path.join("assets", name + ".wav"), darker(K.pop(seed, f0, 0.22), 900))
for name, seed, ln, pk, tail in [("swell_lo_a", 61, 0.62, 0.14, 0.16), ("swell_lo_b", 62, 0.7, 0.13, 0.16), ("swell_lo_long", 63, 1.1, 0.3, 0.24)]:
    K.write(os.path.join("assets", name + ".wav"), K.swell(seed, ln, pk, 170, 650, tail=tail))

VDB = K.voice_level("assets/voice.wav")
TARGET = {"pop_lo": -9.5, "swell": -11, "swell_long": -11, "hit": -12}


def kind(name):
    return "swell_long" if name.endswith("long") else ("pop_lo" if name.startswith("pop_lo") else name.split("_")[0])


def seconds(name):
    with wave.open(os.path.join("assets", name + ".wav")) as w:
        return w.getnframes() / w.getframerate()


cues_ = []                                              # (time, sound)
pops = [b["on"] for b in bub[1:]] + [S["pill"]["on"]] if "pill" in S else [b["on"] for b in bub[1:]]
for c in cards:
    pops.append(c["on"])
    for r in c["rows"]:
        (cues_.append((r["on"], "hit")) if "total" in r or "big" in r else pops.append(r["on"]))
pops += [g["on"] for g in S["tags"]]
cues_ += [(t, "pop_lo_" + "ab"[i % 2]) for i, t in enumerate(sorted(pops))]
cues_ += [(b["on"], "hit") for b in S["stickers"] + S["big"]]
timed = [q for q in cam if "t" in q]
for a, b in zip(timed, timed[1:]):                      # a swell as each long move starts
    d = math.dist(a["p"], b["p"])
    if d > 8:
        cues_.append((a["t"] + 0.12, "swell_lo_long" if d > 30 and b["t"] - a["t"] > 2 else "swell_lo_" + "ab"[len(cues_) % 2]))
cues_ += [(cue(x["at"]), x["kind"]) for x in ST.get("sfx", [])]
# a soft pop as each boxed number lands in the captions (the reference sits near 76 sounds a minute)
for s in T["segments"]:
    for tx, ts in align(s):
        if re.search(r"\d", tx):
            cues_.append((ts, "pop_lo_b"))
cues_.sort()
sfx, lastT = [], {}
for t, name in cues_:
    k = kind(name)
    if t < 0.05 or t > DUR - 0.3 or t - lastT.get(k, -9) < (0.14 if k == "pop_lo" else 0.3):
        continue                                        # no stacked sounds of the same kind
    lastT[k] = t
    g = K.gain_for(os.path.join("assets", name + ".wav"), VDB, TARGET[k])
    sfx.append('<audio id="x%d" class="clip" src="assets/%s.wav" data-start="%.2f" data-duration="%.2f" data-volume="%.3f"></audio>'
               % (len(sfx), name, t, seconds(name), g))

h = open("src/film.html", encoding="utf-8").read()     # kept out of the root: HyperFrames treats every root .html as a film
h = h.replace("__DUR__", str(DUR)).replace("<!--SFX-->", "\n  ".join(sfx))
open("index.html", "w", encoding="utf-8").write(h)
if MISS:
    print("CUE MISSES (word not in the script): " + ", ".join(MISS))
print("index.html: %.2f s, %d sounds (%.0f a minute), voice %.1f dBFS" % (DUR, len(sfx), len(sfx) / DUR * 60, VDB))
