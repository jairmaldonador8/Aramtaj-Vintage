#!/bin/bash
# usage: build.sh wide|tall outfile
MODE=$1; OUT=$2
A=/c/Users/bykai/Downloads/copy_23D816C0-B91B-4091-87D9-FAA477B6F45F.MOV
B=/c/Users/bykai/Downloads/copy_35E78416-570B-48AA-A5EC-0FDB4102EE55.MOV
X=0.6   # crossfade
# file start dur cropY(fraction)  — loop: last segment is the head of the first
SEGS=(
 "$A 3.0 1.9 0.17"
 "$A 4.95 2.3 0.30"
 "$B 3.1 2.3 0.47"
 "$B 7.4 3.0 0.27"
 "$A 11.7 2.1 0.25"
 "$A 14.3 2.9 0.12"
 "$A 1.6 2.0 0.17"
)
G="eq=contrast=1.04:saturation=0.95:gamma=0.98,colorbalance=rs=-0.02:bs=0.015"
inputs=(); fc=""; i=0
for s in "${SEGS[@]}"; do read f st d y <<<"$s"
  inputs+=(-ss $st -t $d -i "$f")
  if [ $MODE = wide ]; then cy=$(awk "BEGIN{printf \"%d\", $y*3840}"); v="crop=2160:1215:0:$cy,scale=1920:1080:flags=lanczos"
  else v="scale=1080:1920:flags=lanczos"; fi
  fc+="[$i:v]$v,$G,fps=30,format=yuv420p,setsar=1,settb=AVTB[v$i];"; i=$((i+1)); done
prev="v0"; off=0; durs=(); for s in "${SEGS[@]}"; do read f st d y <<<"$s"; durs+=($d); done
acc=${durs[0]}
for ((k=1;k<i;k++)); do off=$(awk "BEGIN{print $acc-$X}"); fc+="[$prev][v$k]xfade=transition=fade:duration=$X:offset=$off[x$k];"; prev="x$k"; acc=$(awk "BEGIN{print $off+${durs[$k]}}"); done
# Seamless loop: the last segment ends X seconds into the first one's source,
# so drop the first X seconds of the film; its last frame then flows straight
# into its first frame (no jump when the browser loops it).
fc+="[$prev]trim=start=$X,setpts=PTS-STARTPTS[loop]"; prev="loop"
ffmpeg -v error -y "${inputs[@]}" -filter_complex "$fc" -map "[$prev]" -an -c:v libx264 -preset slow -crf ${CRF:-27} -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT"
