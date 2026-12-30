# Zemin resminden kabartı dosyası çıkarır: tex/<ad>.webp -> tex/<ad>-k.webp (kırmızı-yeşil eğim, mavi yükseklik). Yaprak kartlarını da bu dosya çizer.
# Kullanım: python3 dunya/doku.py kabarti z-orman z-toprak z-tas   |   python3 dunya/doku.py yaprak
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G
def relief(name):
    a=np.asarray(Image.open(f'tex/{name}.webp').convert('RGB')).astype(float)/255;n=a.shape[0]
    blur=lambda x,s:G(x,s,mode='reflect')
    lum=a@[.3,.59,.11];mx=a.max(2);sat=(mx-a.min(2))/(mx+.02);green=np.clip((a[...,1]-np.maximum(a[...,0],a[...,2]))*5,0,1)
    # taş: rengi soluk ve komşusundan aydınlık yer; bitki: yeşil; ince ayrıntı: parlaklığın yakın çevreden farkı
    stone=blur(np.clip((.62 if name=='z-toprak' else .5)-sat,0,.35)/.35*np.clip((lum-.12)*6,0,1),n/170);stone=np.clip((stone-.35)*2.6,0,1)
    mid=blur(lum,n/170)-blur(lum,n/22);fine=lum-blur(lum,n/200)
    h=.30+.42*blur(stone,n/300)+.30*blur(green,n/250)*(.4+lum)+1.1*mid+.55*blur(fine,.7)
    if name.startswith('z-tas'): h=.35+.5*np.clip((blur(lum,n/220)-.13)*4,0,1)*(1-green)+1.*mid+.6*blur(fine,.7)
    lo,hi=np.percentile(h,[1,99]);h=np.clip((h-lo)/(hi-lo),0,1);k=n/512*5.5
    gx=np.gradient(blur(h,.6),axis=1)*k*1.0;gz=np.gradient(blur(h,.6),axis=0)*k
    out=np.stack([np.clip(-gx,-1,1)*.5+.5,np.clip(-gz,-1,1)*.5+.5,h],2)
    Image.fromarray((out*255+.5).astype('uint8')).save(f'tex/{name}-k.webp',quality=88,method=6);print(name,'taş payı',round(stone.mean(),2),'ortalama yükseklik',round(h.mean(),2))
def crisp(name):
    # 512'lik resmi 1024'e çıkarır; eksik ince ayrıntıyı resmin kendi küçültülmüş kopyasından alır
    im=Image.open(f'tex/{name}.webp').convert('RGB');b=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(float);t=np.asarray(im).astype(float);m=np.block([[[t],[t[:,::-1]]],[[t[::-1]],[t[::-1,::-1]]]]);hp=lambda x,q:x-G(x,(q,q,0),mode='mirror')
    o=b+hp(b,1.6)*1.1+hp(m@np.array([[.3],[.59],[.11]]),3.)*.62;Image.fromarray(o.clip(0,255).astype('uint8')).save(f'tex/{name}-net.webp',quality=80,method=6)
S=1024
def leaf(im,x,y,l,w,ang,tone,point=.62):
    # tek yaprak: iki yarısı farklı aydınlık, orta damar ve yan damarlar
    c,s=math.cos(ang),math.sin(ang);P=lambda u,v:(x+c*u-s*v,y+s*u+c*v);d=ImageDraw.Draw(im);N=14
    side=lambda q:[P(l*i/N,q*w*math.sin(math.pi*(i/N)**point)) for i in range(N+1)]
    a,b=side(1),side(-1);t=lambda k:(int(255*min(1,max(0,tone*k))),)*3+(255,)
    d.polygon(a+b[::-1],fill=t(1));d.polygon(b+[P(l,0),P(0,0)],fill=t(.86))
    for i in range(2,N-2,2):
        u=l*i/N;v=w*.75*math.sin(math.pi*(i/N)**point);d.line([P(u,0),P(u+l*.1,v)],fill=t(.8),width=2);d.line([P(u,0),P(u+l*.1,-v)],fill=t(.72),width=2)
    d.line([P(0,0),P(l*.95,0)],fill=t(1.22),width=3)
def finish(im,name):
    im=im.resize((512,512),Image.LANCZOS);a=np.asarray(im).astype(float);al=a[...,3:]/255
    # boş yerlerin rengi komşu yapraktan dolsun, uzakta siyah kenar çıkmasın
    c=a[...,:3]*al;w=al.copy();fill=c.copy()
    for s in (2,6,20,60):
        fw=np.stack([G(w[...,0],s)]*3,2);f=np.stack([G(c[...,i],s) for i in range(3)],2)/(fw+1e-6);need=(fill.sum(2,keepdims=True)<1);fill=np.where(need,f,fill)
    rgb=np.where(al>.02,a[...,:3],fill);Image.fromarray(np.dstack([rgb,a[...,3]]).clip(0,255).astype('uint8')).save(f'tex/{name}.webp',quality=86,method=6)
def leaves():
    R=random.Random(7)
    for name,count,l0,w0 in (('yaprak-genis',150,150,34),('yaprak-kucuk',190,105,30)):
        im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
        for i in range(9):
            a=i*.7;d.line([(S/2,S/2),(S/2+math.cos(a)*S*.36,S/2+math.sin(a)*S*.36)],fill=(70,62,52,255),width=7)
        for i in range(count):
            k=i/count;r=S*.44*math.sqrt(R.random())*(1-.25*k);a=R.random()*6.283;x=S/2+math.cos(a)*r*.82;y=S/2+math.sin(a)*r*.82
            leaf(im,x,y,l0*(.7+R.random()*.5)*.8,w0*(.8+R.random()*.4),a+R.uniform(-1,1),.38+.42*k+R.random()*.2)
        finish(im,name)
    im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im);src=Image.open('tex/Leaves_Pine.webp').convert('RGBA').split()[3].resize((S,S));m=np.asarray(src)>90
    # çam dalı: orta sap, yan sürgünler, her sürgünde iğneler; biçim eski yaprağın sınırında kalır
    rows=[(y,np.where(m[y])[0]) for y in range(0,S,4) if m[y].any()];top,bot=rows[0][0],rows[-1][0];box={y:(r.min(),r.max()) for y,r in rows};get=lambda y:box[min(box,key=lambda q:abs(q-y))]
    d.line([(S/2,bot),(S/2,top)],fill=(80,66,52,255),width=12)
    n=21
    for i in range(n):
        y=bot-(bot-top)*(i+.5)/n;L,Rr=get(y)
        for sgn,edge in ((-1,L),(1,Rr)):
            tipx=edge;w=abs(tipx-S/2);tipy=y-w*.42
            if w<14: continue
            m2=int(w/6)
            for j in range(m2+1):
                u=j/m2;px=S/2+(tipx-S/2)*u;py=y+(tipy-y)*u;base=math.atan2(tipy-y,tipx-S/2);tone=.42+.45*u+R.random()*.16
                for q in (-1,1):
                    a=base+q*(.75+R.random()*.35);ll=40*(1-.35*u)*(.8+R.random()*.5);v=int(255*min(1,tone*(1 if q<0 else .84)));d.line([(px,py),(px+math.cos(a)*ll,py+math.sin(a)*ll)],fill=(v,v,v,255),width=6)
            d.line([(S/2,y),(tipx,tipy)],fill=(105,92,74,255),width=5)
    finish(im,'yaprak-cam')
def spray():
    # yeni çamların dalı: altta sap, iki yana açılan ince sürgünler, aralarında boşluk
    R=random.Random(3);im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
    def twig(x,y,a,l,tone,need):
        n=int(l/7);px,py=x,y;pts=[(x,y)]
        for i in range(n):
            a+=R.uniform(-.03,.03);px+=math.cos(a)*7;py+=math.sin(a)*7;pts.append((px,py));u=i/n
            for q in (-1,1):
                for z in range(2):
                    b=a+q*(.45+R.random()*.55);ll=need*(1-.45*u)*(.7+R.random()*.5);v=int(255*min(1,(tone+.3*u)*(1.05 if q<0 else .8)*(.8+R.random()*.35)));d.line([(px,py),(px+math.cos(b)*ll,py+math.sin(b)*ll)],fill=(v,v,v,255),width=4)
        d.line(pts,fill=(96,80,62,255),width=7)
    up=-math.pi/2
    for i in range(8):
        u=i/8;y=S*(.93-.62*u);l=S*(.40-.24*u)
        for q in (-1,1):twig(S/2,y+q*14,up+q*(.98-.25*u)+R.uniform(-.08,.08),l*(.85+R.random()*.25),.42+.2*u,52)
    twig(S/2,S*.99,up,S*.93,.55,54);finish(im,'dal-cam')
if sys.argv[1]=='yaprak':leaves()
elif sys.argv[1]=='dal':spray()
elif sys.argv[1]=='net':
    for n in sys.argv[2:]:crisp(n)
else:
    for n in sys.argv[2:]:relief(n)
