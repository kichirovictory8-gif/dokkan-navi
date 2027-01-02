# 福岡まなび

福岡市を短い動画で学ぶアプリ。テーマは「福岡市 知識カタログ100」（`catalog.json`）。

| 場所 | 内容 |
|---|---|
| `app/` | 視聴アプリ。`build_data.py` がカタログ・学ぶ順・動画情報から `data.json` を作る |
| `videos/<番号>/` | 1本ごとの `narration.json`（台本の正本）`script.md` `sources.md` `video.json`（アプリの表示内容） |
| `studio/` | 動画の制作（Remotion）。`src/common.tsx` は共通部品、`src/<番号>/` はその動画だけの図解 |
| `YOUTUBE.md` | 収益化の条件と注意点 |

完成したMP4は重いためGitには入れず、アプリ側に置く。No.44（空港）の制作ファイルは `../fukuoka-airport-video/`。

## 1本追加する手順
1. 公式資料を最新版で調べ、`sources.md` に根拠を残す
2. `narration.json` を書き、`cd studio && python scripts/tts.py no35 <voicevoxの場所>`（準備は `../fukuoka-airport-video/README.md`）
3. `studio/src/no35/Video.tsx` を作り、`src/Root.tsx` に登録。図解はテーマごとに新しく作る
4. `python scripts/bgm.py no35 <秒数> <キー>` → `ffmpeg -i public/no35/bgm.wav -b:a 128k public/no35/bgm.mp3`
5. `node scripts/stills.mjs out/st no35=5,20,40` で画面を確認し、`bash scripts/render.sh no35`
6. `video.json` を書いて `python app/build_data.py`、アプリに動画・ポスター画像・`data.json` を公開

## 声について（2027年1月2日に変更）
- 声は VOICEVOX:青山龍星（ノーマル、`15.vvm`）。個人はクレジット表記で商用・非商用とも利用可。企業が関わる場合は「ななはぴ」へ事前確認が必要。
- 読み方は `studio/scripts/yomi.py` が決める。地名などのアクセントは WORDS、数字や言い回しは FIX、読み違える字は TEXT に足す。`narration.json` には `text` と `gap` だけを書く。
- 話し終わりが86.5秒より早い動画は、文の間を自動で広げる（全体を90秒以上にするため）。
- アプリは1つにつき合計256MiBまで。動画は `bash app/pack.sh` で軽くしてから入れる。

## 縦型(インスタのリール・YouTubeショート用)
- 番号は `v34` のように v を付ける。画面の共通部品は `studio/src/vertical.tsx`、入口は `studio/src/vertical-entry.tsx`。
- 下400pxと右下130pxは、アプリのボタンに隠れるので文字を置かない。長さは60秒まで。
- 書き出し：`bash scripts/render.sh v34`。静止画：`ENTRY=src/vertical-entry.tsx node scripts/stills.mjs ...`
