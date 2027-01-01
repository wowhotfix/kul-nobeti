# Koyu çelik T1 kalkanı ve kılıcı ile boynuzlu T2 kaskının dokuları: PYTHONPATH=<scipy> python3 karakter/takim-doku.py <kalkan hazırlık> <kılıç hazırlık> <kask hazırlık> <tex>
import sys,numpy as np
from scipy.spatial import cKDTree
from PIL import Image,ImageFilter
ka,ki,ks,o=sys.argv[1:5];ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rd(f,z):return np.asarray(Image.open(f).convert('RGB').resize((z,z),Image.LANCZOS)).astype(np.float32)/255
def wr(c,f,q=82,k=None):
    im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8));im.save(f'{o}/{f}.webp',quality=q,method=6)
    if k:im.resize((im.width*k//im.height,k),Image.LANCZOS).save(f'{o}/{f}-k.webp',quality=q,method=6)
def boya(c):
    r,g,b=c[...,0],c[...,1],c[...,2];al=ss(.2,.42,(r-b)/np.maximum(r,.05))*ss(.2,.4,r);return c*(1+al[...,None]*np.array([.4,.15,-.4],np.float32))
# kalkan
wr(boya(rd(ka+'/renk.img',1536)),'kalkan1c-renk',82,768);m=rd(ka+'/orm.img',1024);wr(np.stack([0*m[...,0],np.clip(m[...,1],.28,1),m[...,2]],2),'kalkan1c-metal');wr(rd(ka+'/norm.img',1024),'kalkan1c-normal',84)
# kılıç: solda modelin dokusu, sağda namlunun önden görünüşü (kilic.mjs ile aynı ölçüler)
Z,G,ALT,YARIM=1024,256,.3,.0265;P,N,U=[np.fromfile(f'{ki}/{k}','f4').reshape(-1,w) for k,w in(('P',3),('N',3),('U',2))];I=np.fromfile(ki+'/I','u4').reshape(-1,3);rng=np.random.default_rng(1)
ar=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)*((P[I][...,1].mean(1)>.34)&(P[I][...,2].mean(1)>0)&(N[I][...,2].mean(1)>.3)&(abs(P[I][...,0]).mean(1)<.027));t=rng.choice(len(I),900000,p=ar/ar.sum());r=rng.random((900000,2));r=np.where(r.sum(1,keepdims=True)>1,1-r,r);w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)[...,None]
p=(P[I[t]]*w).sum(1);u=(U[I[t]]*w).sum(1);tree=cKDTree(p[:,:2]);gx,gy=np.meshgrid((np.arange(G)+.5)/G*2*YARIM-YARIM,1-(np.arange(Z)+.5)/Z*(1-ALT));_,q=tree.query(np.stack([gx.ravel(),np.maximum(gy.ravel(),.37)],1),k=6,workers=4)
def serit(f):
    a=np.asarray(Image.open(f'{ki}/{f}.img').convert('RGB')).astype(np.float32)/255;h=a.shape[0];v=(u*h).astype(int).clip(0,h-1);return a[v[:,1],v[:,0]][q].mean(1).reshape(Z,G,3)
bir=lambda f:np.hstack([rd(f'{ki}/{f}.img',Z),serit(f)]);c=boya(bir('renk'));c[:,Z:]*=1.15;wr(c,'kilic1c-renk',86);m=bir('orm');mv=ss(.03,.07,c[...,2]-c[...,0])*(1-ss(.25,.4,c.max(2)));mv[:,Z:]=0;wr(np.stack([0*mv,np.maximum(np.clip(m[...,1],.25,1),mv*.7),m[...,2]*(1-mv)],2),'kilic1c-metal');k=np.hstack([rd(ki+'/norm.img',Z),np.ones((Z,G,3),np.float32)*[.5,.5,1]]);wr(k,'kilic1c-normal',86)
# kask
c=rd(ks+'/renk.img',1536);wr(c,'kask2-renk',82,768);r,g,b=c[...,0],c[...,1],c[...,2];s=(r-b)/np.maximum(r,.05);q=g/np.maximum(r,.05)
k=ss(.55,.8,s)*ss(.32,.6,r)*ss(.17,.27,q);tas=ss(.6,.8,s)*ss(.3,.5,r)*(1-ss(.2,.3,q));k=np.maximum(k*(.5+.5*ss(.3,.62,q)),tas*.3);wr(np.stack([np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)).resize((1024,1024),Image.LANCZOS))/255.]*3,2),'kask2-kor',84);wr(rd(ks+'/norm.img',1024),'kask2-normal',84);print('kor %',(k>.25).mean()*100)
