#!/usr/bin/env bash
# Timestamped contact sheets + scene-cut list for a video.
# Usage: bash contact_sheet.sh <video> <out_dir> [fps=1] [tile=4x4]
# Writes <out_dir>/sheet_01.png, sheet_02.png ... and prints probe info and cut times.
set -euo pipefail
VIDEO="$1"; OUT="$2"; FPS="${3:-1}"; TILE="${4:-4x4}"
mkdir -p "$OUT"
rm -f "$OUT"/sheet_*.png

echo "== probe"
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate -of compact "$VIDEO"

FONT="C\\:/Windows/Fonts/arial.ttf"
ffmpeg -v error -i "$VIDEO" -vf "fps=${FPS},scale=480:-1,drawtext=fontfile='${FONT}':text='%{pts\\:hms}':x=5:y=5:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=${TILE}" "$OUT/sheet_%02d.png"
echo "== sheets"
ls "$OUT"/sheet_*.png

echo "== scene cuts (seconds)"
ffmpeg -v info -i "$VIDEO" -vf "select='gt(scene,0.25)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | cut -d: -f2 || true
