"""vm review - check a film against QUALITY.md. Reads the code (src/film.html, project.json,
timing) and MEASURES the rendered video. Prints PASS / FAIL / LOOK per rule; FAIL on any MUST
means the film is not done. Writes review.json next to project.json.

What is measured from the render:
  motion     frame-to-frame change at 4 fps, captions and source line cropped out:
             longest still stretch (MUST <= 4 s) and share of seconds with change
  loudness   integrated LUFS (-15..-13) and true peak (<= -1 dBTP)
What is read from the code:
  must-have elements (map, footage, document, charts, counters, slate, captions, sources, voice, sound kit)
  scenes without a real visual, title share, transition kinds, scene-length rhythm
What still needs eyes (LOOK): words on screen, simultaneous arrivals, photo quality, facts vs data.
"""
import glob
import json
import os
import re
import statistics
import subprocess

from . import paths
from .util import ff, loudness, read_json, say, write_json

STILL_DIFF = 0.6      # mean abs pixel change (0-255) below this = nothing moved
CROP_H = 880          # ignore captions (bottom ~92-182 px) and the source line


def _motion(video, fps=4):
    from PIL import Image, ImageChops, ImageStat
    tmp = os.path.join(os.path.dirname(video), "_review_frames")
    os.makedirs(tmp, exist_ok=True)
    for f in glob.glob(os.path.join(tmp, "*.png")):
        os.remove(f)
    ff("-i", video, "-vf", f"fps={fps},crop=1920:{CROP_H}:0:0,scale=320:-2,format=gray", os.path.join(tmp, "f%05d.png"))
    files = sorted(glob.glob(os.path.join(tmp, "*.png")))
    # a frame "moved" if it differs from the frame 0.25 s before (cuts, pops) OR from the frame 1 s
    # before (slow camera push / drift - too slow to see between neighbours, but plain to an eye)
    ims = [Image.open(f) for f in files]
    diffs = []
    for i in range(1, len(ims)):
        near = ImageStat.Stat(ImageChops.difference(ims[i], ims[i - 1])).mean[0]
        far = ImageStat.Stat(ImageChops.difference(ims[i], ims[max(0, i - fps)])).mean[0] / 2.0
        diffs.append(max(near, far))
    for im in ims:
        im.close()
    for f in files:
        os.remove(f)
    os.rmdir(tmp)
    still_runs, run, start, longest = [], 0, 0, (0.0, 0.0)
    for i, d in enumerate(diffs + [99]):
        if d < STILL_DIFF:
            if run == 0:
                start = i
            run += 1
        elif run:
            secs = run / fps
            if secs > 2:
                still_runs.append((round(start / fps, 1), round(secs, 1)))
            if secs > longest[1]:
                longest = (round(start / fps, 1), secs)
            run = 0
    per_sec = [max(diffs[i:i + fps]) if diffs[i:i + fps] else 0 for i in range(0, len(diffs), fps)]
    moving = sum(1 for d in per_sec if d >= STILL_DIFF) / max(1, len(per_sec))
    return {"longest_still_s": round(longest[1], 2), "longest_still_at": longest[0],
            "still_runs_over_2s": still_runs[:12], "seconds_with_change": round(100 * moving, 1)}


def _scenes(html):
    """[(id, chunk)] for every <div class="scene" id="...">"""
    body = html.split("<script>")[0]               # markup only, not the scene code
    parts = re.split(r'(?=<div class="scene" id=")', body)
    out = []
    for p in parts[1:]:
        m = re.match(r'<div class="scene" id="([^"]+)"', p)
        out.append((m.group(1), p.split('<div id="brand"')[0]))
    return out


def review(p):
    film = p.path("src", "film.html")
    html = open(film if os.path.exists(film) else p.path("index.html"), encoding="utf-8").read()
    idx = open(p.path("index.html"), encoding="utf-8").read() if os.path.exists(p.path("index.html")) else ""
    T = p.timing() or {"segments": [], "duration": 0}
    rows = []                                   # (level, rule, value, ok)

    def add(level, rule, value, ok):
        rows.append({"level": level, "rule": rule, "value": value, "ok": ok})

    # ---- must-have elements
    add("MUST", "animated map opener", "map in project.json" if p.get("map") else "none", bool(p.get("map")))
    nf = len(p.get("footage", []))
    add("MUST", "real news footage >= 2", nf, nf >= 2)
    ndoc = len(re.findall(r'class="doc"|id="docview"', html))
    add("MUST", "real document >= 1", ndoc, ndoc >= 1)
    ncharts = len(re.findall(r"FC\.(line|area|bars|stack|gauge|donut)\(", html))
    add("MUST", "real-data charts >= 3", ncharts, ncharts >= 3)
    ncount = len(re.findall(r'\bcount\("', html))
    add("MUST", "counting numbers >= 4", ncount, ncount >= 4)
    nslate = len(re.findall(r'class="slate"', html))
    add("MUST", "chapter slate >= 1", nslate, nslate >= 1)
    add("MUST", "captions", "yes" if "TSCS.captions" in html else "no", "TSCS.captions" in html)
    nsrc = len(re.findall(r"\[S\(\"|\[0, |\[MAP_END", html))
    add("MUST", "source line table", f"{nsrc} entries", nsrc >= 5)
    eng = (T.get("engine") or "edge")
    add("MUST", "voice with feeling (gemini)", eng, eng == "gemini")
    old = [k for k in ("swish_", "whoosh_", "tick.wav", "thud.wav") if k in idx]
    add("MUST", "soft sound kit (swell/pop/hit, no swish/whoosh/tick/thud)", ", ".join(old) or ("soft" if "swell_" in idx else "none"),
        "swell_" in idx and not old)
    nsw = len(re.findall(r'src="assets/swell_[abc]\.wav"', idx))
    ncut = len(re.findall(r'\bscene\("s_\w+"', html))
    add("SHOULD", "swells on 40-75% of scene changes (not every cut)", f"{nsw} of {ncut}", ncut and 0.4 <= nsw / ncut <= 0.75)
    nft = len(set(re.findall(r'\bft\("(ft_\w+)"', html)))
    add("MUST", "full-bleed real footage scenes >= 2", nft, nft >= 2)

    # ---- every scene has a real visual
    sc = _scenes(html)
    chart_scenes = set(re.findall(r'scene\("(s_\w+)"[^\n]*G\.\w+\.setAttribute', html))
    bg_segs = set(re.findall(r'\b(?:bg|ft)\("(?:bg|ft)_\w+", t, S\("(\w+)"\)', html))   # background photo or full-bleed footage
    scene_seg = dict(re.findall(r'scene\("(s_\w+)", t, S\("(\w+)"\)', html))
    bare = []
    for sid, chunk in sc:
        real = ("<img" in chunk or "<video" in chunk or sid in chart_scenes or scene_seg.get(sid) in bg_segs
                or 'class="slate"' in chunk or sid == "s_hook")
        if not real:
            bare.append(sid)
    add("MUST", "every scene has a real photo/clip/doc/map/chart", ", ".join(bare) or "all", not bare)

    # ---- not a slideshow (from code)
    with_title = sum(1 for _, c in sc if 'class="ttl' in c)
    share = round(100 * with_title / max(1, len(sc)))
    add("SHOULD", "titles on < 50% of scenes", f"{share}% ({with_title}/{len(sc)})", share < 50)
    kinds = [k for k, pat in [("slide", r"\bscene\("), ("wipe", r'class="wipe"'), ("zoom-through", r"\bzoomThrough\("),
                              ("push", r"\bpushThrough\("), ("match", r"\bmatchCut\(")] if re.search(pat, html)]
    add("SHOULD", ">= 3 kinds of transition", ", ".join(kinds), len(kinds) >= 3)
    lens = [s["end"] - s["start"] for s in T["segments"]]
    sd = round(statistics.pstdev(lens), 1) if len(lens) > 2 else 0
    add("SHOULD", "scene rhythm varies (std dev > 2 s)", f"{sd} s", sd > 2)
    # chart / text scenes need their own slow camera push; photo scenes get it from card() / bg()
    pushed = set(re.findall(r'camPush\("(s_\w+)"', html))
    no_cam = sorted(s for s in chart_scenes if s not in pushed)
    add("SHOULD", "chart scenes have a slow camera push", ", ".join(no_cam) or "all", not no_cam)

    # ---- measured from the render
    video = p.share_out if os.path.exists(p.share_out) else p.render_out
    if os.path.exists(video):
        m = _motion(video)
        add("MUST", "nothing still > 4 s", f"longest {m['longest_still_s']} s at {m['longest_still_at']} s", m["longest_still_s"] <= 4)
        add("SHOULD", "change in >= 85% of seconds (reference: 81%)", f"{m['seconds_with_change']}%", m["seconds_with_change"] >= 85)
        lufs, tp = loudness(video)
        add("MUST", "loudness -15..-13 LUFS", f"{lufs:.1f}", lufs is not None and -15.0 <= lufs <= -13.0)
        add("MUST", "true peak <= -1 dBTP", f"{tp:.1f}", tp is not None and tp <= -1.0)
        rows[-1]["motion"] = m
    else:
        add("MUST", "rendered video to measure", "none - run vm render first", False)

    # ---- needs eyes
    for r in ["< 14 words on screen outside chart labels (vm snap)", "no more than 2 items arrive in the same 0.3 s",
              "photos are recent, sharp, the real subject", "every spoken number matches assets/*.json",
              "captions clear of charts and footage text", "one element carried across each part cut"]:
        add("LOOK", r, "check snapshots", None)
    return rows


def run(p):
    say(f"review {p.name} against QUALITY.md", "")
    rows = review(p)
    must_fail = 0
    for r in rows:
        tag = "LOOK" if r["ok"] is None else ("PASS" if r["ok"] else "FAIL")
        if tag == "FAIL" and r["level"] == "MUST":
            must_fail += 1
        say(f"{tag:4}  {r['level']:6} {r['rule']:52} {r['value']}")
    write_json(p.path("review.json"), rows)
    fails = sum(1 for r in rows if r["ok"] is False)
    say(f"{must_fail} MUST fail(s), {fails} fail(s) total -> {'NOT DONE' if must_fail else 'passes the MUST rules'}", "")
    return must_fail
