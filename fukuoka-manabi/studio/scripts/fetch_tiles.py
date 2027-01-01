# 地理院タイルを結合して1枚にする
import math,sys,urllib.request,io,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def fetch(layer,ext,z,lon0,lat1,lon1,lat0,out):
  n=2**z;X=lambda lo:(lo+180)/360*n;Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
  x0,x1,y0,y1=X(lon0),X(lon1),Y(lat1),Y(lat0)
  tx=range(int(x0),int(x1)+1);ty=range(int(y0),int(y1)+1)
  im=Image.new('RGB',(len(tx)*256,len(ty)*256),(120,120,120));miss=0
  def g(a):
    x,y=a
    try: return a,urllib.request.urlopen(urllib.request.Request(f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{x}/{y}.{ext}',headers={'User-Agent':'edu-video/1.0'}),timeout=20).read()
    except Exception: return a,None
  for (x,y),b in ThreadPoolExecutor(8).map(g,[(x,y) for x in tx for y in ty]):
    if b: 
      t=Image.open(io.BytesIO(b)).convert('RGBA');bg=Image.new('RGBA',t.size,(120,120,120,255));bg.alpha_composite(t);im.paste(bg.convert('RGB'),((x-tx[0])*256,(y-ty[0])*256))
    else: miss+=1
  ox,oy=tx[0]*256,ty[0]*256
  im=im.crop((int(x0*256-ox),int(y0*256-oy),int(x1*256-ox),int(y1*256-oy)));im.save(out,quality=92)
  print(out,im.size,'missing',miss,'of',len(tx)*len(ty))
if __name__=='__main__':
  b=(130.385,33.625,130.475,33.560)
  for l,e,o in(("seamlessphoto","jpg","now"),("ort_old10","png","s36"),("gazo1","jpg","s49")): fetch(l,e,15,*b,f"map/{o}.jpg")
