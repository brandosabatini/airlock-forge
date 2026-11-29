#!/usr/bin/env bash
# Usage: ./make-video.sh ~/Videos/Screencasts/your-recording.webm
# Builds airlock-demo.mp4 = intro + your recording + outro, with background music.
set -euo pipefail
cd "$(dirname "$0")"
REC="${1:?give the path to your screen recording}"
dur(){ ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
TOTAL=$(echo "$(dur intro.mp4) + $(dur "$REC") + $(dur outro.mp4)" | bc)
FADE=$(echo "$TOTAL - 3" | bc)
ffmpeg -y -i intro.mp4 -i "$REC" -i outro.mp4 -i airlock-music.mp3 -filter_complex \
"[1:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF4F7FC,fps=30,setsar=1,format=yuv420p[d];\
[0:v][d][2:v]concat=n=3:v=1:a=0[v];\
[3:a]atrim=0:${TOTAL},volume=0.35,afade=t=in:d=1,afade=t=out:st=${FADE}:d=3[a]" \
-map "[v]" -map "[a]" -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart airlock-demo.mp4
echo "Done: $(pwd)/airlock-demo.mp4 ($(printf '%.0f' "$TOTAL") s). Upload it to YouTube as Unlisted."
