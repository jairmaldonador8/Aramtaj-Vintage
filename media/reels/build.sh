#!/bin/bash
# Rebuilds public/reels/*.mp4 + posters from Aram's original footage
# (Drive: Aram Taj Vintage / Media / Homepage website Pictures).
# usage: build.sh <folder with the downloaded originals>
# No AI: trim, 540x960 crop, the hero film's grade, 0.5 s crossfade for a seamless loop.
SRC=${1:?folder with originals}
OUT="$(dirname "$0")/../../public/reels"; mkdir -p "$OUT"
G="eq=contrast=1.04:saturation=0.95:gamma=0.98,colorbalance=rs=-0.02:bs=0.015"
X=0.5
# name  source-file  start(s)  length(s)
while read n f st L; do
  T=$(awk "BEGIN{print $L+$X}"); O=$(awk "BEGIN{print $L-$X}")
  ffmpeg -nostdin -v error -y -ss $st -t $T -i "$SRC/$f" -an -filter_complex \
   "[0:v]scale=540:960:force_original_aspect_ratio=increase:flags=lanczos,crop=540:960,$G,fps=30,format=yuv420p,setsar=1,split[a][b];[a]trim=start=$X,setpts=PTS-STARTPTS[B];[b]trim=end=$X,setpts=PTS-STARTPTS[C];[B][C]xfade=transition=fade:duration=$X:offset=$O,format=yuv420p[v]" \
   -map "[v]" -c:v libx264 -preset slow -crf 25 -profile:v high -movflags +faststart "$OUT/$n.mp4"
  ffmpeg -nostdin -v error -y -i "$OUT/$n.mp4" -frames:v 1 -q:v 3 "$OUT/$n.jpg"
done <<'EOF'
reel-choker C0906.mp4 1.5 6
reel-gold-table 68c0.mp4 5 7
reel-pearl-choker 17fc.mp4 2.5 6.5
reel-venice IMG_3789.mov 2 7
reel-pearl-torsade 9f22.mov 3.0 5.5
reel-earring C0900.mp4 0.5 6
EOF
# Drive names: 68c01bb639fd45df91db7fd7993f4e36.MP4, 17fc29b7f12342499b7decdf1be2f4dd.MP4,
# 9f22a3b9f5e74051a5119570c3e7d0ab.MOV (rename to the short names above).
