#!/usr/bin/env bash
# アプリ用に動画を軽くする(1080pのまま)。使い方: bash app/pack.sh <元のmp4> <番号>  例: bash app/pack.sh videos/no3/final_video.mp4 no3
# アプリは1つにつき合計256MiBまでなので、元の動画をそのまま入れずにこれを通す
set -euo pipefail
cd "$(dirname "$0")/.."; T=$(mktemp --suffix=.mp4)
nice -n 10 ffmpeg -nostdin -v error -y -i "$1" -c:v libx264 -preset slow -tune animation -crf 29 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart "$T"
mv "$T" "app/videos/$2.mp4"; chmod 644 "app/videos/$2.mp4"
