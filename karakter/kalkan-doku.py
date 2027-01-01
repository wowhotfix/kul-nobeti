# Kalkan dokuları: python3 -I karakter/kalkan-doku.py <t1 hazırlık> <t2 hazırlık (pisir.py çıktısı)> <tex> [<t1 kılıç hazırlık>]. metal: G pürüz, B metal. kor: parlama haritası (çatlaklar ve kurdun gözleri)
import sys,numpy as np
from PIL import Image,ImageFilter
a,b,o=sys.argv[1:4];kil=sys.argv[4:];ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rd(f,z):return np.asarray(Image.open(f).convert('RGB').resize((z,z),Image.LANCZOS)).astype(np.float32)/255
def wr(c,f,q=82,k=None):
    im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8));im.save(f'{o}/{f}.webp',quality=q,method=6)
    if k:im.resize((k,k),Image.LANCZOS).save(f'{o}/{f}-k.webp',quality=q,method=6)
c=rd(a+'/renk.img',1536);r,g,m=c[...,0],c[...,1],c[...,2];altin=ss(.2,.42,(r-m)/np.maximum(r,.05))*ss(.25,.45,r);mavi=ss(.02,.06,m-r)*(1-ss(.3,.42,c.max(2)));wr(c*(1+altin[...,None]*np.array([.3,.08,-.5],np.float32))*(1+mavi[...,None]*np.array([-.45,.05,.3],np.float32)),'kalkan1b-renk',82,768)
c=rd(a+'/renk.img',1024);bez=ss(.03,.08,c[...,2]-c[...,0])*(1-ss(.3,.42,c.max(2)));m=rd(a+'/orm.img',1024);wr(np.stack([0*bez,np.maximum(np.clip(m[...,1],.28,1),bez*.5),m[...,2]*(1-bez)],2),'kalkan1b-metal');wr(rd(a+'/norm.img',1024),'kalkan1b-normal',84)
c=rd(b+'/renk2.png',1536);wr(c,'kalkan2-renk',82,768);r,g,m=c[...,0],c[...,1],c[...,2];s=(r-m)/np.maximum(r,.05);q=g/np.maximum(r,.05)
k=ss(.55,.8,s)*ss(.32,.6,r)*ss(.17,.27,q);goz=ss(.55,.75,s)*ss(.2,.34,r)*(1-ss(.25,.4,q));k=np.maximum(k*(.5+.5*ss(.3,.62,q)),goz*.7);k=np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)).resize((1024,1024),Image.LANCZOS))/255.
wr(np.stack([k]*3,2),'kalkan2-kor',84);wr(rd(b+'/norm2.png',1024),'kalkan2-normal',84);print('altın %',altin.mean()*100,'kor %',(k>.3).mean()*100,'göz %',(goz>.3).mean()*100)
if kil:
    c=rd(kil[0]+'/renk.img',1024);r,g,m=c[...,0],c[...,1],c[...,2];al=ss(.2,.42,(r-m)/np.maximum(r,.05))*ss(.2,.4,r);mavi=ss(.04,.08,m-r)*(1-ss(.3,.42,c.max(2)))
    wr(c*(1+al[...,None]*np.array([.45,.15,-.45],np.float32))*(1+mavi[...,None]*np.array([-.4,.05,.35],np.float32)),'kilic1b-renk',84);q=rd(kil[0]+'/orm.img',1024);wr(np.stack([0*al,np.maximum(np.clip(q[...,1],.25,1),mavi*.7),q[...,2]*(1-mavi)],2),'kilic1b-metal');wr(rd(kil[0]+'/norm.img',1024),'kilic1b-normal',84)
