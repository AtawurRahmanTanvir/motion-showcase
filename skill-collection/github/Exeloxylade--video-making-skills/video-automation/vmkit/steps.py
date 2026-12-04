"""The video steps, in order. Each step: done(p) -> bool (can skip?), run(p, force) -> None.

  voice   script.json        -> assets/voice.wav + timing.json/js   (Gemini via Automated Lunch Free, or edge-tts)
  data    project.data[]     -> assets/<name>.json/.js              (Yahoo Finance, World Bank)
  photos  project.photos[]   -> assets/<name>.jpg + credits         (image_hunt: sheet to pick, then --pick)
  footage project.footage[]  -> assets/<name>.mp4 + credits         (yt-dlp section -> get_footage --file)
  flags   project.flags[]    -> assets/flag_<cc>.png                (flagcdn.com)
  map     project.map.shots  -> assets/<name>.mp4 + track js        (map-video bake)
  sound   timing duration    -> assets/music.wav (make_audio.py) + soft kit swell/pop/hit + sfx_gains.json (sfx_kit.py)
  build   film.html + timing -> index.html                          (project's build script)
  check   index.html         -> layout / contrast errors            (hyperframes check)
  render  index.html         -> renders/<name>.mp4 + -share.mp4, LUFS
"""
import glob
import json
import os
import shutil
import subprocess
import urllib.request

from . import paths
from .util import StepError, ff, loudness, newer, normalize, py, read_json, run, say, write_json


# ---------------------------------------------------------------- voice
def voice_done(p):
    return newer(p.assets("timing.json"), p.path("script.json")) and os.path.exists(p.assets("voice.wav"))


def voice_run(p, force=False):
    v = p.get("voice") or {"engine": "edge"}
    script = p.path("script.json")
    if not os.path.exists(script):
        raise StepError("script.json is missing")
    if v.get("engine") == "gemini":
        out = p.path("voice_gemini")
        log = p.path("voice_gemini", "run.log")
        os.makedirs(out, exist_ok=True)
        if not os.path.exists(paths.ELECTRON):
            raise StepError(f"Automated Lunch Free not found at {paths.LUNCH} (use voice.engine = edge)")
        args = [paths.ELECTRON, "scripts/voice-script.js", "--script", script, "--out", out]
        if v.get("voice"):
            args += ["--voice", v["voice"]]
        if v.get("style"):
            args += ["--style", v["style"]]
        say(f"Gemini voice ({v.get('voice', 'en-us-enzo')}), one take + Whisper timing ...")
        with open(log, "w", encoding="utf-8") as f:
            subprocess.run(args, cwd=paths.LUNCH, stdout=f, stderr=subprocess.STDOUT, timeout=1800)
        res = [l for l in open(log, encoding="utf-8", errors="replace") if l.startswith("RESULT")]
        if not res or not res[-1].startswith("RESULT ok"):
            raise StepError((res[-1] if res else "voice run gave no RESULT") + f"  (log: {log})")
        normalize(os.path.join(out, "voice.wav"), p.assets("voice.wav"), lufs=v.get("lufs", -14))
        for f in ("timing.json", "timing.js"):
            shutil.copy(os.path.join(out, f), p.assets(f))
    else:
        say("edge-tts voice ...")
        py(os.path.join(paths.TOOLS, "tts.py"), script, "--out", p.assets())
    t = p.timing()
    say(f"voice {t['duration']:.1f} s, {sum(len(s['words']) for s in t['segments'])} words, {len(t['segments'])} segments")


# ---------------------------------------------------------------- data
def data_done(p):
    return all(os.path.exists(p.assets(d["name"] + ".js")) for d in p.get("data", []))


def data_run(p, force=False):
    for d in p.get("data", []):
        if os.path.exists(p.assets(d["name"] + ".js")) and not force:
            continue
        a = [os.path.join(paths.CHARTS, "get_market_data.py"), d.get("source", "yahoo"), "--start", d["start"], "--end", d["end"],
             "--out", p.assets(), "--name", d["name"]]
        if d.get("source", "yahoo") == "yahoo":
            a += ["--tickers", d["tickers"]] + (["--labels", d["labels"]] if d.get("labels") else [])
        else:
            a += ["--country", d["country"], "--indicator", d["indicator"]]
        if d.get("rebase"):
            a += ["--rebase", d["rebase"]]
        if d.get("weekly"):
            a += ["--weekly"]
        out = py(*a)
        for line in out.splitlines():
            if "pts" in line:
                say(line.strip())


# ---------------------------------------------------------------- photos
def photos_done(p):
    return all(os.path.exists(p.assets(ph["name"] + ".jpg")) for ph in p.get("photos", []))


def photos_run(p, force=False):
    hunt = os.path.join(paths.TOOLS, "image_hunt.py")
    waiting = []
    for ph in p.get("photos", []):
        if os.path.exists(p.assets(ph["name"] + ".jpg")) and not force:
            continue
        if ph.get("pick") is None:
            a = [hunt, "--out", p.assets(), "--name", ph["name"]]
            for q in ph.get("q", []):
                a += ["--q", q]
            for c in ph.get("cat", []):
                a += ["--cat", c]
            py(*a)
            waiting.append(ph["name"])
            say(f"{ph['name']}: look at assets/_hunt_{ph['name']}.jpg, then set \"pick\": N in project.json")
        else:
            if not os.path.exists(p.assets(f"_hunt_{ph['name']}.json")):
                raise StepError(f"{ph['name']}: no hunt yet - remove \"pick\" and run photos again")
            out = py(hunt, "--out", p.assets(), "--name", ph["name"], "--pick", ph["pick"])
            say(out.strip().splitlines()[-1][:150])
    if waiting:
        raise StepError("pick these photos first: " + ", ".join(waiting))


# ---------------------------------------------------------------- footage
def footage_done(p):
    return all(os.path.exists(p.assets(f["name"] + ".mp4")) for f in p.get("footage", []))


def footage_run(p, force=False):
    raw = p.path("raw")
    os.makedirs(raw, exist_ok=True)
    for f in p.get("footage", []):
        if os.path.exists(p.assets(f["name"] + ".mp4")) and not force:
            continue
        src = f.get("file")
        if not src:
            src = os.path.join(raw, f["name"] + ".mp4")
            a = ["-m", "yt_dlp", f["url"], "-f", "bv*[height<=720][ext=mp4]/bv*[height<=720]", "--no-playlist",
                 "--quiet", "--no-warnings", "-o", src]
            if f.get("section"):
                a += ["--download-sections", "*" + f["section"], "--force-keyframes-at-cuts"]
            run([__import__("sys").executable, *a], timeout=600)
        a = [os.path.join(paths.TOOLS, "get_footage.py"), "--file", src, "--out", p.assets(), "--name", f["name"]]
        for k in ("start", "dur"):
            if f.get(k) is not None:
                a += ["--" + k, f[k]]
        if f.get("credit"):
            a += ["--credit", f["credit"]]
        py(*a)
        say(f"{f['name']}.mp4  ({f.get('credit', '')})")


# ---------------------------------------------------------------- flags
def flags_done(p):
    return all(os.path.exists(p.assets(f"flag_{c}.png")) for c in p.get("flags", []))


def flags_run(p, force=False):
    for c in p.get("flags", []):
        dst = p.assets(f"flag_{c}.png")
        if os.path.exists(dst) and not force:
            continue
        req = urllib.request.Request(f"https://flagcdn.com/w160/{c}.png", headers={"User-Agent": "vm/1.0"})
        open(dst, "wb").write(urllib.request.urlopen(req, timeout=60).read())
    say(f"{len(p.get('flags', []))} flags")


# ---------------------------------------------------------------- map
def map_done(p):
    m = p.get("map")
    return not m or os.path.exists(p.assets(m.get("name", "map") + ".mp4"))


def map_run(p, force=False):
    m = p.get("map")
    if not m:
        return
    shots = p.path(m["shots"])
    name = read_json(shots)["name"]
    scripts = os.path.join(paths.SKILLS, "map-video", "scripts")
    say("baking the map flight (about 0.4 s per frame) ...")
    run(["node", "bake-map.mjs", shots], cwd=scripts, timeout=3600)
    d = os.path.dirname(shots)
    shutil.copy(os.path.join(d, name + ".mp4"), p.assets(m.get("name", name) + ".mp4"))
    track = open(os.path.join(d, name + "-track.json"), encoding="utf-8").read()
    open(p.assets(m.get("track_js", name + "-track-win.js")), "w", encoding="utf-8").write(
        f"window.{m.get('global', '__INDO_TRACK')} = {track};\n")


# ---------------------------------------------------------------- sound
def sound_done(p):
    return (newer(p.assets("music.wav"), p.assets("timing.json"))
            and newer(p.assets("sfx_gains.json"), p.assets("voice.wav")) and os.path.exists(p.assets("swell_a.wav")))


def sound_run(p, force=False):
    s = p.get("sound") or {}
    t = p.timing()
    dur = (t["duration"] if t else 60) + 3
    py(paths.SOUND, "--out", p.assets(), "--duration", round(dur, 1), "--bpm", s.get("bpm", 92),
       "--mood", s.get("mood", "dark"), "--seed", s.get("seed", 41))
    # soft kit (swell / pop / hit) and each sound's volume measured against THIS voice -> sfx_gains.json
    args = ["--out", p.assets(), "--seed", s.get("seed", 41)]
    if os.path.exists(p.assets("voice.wav")):
        args += ["--voice", p.assets("voice.wav")]
    say(py(paths.SFX, *args).strip())
    say(f"music {dur:.0f} s + soft kit")


# ---------------------------------------------------------------- build
def build_done(p):
    b = p.get("build")
    if not b:
        return True
    return newer(p.path("index.html"), p.path("src", "film.html"), p.path(b), p.assets("timing.json"))


def build_run(p, force=False):
    b = p.get("build")
    if b:
        say(py(p.path(b), cwd=p.dir).strip())


# ---------------------------------------------------------------- check / snapshot / render
def hf(p, *args, timeout=1800):
    return run([paths.NPX, "-y", paths.HYPERFRAMES, *map(str, args)], cwd=p.dir, timeout=timeout)


def check_run(p, force=False):
    out = subprocess.run([paths.NPX, "-y", paths.HYPERFRAMES, "check", "--json"], cwd=p.dir, capture_output=True,
                         text=True, encoding="utf-8", errors="replace").stdout
    try:
        j = json.loads(out[out.index("{"):])
    except Exception:
        raise StepError("check gave no JSON")
    bad = []
    for k in ("lint", "runtime", "layout", "contrast", "audio", "motion", "craft"):
        c = j.get(k) or {}
        for f in c.get("findings", []):
            if f.get("severity") == "error":
                bad.append(f"{k} t={f.get('time', '-')}: [{f.get('code')}] {f.get('message', '')[:90]}")
    if bad:
        for b in bad[:12]:
            say(b, "  ! ")
        say(f"{len(bad)} error(s) - fix or accept, then render")
    else:
        say("check: no errors")


def snapshot_run(p, at=None):
    if not at:
        t = p.timing()
        at = ",".join(f"{(s['start'] + s['end']) / 2:.1f}" for s in t["segments"]) if t else "1,5,10"
    out = hf(p, "snapshot", "--at", at, timeout=900)
    sheets = [l.strip().split(" (")[0] for l in out.splitlines() if "contact-sheet" in l]
    for s in sheets:
        say("sheet: " + s)
    return sheets


def render_run(p, force=False):
    os.makedirs(os.path.dirname(p.render_out), exist_ok=True)
    say("rendering ...")
    out = hf(p, "render", "-o", os.path.relpath(p.render_out, p.dir), "-q", "delivery", timeout=3600)
    for l in out.splitlines():
        if "rendered in" in l:
            say(l.strip())
    ff("-i", p.render_out, "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", p.share_out)
    lufs, tp = loudness(p.share_out)
    if lufs is not None and not (-14.5 <= lufs <= -13.5):      # voice + music + sfx sum up; trim the final mix
        fixed = p.share_out + ".fix.mp4"
        r = subprocess.run([paths.FFMPEG, "-hide_banner", "-i", p.share_out, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                            "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
        import re as _re
        j = json.loads(_re.search(r"\{[^{}]*input_i[^{}]*\}", r.stderr, _re.S).group(0))
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
              f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
        ff("-i", p.share_out, "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", fixed)
        os.replace(fixed, p.share_out)
        say(f"mix was {lufs:.1f} LUFS -> trimmed to -14")
        lufs, tp = loudness(p.share_out)
    mb = os.path.getsize(p.share_out) / 1e6
    say(f"share copy {mb:.1f} MB  |  {lufs:.1f} LUFS, peak {tp:.1f} dBTP  ->  {p.share_out}")
    if lufs is not None and not (-16 <= lufs <= -12.5):
        say("loudness is outside -16..-12.5 LUFS; check the voice level", "  ! ")


STEPS = [  # name, done(), run(), what it makes
    ("voice", voice_done, voice_run, "voice.wav + word timing"),
    ("data", data_done, data_run, "real market data"),
    ("photos", photos_done, photos_run, "photos + credits"),
    ("footage", footage_done, footage_run, "news clips + credits"),
    ("flags", flags_done, flags_run, "flag images"),
    ("map", map_done, map_run, "baked map flight"),
    ("sound", sound_done, sound_run, "music + transition kit"),
    ("build", build_done, build_run, "index.html from src/film.html"),
]
