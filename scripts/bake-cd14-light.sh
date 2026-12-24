#!/usr/bin/env bash
# /exp/cd-14-launch-grids, lighter: each launch's room with cd10-stack.css's blur (6.3px at the room's 1183px width),
# brightness and saturation baked in, and the laptop's screenshot at a tile's size.
set -e
cd "$(dirname "$0")/../public/assets"
for d in cd14-grids cd14-grids/sm; do for l in lovable akai matic fishaudio pocketfm playerzero; do
  w=$(identify -format %w "$d/$l/room.webp"); s=$(awk "BEGIN{print 6.3*$w/1183}")
  convert "$d/$l/room.webp" -virtual-pixel edge -blur "0x$s" -evaluate multiply 1.12 \
    -color-matrix "1.0787 -0.0715 -0.0072 -0.0213 1.0285 -0.0072 -0.0213 -0.0715 1.0928" -resize 640 -quality 88 "$d/$l/room-soft.webp"
done; done
convert cd9/mac/figma.webp -resize 900 -quality 90 cd9/mac/figma-sm.webp
