# N haritasındaki çizimi, değişen araziye göre yamalar: yeni göl, yeni dağ ve kalkan dağların yeri aynı çizimin dokularıyla dolar.
# Kullanım: python3 dunya/harita-yama.py <eski kurt.json> <yeni kurt.json> <eski harita.webp>
import sys,json,re,random,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as D,binary_dilation as W,binary_erosion as E,label,rotate,zoom
S=1200;rnd=random.Random(5)
def plan(f):
    g=bytearray()
    for k,n in re.findall(r'([A-H])([0-9a-z]+)',json.load(open(f))['g']):g+=bytes([ord(k)-65])*int(n,36)
    i=(np.arange(S)*512//S);return np.frombuffer(bytes(g),np.uint8).reshape(512,512)[i][:,i]
a,b=plan(sys.argv[1]),plan(sys.argv[2]);im=np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float);out=im.copy();src=im.copy()
soft=lambda m,s:np.clip((G(m.astype(float),s)-.5)*s*1.6+.5,0,1)
def patch(mask,ok,feather=5):
    # dokunun aynısını başka yerden kaydırarak getirir; her parçaya kendi kaynağı bulunur
    L,n=label(W(mask,iterations=feather*2))
    for i in range(1,n+1):
        ys,xs=np.nonzero(L==i);step=70
        for y0 in range(ys.min(),ys.max()+1,step):
            for x0 in range(xs.min(),xs.max()+1,step):
                box=np.zeros((S,S),bool);box[max(0,y0-14):y0+step+14,max(0,x0-14):x0+step+14]=1;t=box&(L==i)
                if not t.any():continue
                ty,tx=np.nonzero(t);best=None
                for _ in range(900):
                    dy,dx=rnd.randrange(-500,500),rnd.randrange(-700,700);y,x=ty+dy,tx+dx
                    if y.min()<0 or x.min()<0 or y.max()>=S or x.max()>=S:continue
                    k=ok[y,x].mean()
                    if best is None or k>best[0]:best=(k,dy,dx)
                    if k==1:break
                k,dy,dx=best;w=np.zeros((S,S));w[ty,tx]=1;w=G(w,5)*soft(mask,feather);yy,xx=np.nonzero(w>.004);f=np.clip(w[yy,xx]*1.9,0,1)[:,None]
                sy,sx=np.clip(yy+dy,0,S-1),np.clip(xx+dx,0,S-1);out[yy,xx]=out[yy,xx]*(1-f)+src[sy,sx]*f
far=lambda m,r:~W(m,iterations=r)
# 1) kalkan dağ: çevresindeki türün dokusu
gone=(a==5)&(b!=5)&(b!=4)
for k in range(8):
    m=gone&(b==k)
    if k!=3 and m.sum()>60:patch(W(m,iterations=7)&(a!=3)&(b!=3),(a==k)&far((a!=k),9),4)
# 2) göl: açık deniz dokusu, kıyıda turkuaz kuşak
L,n=label(b==4);sea=L==L[2,2];lake=(b==4)&~sea;newL,_=label(lake);touch=np.unique(newL[(a!=4)&lake]);m=np.isin(newL,touch[touch>0]);m=soft(m,6)>.5
ys,xs=np.nonzero(W(m,iterations=12));dy,dx=40-ys.min(),0
ocean=im[:110].copy();tile=np.concatenate([ocean,ocean[::-1]],0);tex=np.tile(tile,(S//220+1,1,1))[:S]
d=D(m)-D(~m);wat=tex*.9+np.array([6,20,20]);rim=np.exp(-np.clip(d,0,99)/9.)[...,None]*.62;wat=wat*(1-rim)+np.array([78,158,148])*rim
f=np.clip((d+1.5)/3,0,1)[...,None];edge=np.exp(-((d+2.5)/2.2)**2)[...,None]*.45;out=out*(1-edge*(1-f));out=out*(1-f)+wat*f
# 3) dağ: çizimdeki dağların kesiti, maske dolana kadar üst üste dizilir
M=a==5;L,n=label(M);st=[]
for i in range(1,n+1):
    c=L==i
    if c.sum()<1500:continue
    y,x=np.nonzero(c);p=8;y0,y1,x0,x1=y.min()-p,y.max()+p,x.min()-p,x.max()+p;al=soft(W(c[y0:y1,x0:x1],iterations=1),2.2);st.append(np.dstack([im[y0:y1,x0:x1],al*255]))
need=(b==5)&(a!=5);need=E(need,iterations=2);put=[]
left=need.copy()
while left.sum()>160 and len(put)<90:
    y,x=np.nonzero(left);i=rnd.randrange(len(y));cy,cx=y[i],x[i];win=need[max(0,cy-45):cy+45,max(0,cx-45):cx+45];wy,wx=np.nonzero(win);ang=.5*np.degrees(np.arctan2(2*np.cov(wx,wy)[0,1],np.var(wx)-np.var(wy)))
    s=rnd.choice(st);sy,sx=np.nonzero(s[...,3]>128);own=.5*np.degrees(np.arctan2(2*np.cov(sx,sy)[0,1],np.var(sx)-np.var(sy)))
    if rnd.random()<.5:s=s[:,::-1];own=-own
    if abs((ang-own+90)%180-90)>34:
        if rnd.random()<.97:continue
    r=rotate(s,(own-ang+90)%180-90,reshape=True,order=1);z=rnd.uniform(.5,.66);r=zoom(r,(z,z,1),order=1);put.append((cy,cx,r));h,w=r.shape[:2];t=np.zeros((S,S),bool);Y,X=cy-h//2,cx-w//2;ya,xa=max(0,Y),max(0,X);yb,xb=min(S,Y+h),min(S,X+w);t[ya:yb,xa:xb]=r[ya-Y:yb-Y,xa-X:xb-X,3]>150;left&=~t
keep=soft(W((b==5),iterations=7),3)*np.clip((D(b!=3)-3)/4,0,1)*np.clip((D(~m)-2)/4,0,1)
for cy,cx,r in sorted(put,key=lambda p:p[0]):
    h,w=r.shape[:2];Y,X=cy-h//2,cx-w//2;ya,xa=max(0,Y),max(0,X);yb,xb=min(S,Y+h),min(S,X+w);q=r[ya-Y:yb-Y,xa-X:xb-X];f=(q[...,3]/255*keep[ya:yb,xa:xb]).clip(0,1)[...,None];out[ya:yb,xa:xb]=out[ya:yb,xa:xb]*(1-f)+q[...,:3]*f
# yolun değişmediği yerde yol aynen kalır
road=soft((a==3)&(b==3),3)[...,None];out=out*(1-road)+im*road
Image.fromarray(out.clip(0,255).astype('uint8')).save('dunya/harita.webp',quality=80,method=6);print('kesit',len(put),'kalan',left.sum())
