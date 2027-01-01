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
5. `bash scripts/stills.sh no35 out/check.jpg 5 20 40` で画面を確認し、`bash scripts/render.sh no35`
6. `video.json` を書いて `python app/build_data.py`、アプリに動画・ポスター画像・`data.json` を公開
