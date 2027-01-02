# 福岡空港 解説動画（試作）

完成動画は `final_video.mp4`（1920×1080・30fps・102秒・H.264/AAC、字幕は焼き込み）。

| ファイル | 内容 |
|---|---|
| `script.md` / `storyboard.md` / `sources.md` | 原稿／絵コンテ／調査メモ・出典・概要欄 |
| `narration.json` | 原稿の正本（`text`=字幕と読み上げ、`gap`=次の文までの秒数） |
| `src/` | 映像（Remotion + React）。`SceneMap` `SceneHistory` `SceneCity` `SceneEnd`、共通部品は `lib.tsx` |
| `public/` | 写真・地図・音声・フォント |
| `scripts/` | `bgm.py` BGM、`fetch_tiles.py` 地理院タイル取得、`render.sh` 書き出し |

## 書き出し
Node.js 22、FFmpeg が必要です（制作環境：Linux、Python 3.13）。
```bash
npm install
npx remotion studio src/index.ts   # プレビュー
bash scripts/render.sh             # final_video.mp4 を作成
```
Chromeを自分で指定する場合は `CHROME=/path/to/chrome-headless-shell bash scripts/render.sh`。

## 再編集
- **文言**：`narration.json` を直して音声を作り直すと、字幕と図解の時刻は自動で追従します。文の `id` や句読点の数を変えた場合は、`src/` の `at('id', 区切り番号)` も直してください。全体の長さが変わるときは `src/lib.tsx` の `DURATION` と、`SceneEnd.tsx` の出典表示時刻 `cr` を調整します（どちらも実時間×`TEMPO`で書く）。
- **速さ**：`../fukuoka-manabi/studio/scripts/tts.py` の `SPEED`（話速）、`src/lib.tsx` の `TEMPO`（画面の動き）。
- **声**：`../fukuoka-manabi/studio/scripts/tts.py` の `MODEL` と `STYLE`。クレジット表記（`SceneEnd.tsx`、`sources.md`）も変更。
- **写真**：`public/img/` の同名ファイルを差し替え、`credit` の表記も変更。
- **色**：`src/lib.tsx` の `C`。

## 音声の作り直し（VOICEVOX CORE 0.16.0・無料）
```bash
mkdir voicevox && cd voicevox
G=https://github.com/VOICEVOX
curl -LO $G/voicevox_core/releases/download/0.16.0/voicevox_core-0.16.0-cp310-abi3-manylinux_2_34_x86_64.whl
curl -LO $G/voicevox_vvm/releases/download/0.16.0/15.vvm
curl -L $G/onnxruntime-builder/releases/download/voicevox_onnxruntime-1.17.3/voicevox_onnxruntime-linux-x64-1.17.3.tgz | tar xz
pip install ./voicevox_core-*.whl pyopenjtalk-plus
ln -s "$(python -c 'import pyopenjtalk,os;print(os.path.dirname(pyopenjtalk.__file__))')/dictionary" dict
cd .. && python ../fukuoka-manabi/studio/scripts/tts.py no44 <voicevoxの場所>
```

BGMを変える場合は、`python scripts/bgm.py`（numpyが必要）のあと `ffmpeg -i public/bgm.wav -b:a 192k public/bgm.mp3` を実行します。

## ライセンス上の注意
Remotionは個人や小規模な組織は無料ですが、一定規模以上の企業は有料ライセンスが必要です（https://remotion.dev/license ）。素材の条件は `sources.md` を参照してください。
