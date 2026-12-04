#!/usr/bin/env python3
"""build_film.py - src/film.html (voice cues) -> index.html (seconds) for the 3D world Short.

Fills __DUR__ and <!--SFX--> from assets/timing.json. Sounds follow the reference Shorts
(measured with reva sfx_lab events on two Davin Azhar Shorts): about 77 sounds a minute, warm and
low (pops ~280-290 Hz, 20-40 ms rise, ~80 ms tail), only 7-12 dB under the voice.
Volumes are measured against THIS voice (sfx_kit.gain_for), never typed by hand.
Re-run after every new voice take:  python build_film.py
"""
import json
import os
import re
import sys
import wave

sys.path.insert(0, os.path.join(os.path.expanduser("~"), ".kiro", "crew", "skills", "video-automation", "tools"))   # sfx_kit
import sfx_kit as K  # noqa: E402

T = json.load(open("assets/timing.json", encoding="utf-8"))
SEG = {s["id"]: s for s in T["segments"]}
DUR = round(T["duration"], 2)


def S(sid):
    return SEG[sid]["start"]


def W(sid, word):
    k = re.sub(r"[^a-z0-9]", "", word.lower())
    for w in SEG[sid]["words"]:
        if re.sub(r"[^a-z0-9]", "", w["w"].lower()) == k:
            return w["start"]
    return S(sid)


def darker(st, cut):
    """low-pass both channels, then back to the kit's peak level"""
    for c in range(2):
        st[:, c] = K.lp(st[:, c], cut)
    return K.norm(st, -14)


# warm low pops and dark short swells: the soft kit measured 434 Hz pops / 402 Hz swells in this film,
# the reference Shorts 278-291 Hz pops (20-40 ms rise) and 182-202 Hz swells (120-140 ms rise)
for name, f0, seed in [("pop_lo_a", 220, 51), ("pop_lo_b", 250, 52)]:
    K.write(os.path.join("assets", name + ".wav"), darker(K.pop(seed, f0, 0.22), 900))
for name, seed, ln, pk, tail in [("swell_lo_a", 61, 0.62, 0.14, 0.16), ("swell_lo_b", 62, 0.7, 0.13, 0.16), ("swell_lo_long", 63, 1.1, 0.3, 0.24)]:
    K.write(os.path.join("assets", name + ".wav"), K.swell(seed, ln, pk, 170, 650, tail=tail))

VDB = K.voice_level("assets/voice.wav")
TARGET = {"pop_lo": -9.5, "swell": -11, "swell_long": -11, "hit": -12}   # dB under the voice (reference: pops -7..-10)


def kind(name):
    return "swell_long" if name == "swell_long" else ("pop_lo" if name.startswith("pop_lo") else name.split("_")[0])


def seconds(name):
    with wave.open(os.path.join("assets", name + ".wav")) as w:
        return w.getnframes() / w.getframerate()


sfx = []


def add(name, at):
    g = K.gain_for(os.path.join("assets", name + ".wav"), VDB, TARGET[kind(name)])
    sfx.append('<audio id="x%d" class="clip" src="assets/%s.wav" data-start="%.2f" data-duration="%.2f" data-volume="%.3f"></audio>'
               % (len(sfx), name, max(0.05, at), seconds(name), g))


# camera moves: a swell just before the move is fastest (keys match CAMERA in src/film.html)
for name, at in [("swell_lo_a", S("trucks") + 0.15), ("swell_lo_b", W("trucks", "depannya") + 0.45), ("swell_lo_a", W("modal", "juta") + 0.5),
                 ("swell_lo_long", W("land", "nol") + 0.2), ("swell_lo_b", S("inside") - 0.3), ("swell_lo_long", W("inside", "gorengan") + 0.35),
                 ("swell_lo_long", W("far", "harga") + 0.1), ("swell_lo_a", W("bep", "60") + 0.4), ("swell_lo_b", W("month", "3") + 0.5),
                 ("swell_lo_a", W("night", "24") + 0.6), ("swell_lo_long", W("twist", "kertas") + 0.5)]:
    add(name, at)
# pops: every tag, title, the pill, card rows, ring and route finished (reference: ~1 sound a second)
for i, at in enumerate([W("hook", "sepi") - 0.05, W("trucks", "ratusan"), S("strat") - 0.05, W("land", "Tanahnya"), W("land", "sendiri") + 0.3,
                        W("land", "sewanya"), S("stop") - 0.05, W("stop", "pasti"), W("inside", "nasi"), W("inside", "ditawari"), S("far") - 0.05,
                        W("far", "kilometer") + 0.3, W("far", "perang"), S("bep") - 0.15, W("bep", "5"), W("bep", "60"), W("month", "9"),
                        W("month", "modal"), S("night") - 0.05, S("twist") - 0.05, W("end", "lintasnya")]):
    add("pop_lo_" + "ab"[i % 2], at)
# hits: a big number lands, the truck stops, the bars pass the line, the world turns to paper
for at in [W("modal", "20"), W("land", "nol"), W("stop", "berhenti") + 0.2, W("far", "30"), W("month", "3"), W("twist", "kertas")]:
    add("hit", at)

h = open("src/film.html", encoding="utf-8").read()     # kept out of the root: HyperFrames treats every root .html as a film
h = h.replace("__DUR__", str(DUR)).replace("<!--SFX-->", "\n  ".join(sfx))
open("index.html", "w", encoding="utf-8").write(h)
print("index.html: %.2f s, %d sounds, voice %.1f dBFS" % (DUR, len(sfx), VDB))
