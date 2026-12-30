# ChatGPT'nin çizdiği haritayı oyuna hazırlar: yol ve kıyıdaki piksel basamaklarını yumuşatır, küçültür.
# Kullanım: python3 dunya/harita-ciz.py <çizim.png> <harita-plani.png>
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as D,binary_erosion as E,binary_dilation as W
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((2048,2048))).astype(float);p=np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((2048,2048),0)).astype(int)
near=lambda c:np.abs(p-np.array(c)).sum(2)<40
road=near(p[1310,2*132]) if len(sys.argv)>3 else near((245,222,157));sea=near((41,120,230));print('yol',round(road.mean(),3),'su',round(sea.mean(),3))
def fill(img,keep):
    # tutulmayan yerler, en yakın tutulan yerin aynadaki karşılığıyla dolar; doku düz leke olmaz
    i=D(~keep,return_distances=False,return_indices=True);y,x=np.mgrid[:2048,:2048];u,v=(2*i[0]-y).clip(0,2047),(2*i[1]-x).clip(0,2047);ok=keep[u,v];u=np.where(ok,u,i[0]);v=np.where(ok,v,i[1]);return img[u,v]
smooth=lambda m,s:(G(m.astype(float),s)-.5)
out=a.copy()
for m,grow,s in((sea,9,6.5),(road,9,6.)):
    k=((smooth(m,s)*s*2.2)+.5).clip(0,1);inn=fill(out,E(m,iterations=grow));oth=fill(out,~W(m,iterations=grow));f=np.abs(D(m)-D(~m))<grow+8;mix=oth*(1-k[...,None])+inn*k[...,None]
    if m is road:mix*=1-(.5*np.exp(-((smooth(m,s)+.12)/.09)**2))[...,None]
    else:mix+=(np.exp(-((smooth(m,s)-.14)/.13)**2)*.45)[...,None]*(np.array([92,190,178])-mix)
    e=(G(f.astype(float),2)).clip(0,1)[...,None];out=out*(1-e)+mix*e
im=Image.fromarray(out.clip(0,255).astype('uint8'));im.resize((1200,1200),Image.LANCZOS).save('dunya/harita.webp',quality=80,method=6);im.crop((380,520,1180,1320)).save('/tmp/m2.png');Image.fromarray(a.astype('uint8')).crop((380,520,1180,1320)).save('/tmp/m1.png')
