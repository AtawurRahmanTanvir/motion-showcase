#!/usr/bin/env python3
"""gem.py - GEM 3D world Shorts, one command per step (Windows, HyperFrames 0.8.222).

  gem new <name> [--style S]    copy a tested template to workspace\\videos\\<name>:
                                  warung = Kopdes look, 35 s;  kolam = lele look (cards, cutaway, night), 2m 16s
  gem voice <name>              script.json -> assets\\voice.wav + timing.json/js   (tts.py; keep "trim": true)
  gem sound <name>              music bed + soft kit + gains measured against the voice
  gem build <name>              src\\film.html -> index.html (build_film.py fills times + sounds from the voice)
  gem snap <name> [--at 1,5,9]  stills -> renders\\_snap*.jpg   LOOK at them before a full render
  gem check <name>              build, then step the film every 0.1 s in headless Edge (no render, ~10 s): reports when
                                something sits at the lens or a truck / wall covers the middle of the shot
  gem render <name>             view check, render -> mix trimmed to -14 LUFS -> renders\\<name>-share.mp4, then the CHECKS:
                                renders\\_watch.jpg (1 frame a second, watch it end to end), motion, sounds, loudness
  gem all <name>                voice, sound, build, render
"""
import argparse
import glob
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

HOME = os.path.expanduser("~")
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS = os.path.dirname(SKILL)
VIDEOS = os.path.join(HOME, ".kiro", "crew", "workspace", "videos")
TTS = os.path.join(SKILLS, "video-automation", "tools", "tts.py")
SFX = os.path.join(SKILLS, "video-automation", "tools", "sfx_kit.py")
PROJ_FILES = os.path.join(SKILLS, "video-automation", "project-files")
AUDIO = os.path.join(SKILLS, "3d-motion-video", "scripts", "make_audio.py")
SFXLAB = os.path.join(SKILLS, "reva", "scripts", "sfx_lab.py")
FF = r"C:\ffmpeg\bin\ffmpeg.exe" if os.path.exists(r"C:\ffmpeg\bin\ffmpeg.exe") else (shutil.which("ffmpeg") or "ffmpeg")
NPX = shutil.which("npx.cmd") or shutil.which("npx") or "npx.cmd"
HF = "hyperframes@0.8.222"
BROWSERS = [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
            os.path.join(os.environ.get("LOCALAPPDATA", ""), "Google", "Chrome", "Application", "chrome.exe")]


def say(msg):
    print("  " + msg, flush=True)


def run(cmd, cwd=None, timeout=3600, ok_codes=(0,)):
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if r.returncode not in ok_codes:
        sys.exit("FAILED: %s\n%s" % (" ".join(map(str, cmd[:3])), (r.stdout + r.stderr)[-1500:]))
    return r.stdout + r.stderr


def proj(name):
    p = os.path.join(VIDEOS, name)
    if not os.path.isdir(p):
        sys.exit("no project %s (make it with: gem new %s)" % (p, name))
    return p


def timing(p):
    return json.load(open(os.path.join(p, "assets", "timing.json"), encoding="utf-8"))


# ------------------------------------------------------------------ steps
def styles():
    return sorted(d for d in os.listdir(os.path.join(SKILL, "templates")) if os.path.isdir(os.path.join(SKILL, "templates", d)))


def new(name, style="warung"):
    p = os.path.join(VIDEOS, name)
    if os.path.exists(p):
        sys.exit("%s exists - pick another name" % p)
    T = os.path.join(SKILL, "templates", style)
    if not os.path.isdir(T):
        sys.exit("no style %s (have: %s)" % (style, ", ".join(styles())))
    for d in ("src", "assets", "renders", os.path.join("lib", "fonts")):
        os.makedirs(os.path.join(p, d))
    shutil.copy(os.path.join(T, "film.html"), os.path.join(p, "src", "film.html"))
    for f in ("build_film.py", "script.json", "story.json", "gem.json"):
        if os.path.exists(os.path.join(T, f)):
            shutil.copy(os.path.join(T, f), os.path.join(p, f))
    for f in glob.glob(os.path.join(SKILL, "lib", "*.js")):
        shutil.copy(f, os.path.join(p, "lib", os.path.basename(f)))
    for f in glob.glob(os.path.join(SKILL, "fonts", "*.woff2")):
        shutil.copy(f, os.path.join(p, "lib", "fonts"))
    for f in ("hyperframes.json", "package.json", "meta.json"):
        shutil.copy(os.path.join(PROJ_FILES, f), os.path.join(p, f))
    m = json.load(open(os.path.join(p, "meta.json"), encoding="utf-8"))
    m.update({"id": name, "name": name})
    json.dump(m, open(os.path.join(p, "meta.json"), "w", encoding="utf-8"), indent=2)
    say("created %s from the %s template" % (p, style))
    if style == "kolam":
        say("next: edit script.json (your words), gem voice, then story.json (cam keys, cards, tags on word cues), then: gem all %s" % name)
    else:
        say("next: edit script.json (your words), then src\\film.html (KEYS, TAGS, titles), then: gem all %s" % name)


def voice(name):
    p = proj(name)
    out = run([sys.executable, TTS, "script.json", "--out", "assets"], cwd=p, timeout=900)
    say(out.strip().splitlines()[-1])


def sound(name):
    p = proj(name)
    dur = timing(p)["duration"] + 0.6
    run([sys.executable, AUDIO, "--out", "assets", "--duration", "%.1f" % dur, "--bpm", "112", "--mood", "bright", "--seed", "21"], cwd=p)
    out = run([sys.executable, SFX, "--out", "assets", "--voice", os.path.join("assets", "voice.wav")], cwd=p)
    say("music %.0f s + soft kit (%s)" % (dur, out.strip().split("|")[-1].strip()[:60]))


def build(name):
    p = proj(name)
    say(run([sys.executable, "build_film.py"], cwd=p).strip().splitlines()[-1])


def snap(name, at=None):
    p = proj(name)
    if not at:
        at = ",".join("%.1f" % ((s["start"] + s["end"]) / 2) for s in timing(p)["segments"][:9])
    for old in glob.glob(os.path.join(p, "renders", "_snap*.jpg")):
        os.remove(old)                                   # no stale sheets from an earlier snap
    run([NPX, "-y", HF, "snapshot", "--at", at], cwd=p, timeout=1800, ok_codes=(0, 1))
    newest = max(glob.glob(os.path.join(p, ".hyperframes", "artifacts", "snapshots", "*")), key=os.path.getmtime)
    for i, f in enumerate(sorted(glob.glob(os.path.join(newest, "contact-sheet*.jpg")))):
        dst = os.path.join(p, "renders", "_snap%d.jpg" % (i + 1))
        shutil.copy(f, dst)
        say("sheet: " + dst)


def browser():
    for b in BROWSERS + [shutil.which("msedge") or "", shutil.which("chrome") or ""]:
        if b and os.path.exists(b):
            return b
    return None


def view(name):
    """W3.check in headless Edge/Chrome: no GL, no render. Returns the result dict, or None if no browser."""
    p = proj(name)
    build(name)
    exe = browser()
    if not exe:
        say("view check skipped: no Edge or Chrome found")
        return None
    url = "file:///" + os.path.join(p, "index.html").replace("\\", "/") + "?gemcheck"
    prof = tempfile.mkdtemp(prefix="gemcheck-")
    try:
        r = subprocess.run([exe, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions",
                            "--user-data-dir=" + prof, "--virtual-time-budget=60000", "--dump-dom", url],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r'<pre id="gemcheck">(.*?)</pre>', r.stdout, re.S)
    if not m:
        sys.exit("view check got no result. Does src\\film.html end with W3.check(renderAt, DUR)?\n" + (r.stderr or "")[-800:])
    res = json.loads(html.unescape(m.group(1)))
    json.dump(res, open(os.path.join(p, "renders", "_view.json"), "w", encoding="utf-8"))
    say("view check: %d frames in %.1f s (every frame: renders\\_view.json)" % (res["frames"], res["ms"] / 1000.0))
    for b in res["bad"]:
        why = {"lens": "%s %.1f from the lens" % (b["what"], b["lens"]),
               "cover": "%s covers %d%% of the middle" % (b["what"], 100 * b["cover"]),
               "sweep": "%s slides across %d%% of the middle (%.1f rad/s)" % (b["what"], 100 * b["wipe"], b["slide"])}[b["kind"]]
        say("BAD  %5.1f-%5.1f s  %s" % (b["from"], b["to"], why))
    if res["ok"]:
        say("view clear: nothing at the lens, nothing covering the shot")
    return res


STYLE_REF = {   # measured with REVA: change per 0.1 s (median) of the reference camera
    "warung": {"motion": [7, 14], "motion_ref": "Kopdes ref 8.9"},
    "kolam": {"motion": [1.5, 9], "motion_ref": "lele ref 2.1, slow"},
}


def refs(p):
    """check ranges for this project: gem.json {"style": "kolam"} picks the reference it was built from"""
    g = {}
    if os.path.exists(os.path.join(p, "gem.json")):
        g = json.load(open(os.path.join(p, "gem.json"), encoding="utf-8"))
    r = dict(STYLE_REF.get(g.get("style", "warung"), STYLE_REF["warung"]))
    r.update({k: g[k] for k in ("motion", "motion_ref") if k in g})
    return r


def motion(video):
    import numpy as np
    r = subprocess.run([FF, "-v", "error", "-i", video, "-vf", "fps=10,scale=108:192,format=gray", "-f", "rawvideo", "-"], capture_output=True)
    f = np.frombuffer(r.stdout, np.uint8).reshape(-1, 192, 108).astype(np.float32)[:, 50:150, :]   # the world band, not header/captions
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    sec = d[: len(d) // 10 * 10].reshape(-1, 10).mean(axis=1)
    run_, best = 0, 0
    for s in sec < 0.6:
        run_ = run_ + 1 if s else 0
        best = max(best, run_)
    return float(np.median(d)), 100.0 * float((sec >= 0.6).mean()), best


def render(name):
    p = proj(name)
    raw, share = os.path.join("renders", name + ".mp4"), os.path.join(p, "renders", name + "-share.mp4")
    vc = view(name)
    say("rendering ...")
    out = run([NPX, "-y", HF, "render", "-o", raw, "-q", "delivery"], cwd=p, timeout=3600)
    say(next((l.strip() for l in out.splitlines() if "rendered in" in l), "rendered"))
    m = run([FF, "-hide_banner", "-i", os.path.join(p, raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    j = json.loads(re.search(r"\{[^{}]*input_i[^{}]*\}", m, re.S).group(0))
    af = ("loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true"
          % (j["input_i"], j["input_tp"], j["input_lra"], j["input_thresh"], j["target_offset"]))
    run([FF, "-v", "error", "-y", "-i", os.path.join(p, raw), "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
         "-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", share])
    # ---- checks
    e = run([FF, "-hide_banner", "-i", share, "-af", "ebur128=peak=true", "-f", "null", "-"])
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    dur = timing(p)["duration"]
    rows = int(dur // 12) + 1
    watch = os.path.join(p, "renders", "_watch.jpg")
    run([FF, "-v", "error", "-y", "-i", share, "-vf", "fps=1,scale=180:320,tile=12x%d:padding=4:color=0x222222" % rows, "-frames:v", "1", watch])
    med, moving, still = motion(share)
    per_min = None                                       # needs the reva skill (Branch 2) for sfx_lab.py
    if os.path.exists(SFXLAB):
        ev = run([sys.executable, SFXLAB, "events", share, "--start", "0", "--dur", "%.0f" % dur], ok_codes=(0, 1))
        hit = re.search(r"=\s*([\d.]+) per minute", ev)
        per_min = float(hit.group(1)) if hit else 0.0
    ref = refs(p)
    m0, m1 = ref["motion"]
    checks = [("loudness -14 LUFS +-0.5", "%.1f" % lufs, abs(lufs + 14) <= 0.5), ("true peak <= -1 dBTP", "%.1f" % peak, peak <= -1),
              ("camera moving >= 95% of seconds (ref 98-100%)", "%.0f%%" % moving, moving >= 95), ("longest still <= 1 s", "%d s" % still, still <= 1),
              ("motion per 0.1 s %g-%g (%s)" % (m0, m1, ref["motion_ref"]), "%.1f" % med, m0 <= med <= m1),
              ("sounds 50-90 a minute (ref 76-77)", "%.0f" % per_min if per_min is not None else "skipped (install reva)",
               per_min is None or 50 <= per_min <= 90)]
    if vc is not None:
        checks.append(("view clear (nothing at the lens or over the shot)", "%d bad" % len(vc["bad"]) +
                       "".join(" %.1f-%.1f s" % (b["from"], b["to"]) for b in vc["bad"][:3]), vc["ok"]))
    print("\n  CHECKS  %s" % share)
    for k, v, good in checks:
        print("  %-5s %-48s %s" % ("PASS" if good else "FAIL", k, v))
    print("  LOOK  watch %s end to end: numbers in captions, tags in frame, one title at a time" % watch)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["new", "voice", "sound", "build", "check", "snap", "render", "all"])
    ap.add_argument("name")
    ap.add_argument("--at", help="snap: seconds, comma separated")
    ap.add_argument("--style", default="warung", help="new: warung (Kopdes look, ink outline, fast camera) or kolam (lele look, cards, shadows, slow camera)")
    a = ap.parse_args()
    if a.cmd == "all":
        for f in (voice, sound, build, render):
            print("== " + f.__name__)
            f(a.name)
    elif a.cmd == "snap":
        snap(a.name, a.at)
    elif a.cmd == "new":
        new(a.name, a.style)
    elif a.cmd == "check":
        vc = view(a.name)
        sys.exit(0 if vc is None or vc["ok"] else 1)
    else:
        {"new": new, "voice": voice, "sound": sound, "build": build, "render": render}[a.cmd](a.name)


if __name__ == "__main__":
    main()
