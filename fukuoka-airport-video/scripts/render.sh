#!/usr/bin/env bash
# 映像を書き出し、音量をYouTube向け(約-14LUFS)に整えて final_video.mp4 を作る
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
npx remotion render src/index.ts FukuokaAirport out/raw.mp4 --codec=h264 --crf=18 --image-format=jpeg --jpeg-quality=92 --log=error ${CHROME:+--browser-executable="$CHROME"}
ffmpeg -v error -y -i out/raw.mp4 -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart final_video.mp4
