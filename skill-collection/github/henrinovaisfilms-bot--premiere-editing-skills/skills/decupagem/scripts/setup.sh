#!/bin/sh
set -eu
S=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
V="$S/../.venv"
if [ ! -x "$V/bin/python" ]; then python3 -m venv "$V"; fi
"$V/bin/python" -m pip install -r "$S/requirements.txt" >&2
FF=$(command -v ffmpeg || "$V/bin/python" -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')
printf 'PY=%s\nFF=%s\n' "$V/bin/python" "$FF"
