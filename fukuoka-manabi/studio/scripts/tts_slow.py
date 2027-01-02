"""tts.py と同じ処理を、ゆっくりめ(0.88)で行う。数字や地名の多い短編用。使い方: python scripts/tts_slow.py v34-s1 <voicevoxディレクトリ>"""
import pathlib
p=pathlib.Path(__file__).with_name('tts.py');s=p.read_text();a,b='13,0.93,0.5','13,0.88,0.5'
assert s.count(a)==1
exec(compile(s.replace(a,b),str(p),'exec'))
