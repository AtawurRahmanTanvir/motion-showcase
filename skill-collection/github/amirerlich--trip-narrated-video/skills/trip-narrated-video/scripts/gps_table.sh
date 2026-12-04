#!/bin/sh
# Usage: gps_table.sh PHOTO_DIR   -> "file lat lon" sorted by capture timestamp in the filename.
# Photos: macOS Spotlight (mdls) metadata. Videos: ffprobe "location" tag (ISO 6709, e.g. +64.2556-021.1287/).
cd "$1" || exit 1
for f in *; do
  case "$f" in
    *.jpg|*.JPG|*.jpeg|*.heic|*.HEIC|*.png)
      la=$(mdls -raw -name kMDItemLatitude "$f"); lo=$(mdls -raw -name kMDItemLongitude "$f")
      [ "$la" = "(null)" ] && la=- && lo=-
      echo "$f $la $lo";;
    *.mp4|*.mov|*.MOV)
      loc=$(ffprobe -v error -show_entries format_tags=location -of csv=p=0 "$f" 2>/dev/null)
      echo "$f ${loc:--} (video tag)";;
  esac
done | sort
