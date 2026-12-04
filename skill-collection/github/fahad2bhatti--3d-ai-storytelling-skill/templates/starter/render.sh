#!/bin/bash
# Usage: bash render.sh 1
N=$(printf "%02d" "$1")
mkdir -p out
npx remotion render src/reel/index.tsx "Ep$N" "out/ep$N.mp4"
