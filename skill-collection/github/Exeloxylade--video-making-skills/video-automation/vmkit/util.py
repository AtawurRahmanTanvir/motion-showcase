"""Small helpers shared by every step: run a command, read/write JSON, print a step line."""
import json
import os
import re
import subprocess
import sys
import time

from . import paths


class StepError(Exception):
    """A step failed in a way the user should read (not a crash)."""


def say(msg, kind="  "):
    print(f"{kind}{msg}", flush=True)


def run(cmd, cwd=None, quiet=True, timeout=None):
    """Run a command; return stdout. Raise StepError with the tail of the output if it fails."""
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if r.returncode != 0:
        tail = (r.stdout[-1200:] + "\n" + r.stderr[-1200:]).strip()
        raise StepError(f"{os.path.basename(str(cmd[0]))} failed:\n{tail}")
    if not quiet and r.stdout.strip():
        print(r.stdout.rstrip())
    return r.stdout


def py(script, *args, cwd=None, quiet=True, timeout=None):
    return run([sys.executable, script, *map(str, args)], cwd=cwd, quiet=quiet, timeout=timeout)


def ff(*args):
    return run([paths.FFMPEG, "-hide_banner", "-v", "error", "-y", *map(str, args)])


def loudness(path):
    """Integrated loudness (LUFS) and true peak (dBTP) of a file, via ffmpeg loudnorm."""
    r = subprocess.run([paths.FFMPEG, "-hide_banner", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.search(r"\{[^{}]*input_i[^{}]*\}", r.stderr, re.S)
    if not m:
        return None, None
    j = json.loads(m.group(0))
    return float(j["input_i"]), float(j["input_tp"])


def normalize(src, dst, lufs=-14.0, tp=-1.5):
    """Two-pass loudnorm (one pass undershoots ~2 dB on speech)."""
    r = subprocess.run([paths.FFMPEG, "-hide_banner", "-i", src, "-af", f"loudnorm=I={lufs}:TP={tp}:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    j = json.loads(re.search(r"\{[^{}]*input_i[^{}]*\}", r.stderr, re.S).group(0))
    af = (f"loudnorm=I={lufs}:TP={tp}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000")
    ff("-i", src, "-af", af, "-ac", "1", "-c:a", "pcm_s16le", dst)


def read_json(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)


def write_json(path, data):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def newer(target, *sources):
    """True if target exists and is newer than every existing source (step can be skipped)."""
    if not os.path.exists(target):
        return False
    t = os.path.getmtime(target)
    return all(not os.path.exists(s) or os.path.getmtime(s) <= t for s in sources)


class Timer:
    def __enter__(self):
        self.t = time.time(); return self

    def __exit__(self, *a):
        self.s = time.time() - self.t
