#!/usr/bin/env bash
# /exp/cd-14-launch-grids: the pictures in each launch's own tiles (app/exp/cd-14/_y/grids/own), from its frames and pencil pages.
set -e
cd "$(dirname "$0")/../public/assets/cd14-grids"
pages() { local l=$1; shift; mkdir -p "sm/$l/own"; for n in "$@"; do convert "$l/storyboard/$n.webp" -resize 480 -quality 82 "sm/$l/own/p$n.webp"; done; }
# (Lovable's four close up: the drawing, not the paper round it)
mkdir -p sm/lovable/own
z() { convert "lovable/storyboard/$1.webp" -crop "$2" +repage -resize 440 -quality 86 "sm/lovable/own/z$1.webp"; }
z 07 380x512+158+20; z 09 296x399+106+258; z 11 350x471+152+99; z 14 380x512+68+68
pages akai 02 05 07 09 13 15 17 19
pages matic 05 06 08
pages fishaudio 03 08 09 15
pages pocketfm 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 19 20
pages playerzero 01 02 04 10 13 19
convert lovable/ref.webp -crop 66x68+101+48 +repage -resize 96x96! -quality 88 sm/lovable/own/face.webp
convert pocketfm/f-50.webp -crop 628x401+150+14 +repage -quality 88 sm/pocketfm/own/meeting.webp # (above its subtitle)
for f in 7.4 16.8 24 33.6 56 98; do convert lovable/f-$f.webp -resize 400 -quality 86 sm/lovable/own/f${f%.*}.webp; done
convert lovable/f-98.webp -crop 348x400+305+72 +repage -filter Lanczos -resize 480 -quality 90 sm/lovable/own/card.webp
# (our studio, before the shoot)
convert ../cd/idlabs-gimbal-walk.jpg -crop 1100x486+0+130 +repage -resize 900 -quality 86 sm/akai/own/rehearse.webp
# (Akai's first shot and props, w-*.webp: from the 1080p film at 123.2, 143.4 and 0.3 seconds)
for n in shot lamps plants books rug; do cp akai/w-$n.webp sm/akai/own/$n.webp; done
convert akai/storyboard/01.webp -crop 620x380+92+40 +repage -quality 90 sm/akai/own/drawn.webp
convert akai/storyboard/03.webp \( +clone -crop 120x50+530+700 +repage \) -geometry +640+706 -composite -crop 760x336+0+399 +repage -quality 90 sm/akai/own/angle.webp # (its fig. number, cut by the edge, papered over)
l() { convert "pocketfm/f-$2.webp" -crop "528x392+$3+20" +repage -quality 88 "sm/pocketfm/own/$1.webp"; } # (a face, above the film's subtitle)
l ai 114 139; l radio 38 230; l board 58 160; l hours 69 432
m() { convert matic/f-3.webp -crop "$2" +repage -resize 280x210! -quality 86 "sm/matic/own/$1.webp"; }
m 2018 137x103+546+367; m 2019 136x102+342+313; m 2020 136x102+672+339; m 2021 128x96+471+266; m 2026 112x84+573+182
convert matic/storyboard/02.webp -crop 760x215+0+128 +repage -quality 86 sm/matic/own/line.webp
convert matic/f-86.webp -crop 657x540+90+0 +repage -quality 88 sm/matic/own/dog.webp
convert matic/ref.webp -crop 158x30+30+0 +repage -quality 90 sm/matic/own/w-logo.webp
convert matic/ref.webp -crop 462x46+88+174 +repage -quality 90 sm/matic/own/w-title.webp
convert matic/ref.webp -crop 382x30+88+232 +repage -quality 90 sm/matic/own/w-sub.webp
convert matic/ref.webp -crop 290x34+472+230 +repage -quality 90 sm/matic/own/w-score.webp
convert matic/ref.webp -crop 520x242+350+318 +repage -quality 82 sm/matic/own/w-pic.webp
