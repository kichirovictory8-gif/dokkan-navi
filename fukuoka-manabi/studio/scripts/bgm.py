"""自作の控えめなBGMを生成: public/<番号>/bgm.wav
使い方: python scripts/bgm.py <番号> <秒数> [キーの移動(半音)]"""
import numpy as np,wave,pathlib,sys,math
NO,KEY=sys.argv[1],int(sys.argv[3]) if len(sys.argv)>3 else 0
sr=48000;D=math.ceil(float(sys.argv[2]));n=sr*D;t=np.arange(n)/sr;out=np.zeros((n,2));rng=np.random.default_rng(1)
f=lambda m:440*2**((m-69)/12)
ch=[[50,57,62,66,69],[47,54,62,66,71],[43,50,59,62,69],[45,52,57,61,64]]  # D Bm G A
ch=[[m+KEY for m in c] for c in ch]
bar=5.0
for i in range(int(D/bar)):
    c=ch[i%4];s=int(i*bar*sr);L=int((bar+2)*sr);L=min(L,n-s);x=np.arange(L)/sr
    env=np.minimum(x/1.6,1)*np.clip((bar+2-x)/2,0,1)
    for j,m in enumerate(c):
        w=sum(np.sin(2*np.pi*f(m)*h*x*(1+d))/h**2.2 for h in(1,2,3) for d in(-.0012,.0012))
        p=.35+.3*j/4;out[s:s+L,0]+=w*env*.03*(1-p);out[s:s+L,1]+=w*env*.03*p
    for k in range(8):                       # やわらかいアルペジオ
        a=s+int(k*bar/8*sr);l=min(int(2.2*sr),n-a)
        if l<=0: continue
        y=np.arange(l)/sr;m=c[[1,2,3,4,3,2,4,3][k]]+12
        w=(np.sin(2*np.pi*f(m)*y)+.25*np.sin(4*np.pi*f(m)*y))*np.exp(-y*2.6)*np.minimum(y/.01,1)*.035
        p=.3+.4*(k%2);out[a:a+l,0]+=w*(1-p);out[a:a+l,1]+=w*p
out*=(np.minimum(t/1.5,1)*np.clip((D-t)/3,0,1))[:,None]
out*=10**(-21/20)/np.abs(out).max()
w=wave.open(str(pathlib.Path(__file__).resolve().parent.parent/f'public/{NO}/bgm.wav'),'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes())
