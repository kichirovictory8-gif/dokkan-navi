#!/usr/bin/env bash
# 確認用の静止画一覧: bash scripts/stills.sh <番号> <出力.jpg> 秒 秒 ...
set -euo pipefail
cd "$(dirname "$0")/.."; NO=$1 OUT=$2; shift 2; D=out/st; rm -rf $D; mkdir -p $D; B=(${CHROME:+--browser-executable="$CHROME"})
npx remotion bundle src/index.ts --out-dir out/bundle --log=error >/dev/null
for s in "$@"; do f=$(python3 -c "print(int($s*30))"); echo "$f"; done | xargs -P 4 -I{} sh -c 'npx remotion still out/bundle "$0" "'$D'/$(printf %06d {}).jpeg" --frame={} --scale=0.5 --image-format=jpeg --log=error "$@"' "$NO" "${B[@]}"
n=$(ls $D | wc -l); c=$((n>6?3:2)); ffmpeg -v error -y -pattern_type glob -i "$D/*.jpeg" -vf "tile=${c}x$(((n+c-1)/c))" -frames:v 1 -q:v 3 "$OUT"
