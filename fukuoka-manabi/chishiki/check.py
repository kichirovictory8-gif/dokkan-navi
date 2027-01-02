"""知識カタログの点検と一覧づくり。使い方: python3 chishiki/check.py
記入もれ・番号の重複・存在しない参照・優先度のずれがあれば止まり、見直し時期が来たテーマを知らせ、一覧.md を作り直す"""
import json,pathlib,datetime,collections
C=pathlib.Path(__file__).resolve().parent; J=lambda p:json.load(open(C/p))
G={g['id']:g for g in J('genres.json')}; S=J('sources.json'); MAP=J('fukuoka100.json')
T=[t for p in sorted((C/'themes').glob('*.json')) for t in json.load(open(p))]
DAYS={'高':90,'中':365,'低':1095}; LV=set(DAYS); ST={'未調査','調査中','確認済み','制作候補','制作済み'}
E7=['興味','意外性','正確性','図解','長編','短編','シリーズ性']; err=[]; day=datetime.date.fromisoformat
def ng(c,*m): 
    if c: err.append(' '.join(map(str,m)))
for n,c in collections.Counter([t['テーマID'] for t in T]+[s['id'] for s in S]).items(): ng(c>1,n,'番号が重複')
for q,c in collections.Counter(t['タイトル案'] for t in T).items(): ng(c>1,q,'題が重複')
sid={s['id'] for s in S}; no={c['no'] for c in json.load(open(C.parent/'catalog.json'))}
ng(sorted(n for a in MAP.values() for n in a)!=sorted(no),'fukuoka100.json が catalog.json と合わない')
for s in S:
    for k,v in s.items(): ng(k!='備考' and not v,s['id'],k,'が空')
    ng(not set(s['対象ジャンル'])<=set(G),s['id'],'ジャンルが不明'); ng(not s['URL'].startswith('https://'),s['id'],'URL')
for t in T:
    i=t['テーマID']; g=t['大分類']; mid={m['名前']:m['小分類'] for m in G[g]['中分類']}
    for k in ('内容概要','視聴者の疑問','情報の基準時点','情報確認日','切り口'): ng(not t[k],i,k,'が空')
    ng(not i.startswith(f'T{g}-'),i,'番号とジャンルが違う'); ng(t['小分類'] not in mid.get(t['中分類'],[]),i,'中分類・小分類が不明')
    ng(not set(t['情報源'])<=sid,i,'情報源が不明'); ng(not set(t['関連ジャンル'])<=set(G),i,'関連ジャンル'); ng(not set(t['関連する福岡テーマ'])<=no,i,'福岡テーマ')
    for k in ('情報の更新性','動画化の難易度','映像化のしやすさ','需要の見込み','制作優先度'): ng(t[k] not in LV,i,k)
    ng(t['制作状況'] not in ST,i,'制作状況'); ng(t['制作状況'] in ST-{'未調査','調査中'} and not t['一次情報'],i,'一次情報がない')
    ng(list(t['評価'])!=E7 or not set(t['評価'].values())<={1,2,3},i,'評価'); n=sum(t['評価'].values())
    ng(t['制作優先度']!=('低' if t['評価']['正確性']==1 or n<15 else '高' if n>=18 else '中'),i,'優先度が点数と合わない')
    for c in t['切り口'].values(): ng(not c,i,'切り口が空')
if err: raise SystemExit('直す所があります\n'+'\n'.join(err))
made={json.load(open(p))['no'] for p in (C.parent/'videos').glob('*/video.json')}
o=['# 知識カタログ 一覧','','`check.py` が自動で作ります。直接書きかえないでください。','','| ジャンル | テーマ | 情報源 | 福岡の既存テーマ(制作済み) |','|---|--:|--:|--:|']
for k,g in G.items():
    f=MAP.get(k,[]); o.append(f"| {k} {g['大分類']} | {sum(t['大分類']==k for t in T)} | {sum(k in s['対象ジャンル'] for s in S)} | {len(f)}({len(made&set(f))}) |")
o.append(f"| **合計** | **{len(T)}** | **{len(S)}** | **{len(no)}({len(made)})** |")
for k,g in G.items():
    a=sorted((t for t in T if t['大分類']==k),key=lambda t:-sum(t['評価'].values()))
    if a: o+=['',f"## {k} {g['大分類']}",'','点数は21点満点で、需要を含めて制作側の見込みです。','','| 番号 | テーマ | 点 | 優先 | 状況 | 基準時点 |','|---|---|--:|---|---|---|']+[f"| {t['テーマID']} | {t['タイトル案']} | {sum(t['評価'].values())} | {t['制作優先度']} | {t['制作状況']} | {t['情報の基準時点']} |" for t in a]
(C/'一覧.md').write_text('\n'.join(o)+'\n')
today=datetime.date.today(); old=[t for t in T if day(t['情報確認日'])+datetime.timedelta(DAYS[t['情報の更新性']])<=today]
print(f'問題なし: テーマ{len(T)}件・情報源{len(S)}件。一覧.mdを作りました')
for t in old: print('見直し時期:',t['テーマID'],t['タイトル案'],'最終確認',t['情報確認日'])
