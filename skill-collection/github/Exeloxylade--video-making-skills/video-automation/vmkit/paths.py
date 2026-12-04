"""All machine paths in one place. Change them here, nowhere else."""
import os
import shutil

HOME = os.path.expanduser("~")
SKILLS = os.path.join(HOME, ".kiro", "crew", "skills")
WORKSPACE = os.path.join(HOME, ".kiro", "crew", "workspace")
VIDEOS = os.path.join(WORKSPACE, "videos")

TOOLS = os.path.join(SKILLS, "video-automation", "tools")          # shared Branch 1 tools
FINANCE = os.path.join(SKILLS, "tscs-finance-explainer")            # finance/news documentary format
CHARTS = os.path.join(SKILLS, "finance-charts", "scripts")          # real data + D3 charts
SOUND = os.path.join(SKILLS, "3d-motion-video", "scripts", "make_audio.py")   # music bed
SFX = os.path.join(TOOLS, "sfx_kit.py")                                          # soft transition kit + gains
REVA = os.path.join(SKILLS, "reva", "scripts")                      # Branch 2 tools

FFMPEG = r"C:\ffmpeg\bin\ffmpeg.exe" if os.path.exists(r"C:\ffmpeg\bin\ffmpeg.exe") else (shutil.which("ffmpeg") or "ffmpeg")
FFPROBE = r"C:\ffmpeg\bin\ffprobe.exe" if os.path.exists(r"C:\ffmpeg\bin\ffprobe.exe") else (shutil.which("ffprobe") or "ffprobe")
NPX = shutil.which("npx.cmd") or shutil.which("npx") or "npx.cmd"
HYPERFRAMES = "hyperframes@0.8.222"

# Gemini voice lives in the user's Automated Lunch Free app (saved keys, Whisper model)
LUNCH = r"C:\Users\Ahmad\OneDrive\Documents\A AGENTIC AI WORKS\Agentic AI\Automated Lunch Free"
ELECTRON = os.path.join(LUNCH, "node_modules", "electron", "dist", "electron.exe")
