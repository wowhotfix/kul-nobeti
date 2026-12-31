# Savaş atına iskelet giydirir: python3 -I at/giydir.py at.bin <hazırlık klasörü> at2.bin
# DİKKAT: Bu modelin kaynağı Tripo AI'nin ücretsiz çıktısıdır. TİCARİ KULLANIMA UYGUN DEĞİL, SATIŞTAN ÖNCE DEĞİŞTİR.
# Hareketler at.bin'den (Quaternius, CC0) gelir: gövde açıları aynen, bacaklar yeni ölçüye göre yeniden çözülür, nallar yere basar.
# Hazırlık klasörü: at/kucult.mjs ve at/dose.py çıktıları (pc.npz, tel.npz, P/U.bin, renk.jpg, orm.jpg)
import json,sys,struct,numpy as np
from scipy.spatial import cKDTree
from PIL import Image
src,D,OUT=sys.argv[1:4];d=open(src,'rb').read();nj=struct.unpack('<I',d[:4])[0];J=json.loads(d[4:4+nj]);blob0=d[4+nj:]
OB=[b for b in J['bones'] if not b[0].startswith('Ear')];keep=[i for i,b in enumerate(J['bones']) if not b[0].startswith('Ear')];nm=[b[0] for b in OB];ix={n:i for i,n in enumerate(nm)}
par=[(-1 if b[1]<0 else ix[J['bones'][b[1]][0]]) for b in OB];R0=np.array([b[2] for b in OB])
S=5.35;YAW=np.arctan2(.080,.485);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def yaw(p,a,c=(0,0)):
  a=np.asarray(a);x,z=p[:,0]-c[0],p[:,2]-c[1];q=p.copy();q[:,0]=c[0]+x*np.cos(a)-z*np.sin(a);q[:,2]=c[1]+z*np.cos(a)+x*np.sin(a);return q
A1,A2=np.radians(9),np.radians(13)
def duz(p,n):
  # model gövdeden 9 derece yan durur, başı da sola dönüktür: ikisi de düzelir
  p=yaw(p,YAW);n=yaw(n,YAW);p=p-[MID,0,0]
  h=sm(.3,.38,p[:,2])*sm(.12,.2,p[:,1]);u=(p[:,1]-.05)*.75+(p[:,2]-.18)*.66;w=sm(.02,.2,u)*sm(.02,.12,p[:,1])*(p[:,2]>.05)
  p=yaw(p,h*A2,(.012,.33));n=yaw(n,h*A2);p=yaw(p,w*A1,(0,.2));n=yaw(n,w*A1);return p,n
MID=0;P=np.fromfile(D+'/P.bin','f4').reshape(-1,3);U=np.fromfile(D+'/U.bin','f4').reshape(-1,2);t0=cKDTree(P)
Q=yaw(P[::7].astype(float),YAW);MID=np.mean([np.median(Q[(abs(Q[:,1]+.25)<.03)&(Q[:,2]>.1)][:,0]),0]) if 0 else 0
def leg(q,y,front,side,h=.012):
  s=q[(abs(q[:,1]-y)<h)&((q[:,2]>.1) if front else ((q[:,2]<-.05)&(q[:,2]>-.34)))];s=s[(s[:,0]>0) if side>0 else (s[:,0]<0)];return (s.min(0)+s.max(0))/2
MID=np.mean([leg(Q,-.25,f,s)[0] for f in (0,1) for s in (1,-1)]);print('orta',MID);Q,_=duz(P[::7].astype(float),np.zeros((len(P[::7]),3)))
B={}
def put(n,y,z,x=0):B[n]=np.array([x,y,z])
put('Back',.14,-.2);put('Torso',.11,-.1);put('Torso2',.09,.03);put('Torso3',.08,.15);put('Neck1',.1,.18);put('Neck2',.17,.215);put('Neck3',.25,.265);put('Head',.32,.32)
for k,(y,z) in enumerate([(.2,-.25),(.2,-.3),(.2,-.34),(.16,-.385),(.08,-.405),(-.02,-.42),(-.13,-.43)]):put('Tail%d'%(k+1),y,z)
for q,s in (('L',1),('R',-1)):
  f=lambda y,fr:leg(Q,y,fr,s);a=f(-.1,1)
  put('FrontShoulder_'+q,.02,a[2]-.01,a[0]*.6);B['FrontUpperLeg_'+q]=np.array([a[0],.0,a[2]-.01]);B['FrontLowerLeg_'+q]=f(-.19,1);B['IKFrontLeg_'+q]=f(-.34,1);B['FF_'+q]=f(-.395,1)
  h=f(-.155,0);put('BackShoulder_'+q,.13,h[2]+.06,h[0]*.3);put('BackLeg_'+q,.12,h[2]+.055,h[0]*.9);put('BackUpperLeg_'+q,-.005,h[2]+.085,h[0]);B['BackLowerLeg_'+q]=h;B['IKBackLeg_'+q]=f(-.34,0);B['FFB_'+q]=f(-.395,0)
GR=.4236
R1=np.array([(B[n]+[0,GR,0])*S if n in B else R0[i] for i,n in enumerate(nm)])
for n,r in zip(nm,R1):print(n,r.round(2),R0[ix[n]].round(2))
# --- ağırlıklar
im=np.asarray(Image.open(D+'/renk.jpg').convert('RGB')).astype(int);om=np.asarray(Image.open(D+'/orm.jpg').convert('RGB')).astype(int)
def samp(I,u):h,w=I.shape[:2];return I[np.clip((u[:,1]*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1)]
def zincir(p,ks,ek=None):
  # çoklu çizgide en yakın yerin iki komşu kemiğe yumuşak payı
  X=np.array([B[k] for k in ks]+([ek] if ek is not None else []));best=np.full(len(p),1e9);par_=np.zeros(len(p))
  for i in range(len(X)-1):
    v=X[i+1]-X[i];u=np.clip((p-X[i])@v/(v@v),0,1);r=np.linalg.norm((p-X[i]-u[:,None]*v)*[.4,1,1],axis=1);m=r<best;best[m]=r[m];par_[m]=i+u[m]
  W=np.zeros((len(p),len(nm)));c=par_-.5
  for i,k in enumerate(ks):
    W[:,ix[k]]=np.clip(1-abs(c-i),0,1) if 0<i<len(ks)-1 else (np.clip(1-(c-i),0,1) if i==0 else np.clip(1+(c-i),0,1))
  return W,best
def agirlik(p,col,orm):
  x,y,z=p.T;red=(col[:,0]>60)&(col[:,0]>2*col[:,2])&(col[:,0]>1.9*col[:,1]);metal=(orm[:,2]>90)&(y>-.13)
  g=np.zeros((len(p),len(nm)));ks=['Back','Torso','Torso2','Torso3'];zs=[-.17,-.04,.09,.16]
  for i,k in enumerate(ks):
    e=np.ones(len(p))
    if i:e*=np.clip((z-zs[i-1])/(zs[i]-zs[i-1]),0,1)
    if i<3:e*=np.clip((zs[i+1]-z)/(zs[i+1]-zs[i]),0,1)
    g[:,ix[k]]=e
  g/=g.sum(1,keepdims=True)
  nw,_=zincir(p,['Torso3','Neck1','Neck2','Neck3','Head'],np.array([0,.17,.46]))
  yele=(col[:,0]>45)&(col[:,0]>1.8*col[:,2])&red&(z>.08)
  a=sm(.03,.15,(y-.05)*.75+(z-.16)*.66)*sm(.05,.13,z);a*=sm(.1,.21,y);a=np.where(yele,np.maximum(a,sm(-.05,.12,y)),a);a=np.where((metal|(col[:,0]>1.15*col[:,2]))&~red&(y<.19)&(z<.36),0,a) # göğüs zırhı gövdeye bağlı kalır
  g=g*(1-a)[:,None]+nw*a[:,None]
  tw,_=zincir(p,['Back']+['Tail%d'%i for i in range(1,8)],np.array([0,-.28,-.43]));a=np.where((z<-.27)&(red|(z<-.33)),sm(-.25,-.3,z),0);g=g*(1-a)[:,None]+tw*a[:,None]
  for fr in (1,0):
    Lw=[];Dd=[]
    for q in 'LR':
      c=['FrontUpperLeg_','FrontLowerLeg_','IKFrontLeg_','FF_'] if fr else ['BackLeg_','BackUpperLeg_','BackLowerLeg_','IKBackLeg_','FFB_'];X=np.array([B[k+q] for k in c]);dist=np.full(len(p),9.)
      for i in range(len(X)-1):
        v=X[i+1]-X[i];u=np.clip((p-X[i])@v/(v@v),0,1);dist=np.minimum(dist,np.linalg.norm(p-X[i]-u[:,None]*v,axis=1))
      W=np.zeros((len(p),len(nm)));kes=[(-.15,-.23),(-.315,-.355)] if fr else [(.035,-.045),(-.115,-.185),(-.315,-.355)]
      e=[1-0*y]+[sm(a_,b_,y) for a_,b_ in kes]+[0*y]
      for i in range(len(kes)+1):W[:,ix[c[i]+q]]=e[i]*(1-e[i+1])
      top=sm(.03,-.075,y) if fr else sm(.12,.0,y);L=top*np.where(y<-.12,1,1-sm(.055,.105,dist));L*=np.where(metal,.3 if fr else .45,1);Lw.append((W,L));Dd.append(dist)
    yer=(z>.08) if fr else ((z<-.04)&~((z<-.3)&red)&(a<.01));s=sm(-.018,.018,Dd[1]-Dd[0])
    for (W,L),k in zip(Lw,(s,1-s)):
      w=L*k*yer;g=g*(1-w)[:,None]+W/np.maximum(W.sum(1,keepdims=True),1e-9)*w[:,None]
  parla=np.where(red,np.where(z<0,sm(.02,-.27,y)*.9,.12+.35*sm(.12,-.03,y)),0)
  # saçın dipten uca serbestliği (0 dip, 1 uç): yele ense çizgisinden, kuyruk kökünden ölçülür; at.js dalgalandırır
  C=np.array([[.12,.10],[.21,.145],[.30,.20],[.37,.25],[.415,.31],[.41,.36]]);dm=np.full(len(p),9.)
  for i in range(len(C)-1):
    v=C[i+1]-C[i];r=np.stack([y,z],1)-C[i];u=np.clip(r@v/(v@v),0,1);dm=np.minimum(dm,np.linalg.norm(r-u[:,None]*v,axis=1))
  ym=np.where(red&(z>.06),np.clip((dm-.012)/.13,0,1),0);ku=np.where(red&(z<-.27),np.clip((.2-y)/.5+np.clip(-.3-z,0,.1)*1.2,0,1),0)
  return g/g.sum(1,keepdims=True),parla,ym,ku
def yumusat(p,F,a,k=3):
  # komşu köşelerle ortalanır ki saçta tek tek sivrilen üçgen kalmasın
  _,b=np.unique(p.round(5),axis=0,return_inverse=True);b=b.ravel();n=b.max()+1;G=b[F];x=np.bincount(b,a,n)/np.bincount(b,minlength=n)
  for _ in range(k):
    t=np.zeros(n);c=np.zeros(n)
    for i,j in ((0,1),(1,2),(2,0),(1,0),(2,1),(0,2)):np.add.at(t,G[:,i],x[G[:,j]]);np.add.at(c,G[:,i],1)
    x=.5*x+.5*t/np.maximum(c,1)
  return x[b]
blob=bytearray()
def yaz(a):
  while len(blob)%4:blob.append(0)
  o=len(blob);blob.extend(a.tobytes());return o
def mesh(name,f):
  z=np.load(f);p0=z['p'].astype(float);_,i=t0.query(p0,workers=-1);p,n=duz(p0,z['n'].astype(float));w,gl,ym,ku=agirlik(p,samp(im,U[i]),samp(om,U[i]));ym,ku=yumusat(p,z['F'],ym),yumusat(p,z['F'],ku);p=(p+[0,GR,0])*S;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
  top=np.argsort(-w,axis=1)[:,:4];tw=np.take_along_axis(w,top,1);tw/=tw.sum(1,keepdims=True);q=np.round(tw*255).astype(int);q[:,0]+=255-q.sum(1);e=float(abs(p).max());uv=z['uv'];mn=uv.min(0);rg=uv.max(0)-mn;F=z['F'];c=np.zeros((len(p),4));c[:,0]=ym;c[:,1]=ku;c[:,3]=gl
  print(name,len(p),len(F),p.min(0).round(2),p.max(0).round(2))
  return dict(name=name,n=len(p),i=len(F)*3,e=round(e,5),p=yaz(np.round(p/e*32767).astype('<i2')),q=yaz(np.hstack([np.round(n*127),np.zeros((len(n),1))]).astype('i1')),uv=[float(mn[0]),float(mn[1]),float(rg[0]),float(rg[1])],u=yaz(np.round((uv-mn)/rg*65535).astype('<u2')),c=yaz(np.round(c*255).astype('u1')),j=yaz(top.astype('u1')),w=yaz(q.astype('u1')),x=yaz(F.astype('<u2')))
meta=[mesh('at',D+'/pc.npz'),mesh('at-k',D+'/tel.npz')]
# --- hareket aktarımı
def mat(q):
  x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def quat(R):
  K=np.array([[R[0,0]-R[1,1]-R[2,2],0,0,0],[R[0,1]+R[1,0],R[1,1]-R[0,0]-R[2,2],0,0],[R[0,2]+R[2,0],R[1,2]+R[2,1],R[2,2]-R[0,0]-R[1,1],0],[R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1],R[0,0]+R[1,1]+R[2,2]]])/3;return np.linalg.eigh(K)[1][:,-1]
def cevir(a,b):
  a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
hm=lambda R,i:R[i]-(R[par[i]] if par[i]>=0 else 0)
clips={}
for cn,c in J['clips'].items():
  n=c['n'];q=np.tile([0,0,0,1.],(n,len(nm),1));v=np.array([[hm(R0,i) for i in range(len(nm))]]*n)
  for b,o in c['q']:
    if b in keep:q[:,keep.index(b)]=np.frombuffer(blob0,'<i2',n*4,o).reshape(n,4)/32767
  for b,o in c['t']:
    if b in keep:v[:,keep.index(b)]=np.frombuffer(blob0,'<f4',n*3,o).reshape(n,3)
  qo=np.zeros((n,len(nm),4));vo=np.zeros((n,len(nm),3));uz=0;low=[]
  for f in range(n):
    G0,X0,G,X=[None]*len(nm),[None]*len(nm),[None]*len(nm),[None]*len(nm)
    for i in range(len(nm)):
      pr=par[i];r=mat(q[f,i]);A=G0[pr] if pr>=0 else np.eye(3);G0[i]=A@r;X0[i]=(X0[pr] if pr>=0 else 0)+A@v[f,i]
      A=G[pr] if pr>=0 else np.eye(3);G[i]=A@r;X[i]=(X[pr] if pr>=0 else 0)+A@(hm(R1,i)+v[f,i]-hm(R0,i))
    for s in 'LR':
      for u,l,k,yon in (('FrontUpperLeg_','FrontLowerLeg_','IKFrontLeg_',1),('BackUpperLeg_','BackLowerLeg_','IKBackLeg_',-1)):
        u,l,k=ix[u+s],ix[l+s],ix[k+s];a=X[u];T=X[k];L1=np.linalg.norm(R1[l]-R1[u]);L2=np.linalg.norm(R1[k]-R1[l]);dv=T-a;d_=np.linalg.norm(dv);uz=max(uz,d_/(L1+L2));e=min(d_,(L1+L2)*.998);dv/=d_
        pole=G0[u]@np.array([0,0,yon]);pole=pole-dv*(pole@dv);pole/=np.linalg.norm(pole);co=np.clip((L1*L1+e*e-L2*L2)/(2*L1*e),-1,1);kn=a+dv*L1*co+pole*L1*np.sqrt(1-co*co)
        G[u]=cevir(G0[u]@(R1[l]-R1[u]),kn-a)@G0[u];X[l]=kn;G[l]=cevir(G0[l]@(R1[k]-R1[l]),a+dv*e-kn)@G0[l]
        X[k]=a+dv*e;j=ix[('FF_' if yon>0 else 'FFB_')+s];X[j]=X[k]+G[k]@hm(R1,j);low.append(X[j][1]-R1[j][1])
    for i in range(len(nm)):
      A=G[par[i]] if par[i]>=0 else np.eye(3);qo[f,i]=quat(A.T@G[i]);vo[f,i]=A.T@(X[i]-(X[par[i]] if par[i]>=0 else 0))
      if f and qo[f,i]@qo[f-1,i]<0:qo[f,i]*=-1
  o=dict(n=n,fps=c['fps'],q=[],t=[],s=[])
  for i in range(len(nm)):
    if abs(abs(qo[:,i,3])-1).max()>1e-6:o['q'].append([i,yaz(np.round(qo[:,i]*32767).astype('<i2'))])
    if abs(vo[:,i]-hm(R1,i)).max()>.004:o['t'].append([i,yaz(vo[:,i].astype('<f4'))])
  clips[cn]=o;print(cn,n,'en uzun bacak',round(uz,3),'nal en alçak',round(min(low),3),'t',[nm[x[0]] for x in o['t']])
js=json.dumps(dict(bones=[[nm[i],par[i],R1[i].round(4).tolist()] for i in range(len(nm))],meta=meta,clips=clips),separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(OUT,'wb').write(struct.pack('<I',len(js))+js+bytes(blob));print(len(js)+len(blob))
