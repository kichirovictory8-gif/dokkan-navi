#!/usr/bin/env bash
# 使い方: bash scripts/render.sh <番号>  例: bash scripts/render.sh no34
# 映像を書き出し、音量を約-14LUFSに整える → ../videos/<番号>/final_video.mp4
set -euo pipefail
cd "$(dirname "$0")/.."; NO=$1; B=(${CHROME:+--browser-executable="$CHROME"}); mkdir -p out
[[ $NO == v* ]] && E=src/vertical-entry.tsx || E=src/index.ts   # v〜は縦型
npx remotion render $E "$NO" "out/$NO.raw.mp4" --codec=h264 --crf=18 --image-format=jpeg --jpeg-quality=92 --log=error "${B[@]}"
ffmpeg -v error -y -i "out/$NO.raw.mp4" -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -movflags +faststart "../videos/$NO/final_video.mp4"
