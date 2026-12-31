# Savaş atı 2. adım: python3 -I at/dose.py pc|tel <boya boyu> <hazırlık klasörü> (pip: numpy scipy pillow xatlas)
# küçük ağa yeni döşeme açar, 5 milyonluk aslından rengi, metali ve kabartmayı basar
import numpy as np,json,sys,xatlas
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
ad,S=sys.argv[1],int(sys.argv[2]);R=S*2
D=sys.argv[3]+'/'
P=np.fromfile(D+'P.bin','f4').reshape(-1,3);N=np.fromfile(D+'N.bin','i1').reshape(-1,4)[:,:3]/127.;U=np.fromfile(D+'U.bin','f4').reshape(-1,2)
m=json.load(open(D+ad+'.json'));p=np.array(m['p'],'f4').reshape(-1,3);n=np.array(m['n'],'f4').reshape(-1,3);I=np.array(m['i']).reshape(-1,3)
_,a,b=np.unique(np.round(p,5),axis=0,return_index=True,return_inverse=True);b=b.ravel();p=p[a];I=b[I]
I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
t=cKDTree(P)
# köşe normali: alan ağırlıklı, aslına yakın
fn=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]);vn=np.zeros_like(p)
for k in range(3):np.add.at(vn,I[:,k],fn)
vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12
at=xatlas.Atlas();at.add_mesh(p,I.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=4;co.normal_deviation_weight=.8;co.max_cost=8
po=xatlas.PackOptions();po.resolution=S;po.padding=3;po.bruteForce=True;po.bilinear=True;at.generate(co,po);vm,F,uv=at[0]
print(ad,'köşe',len(vm),'üçgen',len(F),'ada',at.chart_count,'doluluk',at.utilization,at.width,at.height)
k_=S/np.sqrt(at.width*at.height);WW,HH=int(at.width*k_/4)*4,int(at.height*k_/4)*4;print('boya',WW,HH);RW,RH=WW*2,HH*2;q=p[vm];qn=vn[vm];F=F.astype(int)
# ince tutamlarda iki yüzün normali birbirini götürür: o köşeler kendi adasının yönünü alır
g=np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]]);an=np.zeros_like(q)
for k in range(3):np.add.at(an,F[:,k],g)
al=np.linalg.norm(an,axis=1,keepdims=True);an/=al+1e-20;kot=((an*qn).sum(1)<.35)&(al[:,0]>1e-12);qn=qn.copy();qn[kot]=an[kot];bos=np.linalg.norm(qn,axis=1)<.5;qn[bos]=N[t.query(q[bos])[1]];print('düzelen normal',kot.sum(),bos.sum())
# üçgen teğetleri
e1,e2=q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]];d1,d2=(uv[F[:,1]]-uv[F[:,0]])*[WW,HH],(uv[F[:,2]]-uv[F[:,0]])*[WW,HH]
det=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];det[abs(det)<1e-12]=1e-12
T=(e1*d2[:,1:]-e2*d1[:,1:])*[1]/det[:,None];B=(e2*d1[:,:1]-e1*d2[:,:1])/det[:,None]
tri=np.full((RH,RW),-1,int);ba=np.zeros((RH,RW,3),'f4')
X=uv*[RW,RH]
for f,(i,j,k) in enumerate(F):
  A,Bq,C=X[i],X[j],X[k];x0,y0=np.floor(np.minimum(np.minimum(A,Bq),C)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(A,Bq),C)).astype(int)
  x0=max(x0,0);y0=max(y0,0);x1=min(x1,RW-1);y1=min(y1,RH-1)
  if x1<x0 or y1<y0:continue
  gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(Bq[1]-C[1])*(A[0]-C[0])+(C[0]-Bq[0])*(A[1]-C[1])
  if abs(d)<1e-9:continue
  w0=((Bq[1]-C[1])*(gx-C[0])+(C[0]-Bq[0])*(gy-C[1]))/d;w1=((C[1]-A[1])*(gx-C[0])+(A[0]-C[0])*(gy-C[1]))/d;w2=1-w0-w1
  M=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4);yy,xx=gy[M].astype(int),gx[M].astype(int);tri[yy,xx]=f;ba[yy,xx]=np.stack([w0[M],w1[M],w2[M]],1)
ys,xs=np.nonzero(tri>=0);f=tri[ys,xs];w=ba[ys,xs][:,:,None]
pp=(q[F[f]]*w).sum(1);nn=(qn[F[f]]*w).sum(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
# en yakın 12 aday, yönü tutan kazanır
dd,ii=t.query(pp,k=12,workers=-1);sc=dd+.012*(1-np.einsum('nkc,nc->nk',N[ii],nn));best=ii[np.arange(len(ii)),sc.argmin(1)]
print('uzaklık ort/99',dd[:,0].mean(),np.percentile(dd[:,0],99))
def ornek(yol):
  im=np.asarray(Image.open(D+yol).convert('RGB'));h,wd=im.shape[:2];u=U[best]
  return im[np.clip((u[:,1]*h).astype(int),0,h-1),np.clip((u[:,0]*wd).astype(int),0,wd-1)]
hn=N[best];hn=hn/(np.linalg.norm(hn,axis=1,keepdims=True)+1e-9)
tt=T[f];tt=tt-nn*(tt*nn).sum(1,keepdims=True);tt/=np.linalg.norm(tt,axis=1,keepdims=True)+1e-12;bb=np.cross(nn,tt);bb*=np.sign((bb*B[f]).sum(1,keepdims=True))
ts=np.stack([(hn*tt).sum(1),(hn*bb).sum(1),np.maximum((hn*nn).sum(1),.15)],1);ts/=np.linalg.norm(ts,axis=1,keepdims=True)
def yaz(v,son,ql):
  im=np.zeros((RH,RW,3),'f4');im[ys,xs]=v;_,(iy,ix)=distance_transform_edt(tri<0,return_indices=True);im=im[iy,ix]
  im=im.reshape(HH,2,WW,2,3).mean((1,3));Image.fromarray(np.clip(im+.5,0,255).astype('u1')).save(D+ad+son+'.webp',quality=ql,method=6)
ts=np.nan_to_num(ts,nan=0);yaz(ornek('renk.jpg'),'-renk',88);yaz(ornek('orm.jpg'),'-orm',80);yaz(ts*127.5+127.5,'-norm',88)
np.savez(D+ad+'.npz',p=q,n=qn,uv=uv,F=F)
