"""videos/<番号>/narration.json -> studio/public/<番号>/audio/*.wav + studio/src/<番号>/timing.json
使い方: python scripts/tts.py <番号 例:no34> <voicevoxディレクトリ>   (時刻はすべて実時間の秒)"""
import json,re,sys,glob,wave,io,pathlib
from voicevox_core import UserDictWord
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,UserDict,VoiceModelFile
from yomi import WORDS,natural,spoken
NO,V=sys.argv[1],pathlib.Path(sys.argv[2]);R=pathlib.Path(__file__).resolve().parent.parent
MODEL,STYLE,SPEED,LEAD='15.vvm',13,0.93,0.5   # 青山龍星(ノーマル)
GMIN,GMAX,GOAL=1.3,2.0,86.5   # 文の間の倍率(最小・最大)と、話し終わりの目標(秒)
A,J,T=R/f'public/{NO}/audio',R.parent/f'videos/{NO}/narration.json',R/f'src/{NO}/timing.json'
if NO=='no44': P=R.parent.parent/'fukuoka-airport-video';A,J,T,GMIN,GMAX,GOAL=P/'public/audio',P/'narration.json',P/'src/timing.json',1,3,95   # 空港だけ別フォルダ・全長102秒で固定
if NO[0]=='v': GMIN=GMAX=1   # 縦型(短い動画)は間を広げない
A.mkdir(parents=True,exist_ok=True)
ort=Onnxruntime.load_once(filename=glob.glob(str(V/'**/libvoicevox_onnxruntime.so*'),recursive=True)[0])
ud=UserDict()
for a,b,c in WORDS: ud.add_word(UserDictWord(a,b,c,'PROPER_NOUN',9))
jt=OpenJtalk(str(V/'dict'));jt.use_user_dict(ud);s=Synthesizer(ort,jt)
with VoiceModelFile.open(str(V/MODEL)) as m: s.load_voice_model(m)
D=lambda p:p if isinstance(p,dict) else vars(p)
def say(text):
    """文 -> (wav, 長さ, 句読点ごとの開始秒, 字幕用の区切り, 声の記号)"""
    k,first,pause=natural(s.create_audio_query(spoken(text),STYLE).kana,text)
    q=s.create_audio_query_from_kana(k,STYLE)
    for p,g in zip([p for p in q.accent_phrases if p.pause_mora],pause,strict=True): p.pause_mora['vowel_length']=g
    q.speed_scale=SPEED;q.pre_phoneme_length=.05;q.post_phoneme_length=.05;q.output_sampling_rate=48000;q.intonation_scale=1.0
    b=s.synthesis(q,STYLE,enable_interrogative_upspeak=False)
    w=wave.open(io.BytesIO(b));at=[];x=q.pre_phoneme_length/SPEED
    for p in map(D,q.accent_phrases):
        at.append(x);pm=p.get('pause_mora')
        for mo in map(D,p['moras']+([pm] if pm else [])): x+=((mo.get('consonant_length') or 0)+mo['vowel_length'])/SPEED
    segs=re.findall(r'[^、。？]+[、。？]',text);starts=[0.0]+[round(at[i],3) for i in first[1:]]
    assert len(segs)==len(starts),(text,segs,starts)
    return b,w.getnframes()/w.getframerate(),starts,segs,k
N=json.load(open(J));S=[say(n['text']) for n in N]
room=sum(n['gap'] for n in N);GAP=min(GMAX,max(GMIN,(GOAL-LEAD-sum(x[1] for x in S))/room))   # 短い動画は文の間を少し広げる
t=LEAD;out=[]
for n,(b,d,starts,segs,k) in zip(N,S):
    (A/f"{n['id']}.wav").write_bytes(b)
    caps=[]                                                # 字幕: 最大26字でまとめる
    for g,st in zip(segs,starts):
        if caps and len(caps[-1]['text']+g)<=26 and caps[-1]['text'][-1]=='、': caps[-1]['text']+=g
        else: caps.append({'text':g,'at':round(t+st,3)})
    out.append({**{k:v for k,v in n.items() if k!='gap'},'start':round(t,3),'dur':round(d,3),'segs':[{'text':g,'at':round(t+a,3)} for g,a in zip(segs,starts)],'caps':caps})
    print(n['id'],round(t,2),round(d,2),k);t+=d+n['gap']*GAP
json.dump({'end':round(t,3),'lines':out},open(T,'w'),ensure_ascii=False,indent=1)
print('end',round(t,2),'間',round(GAP,2),'最長字幕',max(len(c['text']) for l in out for c in l['caps']))
