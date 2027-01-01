# pisir.mjs'in küçülttüğü kalkana yeni doku bölünmesi açar, ham modelin renk, pürüz ve normalini ona aktarır: PYTHONPATH=<xatlas, scipy> python3 karakter/pisir.py <hazırlık klasörü> <üçgen> <boy> <çıktı.bin>
import sys,json,struct,numpy as np,xatlas
from scipy.spatial import cKDTree
from PIL import Image
d,tri,boy,out=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4];Z=1536;rng=np.random.default_rng(1)
f=lambda n,t,w:np.fromfile(f'{d}/{n}',t).reshape(-1,w);birim=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
HP,HN,HU,HI=f('HP','f4',3),f('HN','f4',3),f('HU','f4',2),f('HI','u4',3);LP,LI=f(f'L{tri}P','f4',3),f(f'L{tri}I','u4',3)
e=np.cross(LP[LI[:,1]]-LP[LI[:,0]],LP[LI[:,2]]-LP[LI[:,0]]);LN=np.zeros_like(LP)
for k in range(3):np.add.at(LN,LI[:,k],e)
LN=birim(LN);A=xatlas.Atlas();A.add_mesh(LP,LI,LN);c=xatlas.ChartOptions();c.max_iterations=3;c.max_cost=4.;p=xatlas.PackOptions();p.resolution=Z;p.padding=6;A.generate(c,p);vm,I,U=A[0];P,N=LP[vm],LN[vm];I=I.astype(int);print('ada',A.chart_count,'köşe',len(P),'dolu',A.utilization)
def teget(P,U,I):
    a,b=P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]];s,t=U[I[:,1]]-U[I[:,0]],U[I[:,2]]-U[I[:,0]];D=s[:,0]*t[:,1]-t[:,0]*s[:,1];D=np.where(abs(D)<1e-14,1e-14,D)[:,None]
    return (a*t[:,1:]-b*s[:,1:])/D,(b*s[:,:1]-a*t[:,:1])/D
def eksen(T,B,n):T=birim(T-n*(T*n).sum(-1,keepdims=True));B=birim(B-n*(B*n).sum(-1,keepdims=True));return T,B
# ham yüzeyden alan payına göre örnekler
ar=np.linalg.norm(np.cross(HP[HI[:,1]]-HP[HI[:,0]],HP[HI[:,2]]-HP[HI[:,0]]),axis=1);M=2600000;t=np.searchsorted(np.cumsum(ar)/ar.sum(),rng.random(M)).clip(0,len(HI)-1);r=rng.random((M,2));r=np.where(r.sum(1,keepdims=True)>1,1-r,r);w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)[...,None]
X=lambda a:(a[HI[t]]*w).sum(1);sp,sn,su=X(HP),birim(X(HN)),X(HU);doku=[np.asarray(Image.open(f'{d}/{k}.img').convert('RGB')) for k in('renk','orm','norm')];h=doku[0].shape[0]
ix=(su*h).astype(int).clip(0,h-1);col,orm,nm=[q[ix[:,1],ix[:,0]].astype(np.float32)/255 for q in doku];T,B=teget(HP,HU,HI);T,B=eksen(T[t],B[t],sn);nm=nm*2-1;yon=birim(T*nm[:,:1]-B*nm[:,1:2]+sn*nm[:,2:])
# sade modelin her doku noktası, ham yüzeyin aynı yöne bakan en yakın yerinden okunur
poz=np.zeros((Z,Z,3),np.float32);nor=poz.copy();yuz=np.full((Z,Z),-1)
for k,v in enumerate(I):
    q=U[v]*Z;x0,y0=np.floor(q.min(0)-1).astype(int).clip(0,Z-1);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,Z-1);gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);D=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(D)<1e-9:continue
    b=((gx-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(gy-q[0,1]))/D;g=((q[1,0]-q[0,0])*(gy-q[0,1])-(gx-q[0,0])*(q[1,1]-q[0,1]))/D;ic=(b>=0)&(g>=0)&(b+g<=1);j,i=np.nonzero(ic);W=np.stack([1-b-g,b,g],-1)[j,i];poz[y0+j,x0+i]=W@P[v];nor[y0+j,x0+i]=W@N[v];yuz[y0+j,x0+i]=k
j,i=np.nonzero(yuz>=0);n=birim(nor[j,i]);tree=cKDTree(np.hstack([sp,sn*.02]),balanced_tree=False,compact_nodes=False);_,q=tree.query(np.hstack([poz[j,i],n*.02]),k=3,workers=4)
T,B=teget(P,U,I);T,B=eksen(T[yuz[j,i]],B[yuz[j,i]],n);y=birim(yon[q].mean(1));nn=birim(np.stack([(y*T).sum(1),-(y*B).sum(1),np.maximum((y*n).sum(1),.15)],1))*.5+.5
_,(yj,yi)=__import__('scipy.ndimage',fromlist=['x']).distance_transform_edt(yuz<0,return_indices=True)
for ad,v in(('renk2',col[q].mean(1)),('orm2',orm[q].mean(1)),('norm2',nn)):
    o=np.zeros((Z,Z,3),np.float32);o[j,i]=v;Image.fromarray((o[yj,yi].clip(0,1)*255).astype(np.uint8)).save(f'{d}/{ad}.png')
lo,hi=P.min(0),P.max(0);s=boy/(hi[1]-lo[1]);o=(lo+hi)/2;o[2]=P[np.hypot(*(P-o)[:,:2].T)<.12,2].min();P=(P-o)*s;E=float(abs(P).max());buf=b''
def ekle(a):
    global buf;k=len(buf);buf+=a.tobytes();buf+=b'\0'*(-len(buf)%4);return k
m=dict(name='kalkan',n=len(P),i=I.size,e=E,p=ekle(np.round(P/E*32767).astype('<i2')),q=ekle(np.round(np.hstack([N,N[:,:1]*0])*127).astype('i1')),u=ekle(np.round(U.clip(0,1)*65535).astype('<u2')),uv=[0,0,1,1],x=ekle(I.astype('<u2')))
h=json.dumps({'meta':[m]}).encode();h+=b' '*(-len(h)%4);open(out,'wb').write(struct.pack('<I',len(h))+h+buf);print('bayt',len(h)+4+len(buf))
