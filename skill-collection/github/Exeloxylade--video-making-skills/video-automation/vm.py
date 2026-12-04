#!/usr/bin/env python3
"""vm - Branch 1 (Video Making) in one command.

  vm new <name> --from <project>     start a project by copying a working one (recommended)
  vm status <project>                what is done, what is next
  vm all <project> [--render]        run every step that is not done yet, then check (and render)
  vm <step> <project> [--force]      one step: voice | data | photos | footage | flags | map | sound | build
  vm check <project>                 layout / contrast errors only
  vm snap <project> [--at 1,5,9]     contact sheets (default: middle of every voice segment)
  vm render <project>                render + share copy + loudness
  vm review <project>                check the film against QUALITY.md (exit 1 if a MUST fails)
  vm list                            all projects that have a project.json

<project> = a folder name under workspace\\videos, or a folder path. Settings live in project.json.
"""
import argparse
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vmkit import paths, review, steps  # noqa: E402
from vmkit.project import FILE, Project  # noqa: E402
from vmkit.util import StepError, Timer, say  # noqa: E402

COPY_FROM = ["project.json", "script.json", "src/film.html", "index.html", "build_film.py", "hyperframes.json", "package.json"]
KEEP_ASSETS = ("flag_", ".ttf")  # reusable assets copied by `vm new --from`


def cmd_new(a):
    dst = os.path.join(paths.VIDEOS, a.name)
    if os.path.exists(os.path.join(dst, FILE)):
        raise SystemExit(f"exists: {dst}")
    src = Project.find(a.src)
    os.makedirs(os.path.join(dst, "assets"), exist_ok=True)
    os.makedirs(os.path.join(dst, "renders"), exist_ok=True)
    for f in COPY_FROM:
        if os.path.exists(src.path(f)):
            os.makedirs(os.path.dirname(os.path.join(dst, f)), exist_ok=True)
            shutil.copy(src.path(f), os.path.join(dst, f))
    if os.path.isdir(src.path("lib")):
        shutil.copytree(src.path("lib"), os.path.join(dst, "lib"), dirs_exist_ok=True)
    for f in os.listdir(src.assets()):
        if f.startswith(KEEP_ASSETS) or f.endswith(KEEP_ASSETS):
            shutil.copy(src.assets(f), os.path.join(dst, "assets", f))
    p = Project(dst)
    p.cfg["name"] = a.name
    p.cfg["render"] = {"out": f"renders/{a.name}.mp4"}
    for ph in p.cfg.get("photos", []):
        ph.pop("pick", None)               # new story -> pick new photos by eye
    p.save()
    open(os.path.join(dst, "meta.json"), "w").write('{"id":"%s","name":"%s"}' % (a.name, a.name))
    say(f"created {dst} from {src.name}")
    say("next: edit script.json (and the data/photos/footage lists in project.json), then: vm all " + a.name)


def cmd_status(a):
    p = Project.find(a.project)
    say(f"{p.name}  ({p.get('format', '?')})  {p.dir}", "")
    nxt = None
    for name, done, _, what in steps.STEPS:
        ok = done(p)
        nxt = nxt or (None if ok else name)
        say(f"{'done' if ok else 'todo'}  {name:8} {what}")
    r = os.path.exists(p.share_out)
    say(f"{'done' if r else 'todo'}  {'render':8} {os.path.relpath(p.share_out, p.dir)}")
    say(f"next: vm {nxt or ('render' if not r else 'snap')} {p.name}", "")


def run_step(p, name, force):
    for n, done, fn, what in steps.STEPS:
        if n == name:
            if done(p) and not force:
                say(f"skip  {n:8} (done)")
                return
            with Timer() as tm:
                say(f"run   {n:8} {what}", "")
                fn(p, force)
            say(f"ok    {n:8} {tm.s:.0f} s")
            return
    raise SystemExit(f"unknown step {name}")


def cmd_all(a):
    p = Project.find(a.project)
    for n, *_ in steps.STEPS:
        run_step(p, n, a.force)
    steps.check_run(p)
    if a.render:
        steps.render_run(p)
    else:
        say(f"ready. look first: vm snap {p.name}   then: vm render {p.name}", "")


def cmd_list(a):
    if not os.path.isdir(paths.VIDEOS):
        return
    for d in sorted(os.listdir(paths.VIDEOS)):
        if os.path.exists(os.path.join(paths.VIDEOS, d, FILE)):
            p = Project(os.path.join(paths.VIDEOS, d))
            say(f"{d:28} {p.get('format', '?'):9} {'rendered' if os.path.exists(p.share_out) else ''}")


def main():
    ap = argparse.ArgumentParser(prog="vm", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("new"); s.add_argument("name"); s.add_argument("--from", dest="src", required=True)
    sub.add_parser("list")
    for c in ("status", "check", "render", "review"):
        sub.add_parser(c).add_argument("project", nargs="?")
    s = sub.add_parser("all"); s.add_argument("project", nargs="?"); s.add_argument("--render", action="store_true"); s.add_argument("--force", action="store_true")
    s = sub.add_parser("snap"); s.add_argument("project", nargs="?"); s.add_argument("--at")
    for n, *_ in steps.STEPS:
        s = sub.add_parser(n); s.add_argument("project", nargs="?"); s.add_argument("--force", action="store_true")
    a = ap.parse_args()
    try:
        if a.cmd == "new": cmd_new(a)
        elif a.cmd == "list": cmd_list(a)
        elif a.cmd == "status": cmd_status(a)
        elif a.cmd == "all": cmd_all(a)
        elif a.cmd == "check": steps.check_run(Project.find(a.project))
        elif a.cmd == "snap": steps.snapshot_run(Project.find(a.project), a.at)
        elif a.cmd == "render": steps.render_run(Project.find(a.project))
        elif a.cmd == "review": sys.exit(1 if review.run(Project.find(a.project)) else 0)
        else: run_step(Project.find(a.project), a.cmd, a.force)
    except StepError as e:
        say(str(e), "FAIL ")
        sys.exit(2)


if __name__ == "__main__":
    main()
