# Düzgün çim zemini çizer: tex/z-cim.webp (renk) ve tex/z-cim-k.webp (kırmızı-yeşil eğim, mavi yükseklik). Resim bu oyun için çizilir, dışarıdan parça yoktur.
# Kullanım: python3 dunya/cim.py
import math,random
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G
S=1536;R=random.Random(7);im=Image.new('RGB',(S,S),(46,52,26));hi=Image.new('L',(S,S),40);d=ImageDraw.Draw(im);e=ImageDraw.Draw(hi)
soft=lambda s,q:(lambda a:(a-a.mean())/a.std())(G(np.random.default_rng(q).random((256,256)),s,mode='wrap'));A,B=soft(9,1),soft(22,2)
n=64000
for i in range(n):
    k=i/n;x,y=R.random()*S,R.random()*S;u=A[int(y/S*256)%256,int(x/S*256)%256];v=B[int(y/S*256)%256,int(x/S*256)%256]
    a=R.gauss(-1.57,1.15)+v*.5;l=R.uniform(26,46)*(1+.1*u);w=R.uniform(2.2,3.8);b=a+R.uniform(-.5,.5)
    t=(.62+.5*k+R.uniform(-.09,.09)+.05*u);dry=R.random()<.035;c=(150,140,84) if dry else (98+9*v,118+4*u,60)
    m=(x+math.cos(a)*l*.55,y+math.sin(a)*l*.55);q=(m[0]+math.cos(b)*l*.45,m[1]+math.sin(b)*l*.45);o=(-math.sin(a)*w,math.cos(a)*w)
    for dx in((0,) if 60<x<S-60 else (0,S,-S)):
        for dy in((0,) if 60<y<S-60 else (0,S,-S)):
            P=lambda p,f:(p[0]+dx+o[0]*f,p[1]+dy+o[1]*f)
            f=lambda z:tuple(int(min(255,max(0,j*t*z))) for j in c);h=lambda z:int(min(255,(70+150*k)*z))
            d.polygon([P((x,y),.5),P(m,.5),P(m,-.5),P((x,y),-.5)],fill=f(.78));d.polygon([P(m,.5),P(q,0),P(m,-.5)],fill=f(1.12))
            e.polygon([P((x,y),.5),P(m,.5),P(m,-.5),P((x,y),-.5)],fill=h(.8));e.polygon([P(m,.5),P(q,0),P(m,-.5)],fill=h(1.05))
im.resize((768,768),Image.LANCZOS).save('tex/z-cim.webp',quality=80,method=6)
h=np.asarray(hi.resize((512,512),Image.LANCZOS)).astype(float)/255;lo,up=np.percentile(h,[1,99]);h=((h-lo)/(up-lo)).clip(0,1);g=G(h,.7,mode='wrap')*3.2
gx,gz=np.gradient(g,axis=1),np.gradient(g,axis=0);Image.fromarray((np.stack([(-gx).clip(-1,1)*.5+.5,(-gz).clip(-1,1)*.5+.5,h*.5+.25],2)*255+.5).astype('uint8')).save('tex/z-cim-k.webp',quality=86,method=6)
