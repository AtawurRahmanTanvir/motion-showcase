"""A video project = one folder + one project.json that lists everything the film needs.

project.json (every block is optional except name/format):
{
  "name": "indo-crash",
  "format": "finance",                      # finance | stickman | 3d | news | blank2d
  "voice":   {"engine": "gemini", "voice": "en-us-enzo", "lufs": -14},   # or {"engine": "edge"}
  "data":    [{"name": "banks_d", "source": "yahoo", "tickers": "^JKSE,BMRI.JK", "labels": "Index,Mandiri",
               "start": "2024-09-30", "end": "2026-10-31", "rebase": 100, "weekly": false}],
  "photos":  [{"name": "wtc7", "q": ["7 World Trade Center"], "cat": [], "pick": 23}],
  "footage": [{"name": "news_board", "url": "https://www.youtube.com/watch?v=...", "section": "00:00:15-00:00:23",
               "start": 2, "dur": 6, "credit": "Source: Reuters"}],
  "sound":   {"bpm": 92, "mood": "dark", "seed": 41},
  "build":   "build_film.py",               # script that writes index.html from film.html + timing (finance format)
  "render":  {"out": "renders/film.mp4"}
}
"""
import os

from . import paths
from .util import read_json, write_json

FILE = "project.json"


class Project:
    def __init__(self, folder):
        self.dir = os.path.abspath(folder)
        self.cfg = read_json(self.path(FILE))
        if self.cfg is None:
            raise SystemExit(f"no {FILE} in {self.dir} (make one with: vm new <name>)")

    @staticmethod
    def find(name_or_dir):
        """Accept a folder path, or a project name under workspace\\videos."""
        if name_or_dir and os.path.isdir(name_or_dir) and os.path.exists(os.path.join(name_or_dir, FILE)):
            return Project(name_or_dir)
        d = os.path.join(paths.VIDEOS, name_or_dir or "")
        if os.path.exists(os.path.join(d, FILE)):
            return Project(d)
        if os.path.exists(os.path.join(os.getcwd(), FILE)) and not name_or_dir:
            return Project(os.getcwd())
        raise SystemExit(f"project not found: {name_or_dir!r} (looked in {paths.VIDEOS})")

    def path(self, *p):
        return os.path.join(self.dir, *p)

    def assets(self, *p):
        return self.path("assets", *p)

    def get(self, key, default=None):
        return self.cfg.get(key, default)

    def save(self):
        write_json(self.path(FILE), self.cfg)

    @property
    def name(self):
        return self.cfg.get("name") or os.path.basename(self.dir)

    @property
    def render_out(self):
        return self.path((self.cfg.get("render") or {}).get("out", f"renders/{self.name}.mp4"))

    @property
    def share_out(self):
        base, ext = os.path.splitext(self.render_out)
        return base + "-share" + ext

    def timing(self):
        return read_json(self.assets("timing.json"))
