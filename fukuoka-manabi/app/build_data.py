"""カタログ(表の読み取り結果)・学ぶ順・動画情報から app/data.json と app2/data.json を作る。使い方: python app/build_data.py
1つのアプリは合計256MiBまでなので、PART2の動画は2つ目のアプリ(app2)に入れ、たがいにリンクでつなぐ。app2/index.htmlはapp/index.htmlから作る
catalog.json が元データ。動画を追加したら videos/<番号>/video.json を置いて実行する"""
import json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
cat=json.load(open(R/'catalog.json'))
ROUTE=[("空港と天神",[44,34,35,36,38,37]),("街を動かす交通",[47,48,49,46,50,51]),("二つの町・福岡と博多",[20,18,93,94,21,30]),("海を埋めて広がる",[3,39,40,79,2]),("水とのたたかい",[5,6,7,8,88]),("地震と防災",[85,86,87,92]),("大陸への玄関口",[11,12,13,14,15]),("人と住まい",[26,54,55,59,60,61]),("お金・市政・文化",[64,65,73,75,96])]
ids=[n for _,a in ROUTE for n in a];assert len(ids)==len(set(ids)) and set(ids)<=set(c['no'] for c in cat)
vids=sorted((json.load(open(p)) for p in (R/'videos').glob('*/video.json')),key=lambda v:ids.index(v['no']))
PART2={26,54,55,59,60,61,64,65,73,75,96}
APPS=[('app','福岡まなび','https://claude.ai/artifact/1U45N83TpXgyz4swexUNxd'),('app2','福岡まなび 2','https://claude.ai/artifact/J5fkJYNUnj25udnBwZX2bJ')]
html=open(R/'app/index.html').read()
for i,(d,name,url) in enumerate(APPS):
    mine=[v for v in vids if (v['no'] in PART2)==(i==1)];o=APPS[1-i]
    other={'name':o[1],'url':o[2],'nos':[v['no'] for v in vids if v not in mine]}
    (R/d).mkdir(exist_ok=True)
    json.dump({'catalog':cat,'route':[{'name':n,'nos':a} for n,a in ROUTE],'videos':mine,'other':other},open(R/d/'data.json','w'),ensure_ascii=False,indent=0)
    if i: open(R/d/'index.html','w').write(html.replace('<title>福岡まなび</title>',f'<title>{name}</title>').replace('<b>福岡まなび</b>',f'<b>{name}</b>'))
    print(d,len(mine),'本',round(sum(f.stat().st_size for f in (R/d).rglob('*') if f.is_file())/2**20,1),'MiB(上限256)')
