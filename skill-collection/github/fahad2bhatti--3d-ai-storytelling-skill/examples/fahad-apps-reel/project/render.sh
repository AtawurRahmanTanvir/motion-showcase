#!/bin/bash
# Use: bash render.sh 2
N=$(printf "%02d" "$1")
mkdir -p out
npx remotion render src/reel/index.tsx "Ep$N" "out/ep$N.mp4"
