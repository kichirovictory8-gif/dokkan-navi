"""narration.json -> public/audio/*.wav + src/timing.json (VOICEVOX CORE)
使い方: python scripts/tts.py <voicevoxディレクトリ>   ※README参照"""
import json,re,sys,glob,wave,io,pathlib
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=pathlib.Path(sys.argv[1]);R=pathlib.Path(__file__).resolve().parent.parent
MODEL,STYLE,SPEED='4.vvm',11,0.89   # 11=玄野武宏(ノーマル)。SPEEDは話速
TEMPO=1.2                            # 文間の間(gap)を詰める倍率。src/lib.tsx の TEMPO と揃える
LEAD=0.6/TEMPO
ort=Onnxruntime.load_once(filename=glob.glob(str(V/'**/libvoicevox_onnxruntime.so*'),recursive=True)[0])
s=Synthesizer(ort,OpenJtalk(str(V/'dict')))
with VoiceModelFile.open(str(V/MODEL)) as m: s.load_voice_model(m)
t=LEAD;out=[]
for n in json.load(open(R/'narration.json')):
    q=s.create_audio_query(n.get('yomi',n['text']),STYLE)
    q.speed_scale=SPEED;q.pre_phoneme_length=.05;q.post_phoneme_length=.05;q.output_sampling_rate=48000;q.intonation_scale=1.1
    b=s.synthesis(q,STYLE);(R/f"public/audio/{n['id']}.wav").write_bytes(b)
    w=wave.open(io.BytesIO(b));d=w.getnframes()/w.getframerate()
    # 読点ごとの相対時刻(図解の同期用)
    starts=[0.0];x=q.pre_phoneme_length/SPEED   # ポーズ区切りごとの開始時刻
    for p in q.accent_phrases:
        p=p if isinstance(p,dict) else vars(p)
        pm=p.get('pause_mora')
        for mo in p['moras']+([pm] if pm else []):
            mo=mo if isinstance(mo,dict) else vars(mo)
            x+=((mo.get('consonant_length') or 0)+mo['vowel_length'])/SPEED
        if pm: starts.append(round(x,3))
    segs=re.findall(r'[^、。？]+[、。？]',n['text'])
    assert len(segs)==len(starts),(n['id'],segs,starts)
    caps=[]                                     # 字幕: 最大26字でまとめる
    for g,st in zip(segs,starts):
        if caps and len(caps[-1]['text']+g)<=26 and caps[-1]['text'][-1]=='、': caps[-1]['text']+=g
        else: caps.append({'text':g,'at':round(t+st,3)})
    out.append({**{k:n[k] for k in('id','scene','text')},'start':round(t,3),'dur':round(d,3),'segs':[{'text':g,'at':round(t+a,3)} for g,a in zip(segs,starts)],'caps':caps,'kana':q.kana})
    print(n['id'],round(t,2),round(d,2),q.kana);t+=d+n['gap']/TEMPO
json.dump({'end':round(t,3),'lines':out},open(R/'src/timing.json','w'),ensure_ascii=False,indent=1)
print('narration end',t)
