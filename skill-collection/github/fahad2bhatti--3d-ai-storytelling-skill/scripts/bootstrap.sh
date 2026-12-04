#!/usr/bin/env bash
# Usage: bash <skill_dir>/scripts/bootstrap.sh <project_dir>
# Creates the whole project (folders, Remotion deps, starter files, series.json, SERIES.md).
# Non-interactive. Never overwrites existing files, never deletes anything.
set -e
SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:-.}"
S="$SKILL_DIR/templates/starter"
mkdir -p "$DEST"
DEST="$(cd "$DEST" && pwd)"

for tool in node npm python3 ffmpeg ffprobe; do
  command -v $tool >/dev/null 2>&1 || { echo "MISSING TOOL: $tool (install it, then run again)"; exit 1; }
done

mkdir -p "$DEST"/episodes "$DEST"/public/voice "$DEST"/public/sfx "$DEST"/src/reel "$DEST"/out "$DEST"/backups

cpn() { if [ -e "$2" ]; then echo "skip (exists): $2"; else cp "$1" "$2" && echo "created: $2"; fi; }
cpn "$S/make_voice.py"  "$DEST/make_voice.py"
cpn "$S/find_coords.py" "$DEST/find_coords.py"
cpn "$S/render.sh"      "$DEST/render.sh"
cpn "$S/Reel.tsx"       "$DEST/src/reel/Reel.tsx"
cpn "$S/index.tsx"      "$DEST/src/reel/index.tsx"
cpn "$S/ep01.py"        "$DEST/episodes/ep01.py"
for f in "$SKILL_DIR"/assets/sfx/*.wav; do
  [ -e "$f" ] && cpn "$f" "$DEST/public/sfx/$(basename "$f")"
done

if [ ! -e "$DEST/package.json" ]; then
cat > "$DEST/package.json" << 'JSON'
{
  "name": "reel-series",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "studio": "remotion studio src/reel/index.tsx"
  }
}
JSON
echo "created: package.json"
fi
if [ ! -e "$DEST/tsconfig.json" ]; then
cat > "$DEST/tsconfig.json" << 'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "noEmit": true
  },
  "include": ["src"]
}
JSON
echo "created: tsconfig.json"
fi
if [ ! -d "$DEST/node_modules/remotion" ]; then
  (cd "$DEST" && npm install --no-audit --no-fund remotion @remotion/cli react react-dom simple-icons && npm install --no-audit --no-fund -D typescript @types/react)
fi

if [ ! -e "$DEST/series.json" ]; then
cat > "$DEST/series.json" << 'JSON'
{
  "name": "TODO",
  "topic": "TODO",
  "audience": "TODO",
  "language": "TODO",
  "platform": "Instagram Reels",
  "episode_target": 0,
  "characters": {
    "main":  { "name": "TODO", "persona": "TODO", "voice": "TODO", "mouth": null },
    "buddy": { "name": "TODO", "persona": "TODO", "voice": "TODO", "mouth": null }
  },
  "image": { "file": "public/char.jpeg", "w": null, "h": null },
  "format": {
    "canvas": [1080, 1920],
    "fps": 30,
    "shots": ["wide", "face", "buddy"],
    "safe_zones": { "top": 240, "bottom": 420, "right": 130, "card_bottom": 560 }
  },
  "episodes": []
}
JSON
echo "created: series.json"
fi

if [ ! -e "$DEST/SERIES.md" ]; then
cat > "$DEST/SERIES.md" << 'MD'
# Series state (agent: read this + series.json at the start of every session)

## Story
TODO: one paragraph, what the series is about and who it is for.

## Characters
TODO: names, look, personality, how they talk.

## Decisions & style rules
TODO: tone, card style, things the user asked to always/never do.

## Episode log
(one line per episode: number, title, status draft/voiced/rendered, teaser for the next one)
MD
echo "created: SERIES.md"
fi
echo "Bootstrap done in: $DEST"
