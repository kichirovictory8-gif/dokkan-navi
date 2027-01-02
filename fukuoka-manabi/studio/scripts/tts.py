"""videos/<番号>/narration.json -> studio/public/<番号>/audio/*.wav + studio/src/<番号>/timing.json
使い方: python scripts/tts.py <番号 例:no34> <voicevoxディレクトリ>   (時刻はすべて実時間の秒)"""
import json,re,sys,glob,wave,io,pathlib
from voicevox_core import UserDictWord
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,UserDict,VoiceModelFile
from yomi import WORDS,natural
NO,V=sys.argv[1],pathlib.Path(sys.argv[2]);R=pathlib.Path(__file__).resolve().parent.parent
MODEL,STYLE,SPEED,GAP,LEAD='4.vvm',11,0.89,1.4,0.5   # 玄野武宏(ノーマル)。空港の動画と同じ速さ
A=R/f'public/{NO}/audio';A.mkdir(parents=True,exist_ok=True)
ort=Onnxruntime.load_once(filename=glob.glob(str(V/'**/libvoicevox_onnxruntime.so*'),recursive=True)[0])
ud=UserDict()
for a,b,c in WORDS: ud.add_word(UserDictWord(a,b,c,'PROPER_NOUN',9))
jt=OpenJtalk(str(V/'dict'));jt.use_user_dict(ud);s=Synthesizer(ort,jt)
with VoiceModelFile.open(str(V/MODEL)) as m: s.load_voice_model(m)
D=lambda p:p if isinstance(p,dict) else vars(p)
t=LEAD;out=[]
for n in json.load(open(R.parent/f'videos/{NO}/narration.json')):
    k,first,pause=natural(s.create_audio_query(n['text'],STYLE).kana,n['text'])
    q=s.create_audio_query_from_kana(k,STYLE)
    for p,g in zip([p for p in q.accent_phrases if p.pause_mora],pause,strict=True): p.pause_mora['vowel_length']=g
    q.speed_scale=SPEED;q.pre_phoneme_length=.05;q.post_phoneme_length=.05;q.output_sampling_rate=48000;q.intonation_scale=1.0
    b=s.synthesis(q,STYLE,enable_interrogative_upspeak=False);(A/f"{n['id']}.wav").write_bytes(b)
    w=wave.open(io.BytesIO(b));d=w.getnframes()/w.getframerate()
    at=[];x=q.pre_phoneme_length/SPEED                     # 句読点ごとの開始時刻(図解の同期用)
    for p in map(D,q.accent_phrases):
        at.append(x);pm=p.get('pause_mora')
        for mo in map(D,p['moras']+([pm] if pm else [])): x+=((mo.get('consonant_length') or 0)+mo['vowel_length'])/SPEED
    starts=[0.0]+[round(at[i],3) for i in first[1:]]
    segs=re.findall(r'[^、。？]+[、。？]',n['text'])
    assert len(segs)==len(starts),(n['id'],segs,starts)
    caps=[]                                                # 字幕: 最大26字でまとめる
    for g,st in zip(segs,starts):
        if caps and len(caps[-1]['text']+g)<=26 and caps[-1]['text'][-1]=='、': caps[-1]['text']+=g
        else: caps.append({'text':g,'at':round(t+st,3)})
    out.append({'id':n['id'],'text':n['text'],'start':round(t,3),'dur':round(d,3),'segs':[{'text':g,'at':round(t+a,3)} for g,a in zip(segs,starts)],'caps':caps})
    print(n['id'],round(t,2),round(d,2),[round(t+a,1) for a in starts],q.kana);t+=d+n['gap']*GAP
json.dump({'end':round(t,3),'lines':out},open(R/f'src/{NO}/timing.json','w'),ensure_ascii=False,indent=1)
print('end',round(t,2), '最長字幕',max(len(c['text']) for l in out for c in l['caps']))
