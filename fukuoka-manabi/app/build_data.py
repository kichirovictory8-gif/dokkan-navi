"""カタログ(表の読み取り結果)・学ぶ順・動画情報から app/data.json を作る。使い方: python app/build_data.py
catalog.json が元データ。動画を追加したら videos/<番号>/video.json を置いて実行する"""
import json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
cat=json.load(open(R/'catalog.json'))
ROUTE=[("空港と天神",[44,34,35,36,38,37]),("街を動かす交通",[47,48,49,46,50,51]),("二つの町・福岡と博多",[20,18,93,94,21,30]),("海を埋めて広がる",[3,39,40,79,2]),("水とのたたかい",[5,6,7,8,88]),("地震と防災",[85,86,87,92]),("大陸への玄関口",[11,12,13,14,15]),("人と住まい",[26,54,55,59,60,61]),("お金・市政・文化",[64,65,73,75,96])]
ids=[n for _,a in ROUTE for n in a];assert len(ids)==len(set(ids)) and set(ids)<=set(c['no'] for c in cat)
vids=sorted((json.load(open(p)) for p in (R/'videos').glob('*/video.json')),key=lambda v:ids.index(v['no']))
json.dump({'catalog':cat,'route':[{'name':n,'nos':a} for n,a in ROUTE],'videos':vids},open(R/'app/data.json','w'),ensure_ascii=False,indent=0)
print(len(cat),'件 / 路線',len(ids),'件 / 動画',[v['no'] for v in vids])
