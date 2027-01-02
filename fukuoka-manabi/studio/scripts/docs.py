"""videos/<番号>/info.json + timing.json から script.md / sources.md / video.json を作る
使い方: python3 scripts/docs.py no35 [no36 …]"""
import json,pathlib,sys,subprocess
R=pathlib.Path(__file__).resolve().parents[2]
m=lambda s:f"{int(s//60)}:{s%60:04.1f}"
for n in sys.argv[1:]:
    D=R/'videos'/n; i=json.load(open(D/'info.json')); L=json.load(open(R/f'studio/src/{n}/timing.json'))['lines']
    T={l['id']:l['segs'][0]['at'] for l in L}; X={l['id']:l['text'] for l in json.load(open(D/'narration.json'))}
    assert set(i['screens'])==set(T),(n,set(T)^set(i['screens']))
    sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(D/'final_video.mp4')]))
    o=[f"# No.{i['no']} {i['title']}","",f"台本と絵コンテ（{int(sec//60)}分{round(sec%60)}秒）。字幕の正本は `narration.json`。","","| 時刻 | ナレーション | 画面 |","|---|---|---|"]
    o+=[f"| {m(T[k])} | {X[k]} | {i['screens'][k]} |" for k in T]+[f"| 最後 | （BGMのみ） | 出典・クレジット、次のテーマ |",""]
    (D/'script.md').write_text('\n'.join(o))
    keys='ABCDEFGHIJKLMN'; assert all(c in keys[:len(i['src'])] for f in i['facts'] for c in f[2])
    o=[f"# No.{i['no']} 調査メモ・出典（調査時点：{i['checked']}）","","資料の本文または図を直接読んで確認しました。","","| 動画での内容 | 根拠 | 出典 |","|---|---|---|"]
    o+=[f"| {a} | {b} | {' '.join(f'[{c}]' for c in r)} |" for a,b,r in i['facts']]+["","## 注意"]+[f"- {x}" for x in i['notes']]
    o+=["","## 資料URL"]+[f"- [{keys[j]}] {a} {u}" for j,(a,u) in enumerate(i['src'])]
    o+=["","## 素材","| 素材 | 条件 |","|---|---|"]+[f"| {a} {u} | 出典・作者・ライセンス・加工の明記 |" for a,u in i['credits']]
    o+=["| ナレーション VOICEVOX:青山龍星 | 個人はクレジット表記で商用・非商用可。企業が関わる場合は「ななはぴ」へ事前確認が必要（音声モデル同梱の利用規約） |","| フォント Noto Sans JP（SIL OFL 1.1）、BGM（`scripts/bgm.py`で自作）、図解（自作） | — |","","CC BY-SA（同じ条件での公開を求める）素材は使っていません。",""]
    (D/'sources.md').write_text('\n'.join(o))
    json.dump({'no':i['no'],'title':i['title'],'file':f'videos/{n}.mp4','poster':f'videos/{n}.jpg','sec':round(sec),'asof':i['asof'],'chapters':[[a,0 if j==0 else round(T[k],1)] for j,(a,k) in enumerate(i['chapters'])],'points':i['points'],'src':i['src'],'credits':i['credits']},open(D/'video.json','w'),ensure_ascii=False,indent=1)
    print(n,round(sec,1),'秒')
