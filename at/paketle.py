# Binek atın paketi: python3 -I at/paketle.py Horse.gltf at.bin
# Kaynak: Quaternius Ultimate Animated Animals (CC0), Horse.gltf. Renkler, kor yele, eyer, örtü ve zırh burada eklenir; hareketler oyunun iskelet biçimine çevrilir (pack.js okur).
# Başka bir at modeline geçmek için aynı kemik adlarıyla (Torso, Neck1-3, Head, Tail2/4/6, FF_L/R, FFB_L/R) at.bin üretmek yeter; ölçüler at.js HORSE içindedir.
import json,sys,base64,struct,numpy as np
g=json.load(open(sys.argv[1]));bufs=[base64.b64decode(b['uri'].split(',')[1]) for b in g['buffers']]
DT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n=NC[a['type']];d=np.dtype(DT[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);assert v.get('byteStride',n*d.itemsize)==n*d.itemsize
  x=np.frombuffer(bufs[v['buffer']],d,a['count']*n,o).reshape(-1,n).astype(float)
  return x
N=g['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
def M(t,r,s):
  x,y,z,w=np.array(r)/np.linalg.norm(r);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
  m=np.eye(4);m[:3,:3]=R*np.array(s);m[:3,3]=t;return m
base=[(n.get('translation',[0,0,0]),n.get('rotation',[0,0,0,1]),n.get('scale',[1,1,1])) for n in N]
def world(loc):
  W={}
  def w(i):
    if i not in W: W[i]=(w(par[i]) if i in par else np.eye(4))@M(*loc[i])
    return W[i]
  for i in range(len(N)): w(i)
  return W
def anim(name,fps):
  a=[x for x in g['animations'] if x['name']==name][0];ch=[]
  for c in a['channels']:
    s=a['samplers'][c['sampler']];ch.append((c['target']['node'],c['target']['path'],acc(s['input'])[:,0],acc(s['output'])))
  T=max(c[2][-1] for c in ch);n=round(T*fps)+1;out=[]
  for f in range(n):
    t=T*f/(n-1);loc=[list(b) for b in base]
    for i,p,k,v in ch:
      j=min(max(np.searchsorted(k,t,'right')-1,0),len(k)-1);j2=min(j+1,len(k)-1);u=0 if j==j2 else (t-k[j])/(k[j2]-k[j]);u=min(1,max(0,u));A,B=v[j],v[j2]
      if p=='rotation' and A@B<0:B=-B
      loc[i][{'translation':0,'rotation':1,'scale':2}[p]]=A+(B-A)*u
    out.append(world(loc))
  return T,out
sk=g['skins'][0];J=sk['joints'];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
OUT=sys.argv[2]
P=[];W=[];F=[];Mt=[];key={}
for m,p in enumerate(g['meshes'][0]['primitives']):
  a=p['attributes'];pos=acc(a['POSITION']);j=acc(a['JOINTS_0']).astype(int);w=acc(a['WEIGHTS_0']);ix=acc(p['indices'])[:,0].astype(int);loc=[]
  for v in range(len(pos)):
    k=tuple(pos[v].round(4))
    if k not in key:
      key[k]=len(P);P.append(pos[v]);r=np.zeros(len(J));np.add.at(r,j[v],w[v]);W.append(r/r.sum())
    loc.append(key[k])
  for t in ix.reshape(-1,3):
    q=[loc[i] for i in t]
    if len(set(q))==3: F.append(q);Mt.append(p['material'])
P=np.array(P);W=np.array(W);F=np.array(F);Mt=np.array(Mt)
def loop(P,W,F,Mt):
  E={};n=len(P)
  for f in F:
    for i in range(3):
      a,b,c=f[i],f[(i+1)%3],f[(i+2)%3];E.setdefault((min(a,b),max(a,b)),[]).append(c)
  X=np.hstack([P,W]);nb=[set() for _ in range(n)];bd=[[] for _ in range(n)]
  for (a,b),o in E.items():
    nb[a].add(b);nb[b].add(a)
    if len(o)!=2: bd[a].append(b);bd[b].append(a)
  Y=np.zeros((n+len(E),X.shape[1]));eid={}
  for i in range(n):
    if bd[i]: Y[i]=.75*X[i]+.125*(X[bd[i][0]]+X[bd[i][1]]) if len(bd[i])==2 else X[i]
    elif nb[i]:
      k=len(nb[i]);be=3/16 if k==3 else 3/(8*k);Y[i]=(1-k*be)*X[i]+be*X[list(nb[i])].sum(0)
    else: Y[i]=X[i]
  for q,((a,b),o) in enumerate(E.items()):
    eid[(a,b)]=n+q;Y[n+q]=.375*(X[a]+X[b])+.125*(X[o[0]]+X[o[1]]) if len(o)==2 else .5*(X[a]+X[b])
  e=lambda a,b:eid[(min(a,b),max(a,b))];G=[];M2=[]
  for f,m in zip(F,Mt):
    a,b,c=f;x,y,z=e(a,b),e(b,c),e(c,a);G+=[[a,x,z],[x,b,y],[z,y,c],[x,y,z]];M2+=[m]*4
  return Y[:,:3],Y[:,3:],np.array(G),np.array(M2)
def normals(P,F):
  n=np.zeros_like(P);c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
  for i in range(3): np.add.at(n,F[:,i],c)
  return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nmJ={N[J[k]]['name']:k for k in range(len(J))}
# renkler (doğrusal): ana, koyu, açık, toynak, yele, burun, göz akı, göz
COL=np.array([[.060,.046,.042],[.030,.024,.024],[.085,.063,.055],[.05,.045,.045],[.020,.016,.018],[.035,.028,.028],[.9,.30,.05],[1,.36,.06]]);COL[:6]*=.62
def coat(P,W,F,Mt):
  n=normals(P,F);out=[];idx={};G=[]
  for f,m in zip(F,Mt):
    t=[]
    for v in f:
      k=(v,m)
      if k not in idx: idx[k]=len(out);out.append(k)
      t.append(idx[k])
    G.append(t)
  v=np.array([o[0] for o in out]);m=np.array([o[1] for o in out]);p=P[v];c=COL[m].copy()
  y=p[:,1];body=(m<=2)|(m==5)
  c[body]*=(.62+.38*sm(.5,2.4,y)+.25*sm(2.4,3.2,y))[body][:,None]          # bacaklar ve karın koyu, sırt açık
  c[body]*=(1-.25*sm(.2,-.8,n[v][:,1]))[body][:,None]
  glow=np.zeros(len(v));glow[m>=6]=1
  hair=m==4;tail=W[v][:,[nmJ['Tail%d'%i] for i in range(4,8)]].sum(1)
  # yele: dipte kara, uçlara doğru kor
  up=(n[v][:,1]*.5+.5)
  h=np.where(tail>.3,sm(2.3,1.45,y)*.85,.0)
  mane=hair&(p[:,2]>0);h[hair&(p[:,2]<=0)&(tail<=.3)]=0
  if mane.any():
    from math import inf
    body_p=P[np.unique(F[np.isin(Mt,[0,1,2])])]
    d=np.array([np.min(np.linalg.norm(body_p-q,axis=1)) for q in p[mane]]);h[mane]=sm(.22,.52,d)*.8
  glow[hair]=h[hair]
  # toynak üstünde ince kor
  hoof=m==3;glow[hoof]=.12*sm(.16,.03,y[hoof])
  return p,n[v],np.hstack([c,glow[:,None]]),W[v],np.array(G)
def cut(P,W,N0,F,f):
  # f>0 olan yer kalır, sınır tam kesilir
  A=[list(x) for x in np.hstack([P,W,N0,f[:,None]])];mem={};G=[]
  def mid(a,b):
    k=(min(a,b),max(a,b))
    if k not in mem:
      x,y=np.array(A[k[0]]),np.array(A[k[1]]);u=x[-1]/(x[-1]-y[-1]);mem[k]=len(A);z=x+(y-x)*u;z[-1]=0;A.append(list(z))
    return mem[k]
  for t in F:
    poly=[]
    for i in range(3):
      a,b=t[i],t[(i+1)%3]
      if f[a]>=0: poly.append(a)
      if (f[a]>=0)!=(f[b]>=0): poly.append(mid(a,b))
    for i in range(1,len(poly)-1): G.append([poly[0],poly[i],poly[i+1]])
  A=np.array(A);G=np.array(G);G=G[[len(set(x))==3 for x in G.tolist()]];u,inv=np.unique(G,return_inverse=True);A=A[u];nJ=W.shape[1]
  return A[:,:3],A[:,3:3+nJ],A[:,3+nJ:6+nJ],inv.reshape(-1,3),A[:,-1]
def shell(P,W,N0,F,f,lift,edge,col,trim,band):
  # yüzeyin üstüne giydirilen parça: kenarda gövdeye iner, kenar şeridi ayrı renkte ve sert sınırlı
  p,w,n,G,ff=cut(P,W,N0,F,f);pp=[];ww=[];nn=[];cc=[];GG=[];o=0
  for part,(fld,c) in enumerate([(ff-band,col),(band-ff,trim)]):
    if (fld>0).sum()==0: continue
    a,b,m,H,_=cut(p,np.hstack([w,ff[:,None]]),n,G,fld);fv=b[:,-1];b=b[:,:-1]
    L=(lift(a) if callable(lift) else lift)*np.clip(fv/edge,0,1)+(.012 if part else 0)*np.clip(fv/edge,0,1)
    m=m/np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9);a=a+m*L[:,None] if np.ndim(L) else a+m*L
    pp.append(a);ww.append(b);cc.append(np.tile(np.array(c+[0.]),(len(a),1)));GG.append(H+o);o+=len(a)
  a=np.vstack(pp);H=np.vstack(GG);return a,normals(a,H),np.vstack(cc),np.vstack(ww),H
STEEL=[.23,.25,.29];GOLD=[.55,.29,.06];CLOTH=[.13,.012,.016];LEATH=[.055,.026,.014];DARK=[.03,.02,.018]
def join(L):
  o=0;R=[[],[],[],[],[]]
  for a in L:
    for i in range(4): R[i].append(a[i])
    R[4].append(a[4]+o);o+=len(a[0])
  return [np.vstack(x) for x in R]
def tack(P,W,F,Mt):
  skin=np.isin(Mt,[0,1,2,5]);ear=W[:,[nmJ[s+'.'+q] for s in ('Ear1','Ear2','Ear3','Ear4') for q in 'LR']].sum(1);legs=W[:,[k for q,k in nmJ.items() if 'Lower' in q or q.startswith(('IK','FF'))]].sum(1)
  Fs=F[skin];n=normals(P,F);x,y,z=P.T;mn=np.minimum;S=lambda f,*a:shell(P,W,n,Fs,f,*a)
  rnd=lambda *q:np.minimum.reduce(q)
  L=[]
  leg=.25-legs
  # örtü: sağrıdan omuza, köşeleri arkaya sarkık
  L.append(S(rnd(z+1.12,.86-z,y-(2.26-.4*sm(-.2,-1.1,z)),leg),.055,.03,CLOTH,GOLD,.075))
  # göğüs zırhı: omuzdan göğse kuşak
  L.append(S(rnd(z-1.02,y-(2.12-.12*sm(.35,0,np.abs(x))),2.98-.42*(z-1.02)-y,leg),.085,.035,STEEL,GOLD,.055))
  # alınlık: başın ön yüzü
  d=np.array([-.67,.74]);u=(y-4.25)*d[0]+(z-2.55)*d[1];v=(y-4.25)*d[1]+(z-2.55)*-d[0]*1.0
  hd=W[:,nmJ['Head']]
  L.append(S(rnd(v-(.02+.12*sm(.1,.9,u)),u+.02,.86-u,hd-.5,.3-ear),.05,.03,STEEL,GOLD,.045))
  # kolan ve başlık kayışları
  for a in (-.05,): L.append(S(rnd(.085-np.abs(z-a),2.3-y),.035,.02,LEATH,LEATH,.0001))
  L.append(S(rnd(.045-np.abs(u-.62),hd-.4),.03,.015,LEATH,LEATH,.0001))
  L.append(S(rnd(.04-np.abs(u-.12-.25*(v-.0)),hd-.4,.4-ear),.03,.015,LEATH,LEATH,.0001))
  # eyer: önde kaş, arkada yüksek arkalık
  def h(a): q=a[:,2];return .12+.26*np.exp(-((q-.30)/.11)**2)*sm(.42,.08,np.abs(a[:,0]))+.36*np.exp(-((q+.80)/.13)**2)*sm(.5,.2,np.abs(a[:,0]))
  L.append(S(rnd(.44-z,z+.95,y-2.52-.42*np.abs((z+.25)/.7)**2*0-.12*sm(.25,-.2,z)*0),h,.06,LEATH,DARK,.05))
  return join(L)
bones=[];nmap={}
use=W.sum(0);nid={n['name']:i for i,n in enumerate(N)};keep=set()
for k,j in enumerate(J):
  if use[k]>0:
    i=j
    while i in J: keep.add(i);i=par.get(i,-1)
order=[]
def walk(i):
  if i in keep: order.append(i)
  for c in N[i].get('children',[]): walk(c)
walk(g['scenes'][0]['nodes'][0]);bind={j:np.linalg.inv(IB[J.index(j)]) for j in order};bi={j:i for i,j in enumerate(order)}
bones=[[N[j]['name'].replace('.','_'),bi.get(par[j],-1),[round(float(v),4) for v in bind[j][:3,3]]] for j in order]
blob=bytearray()
def put(a):
  while len(blob)%4: blob.append(0)
  o=len(blob);blob.extend(a.tobytes());return o
def mesh(name,p,n,c,w,F):
  w=w[:,[J.index(j) for j in order]];top=np.argsort(-w,axis=1)[:,:4];tw=np.take_along_axis(w,top,1);tw=tw/tw.sum(1,keepdims=True);q=np.round(tw*255).astype(int);q[:,0]+=255-q.sum(1)
  e=float(np.abs(p).max());print(name,len(p),len(F),p.min(0).round(2),p.max(0).round(2))
  c=np.clip(c,0,1)
  return dict(name=name,n=len(p),i=len(F)*3,e=round(e,5),p=put(np.round(p/e*32767).astype('<i2')),q=put(np.hstack([np.round(n*127),np.zeros((len(n),1))]).astype('i1')),c=put(np.round(np.sqrt(c)*255).astype('u1')),j=put(top.astype('u1')),w=put(q.astype('u1')),x=put(F.astype('<u2')))
def hairdo(P,F,Mt):
  P=P.copy();hv=np.unique(F[Mt==4]);bp=P[np.unique(F[np.isin(Mt,[0,1,2])])];n=normals(P,F)
  for v in hv:
    if P[v,2]>0:
      dd=np.linalg.norm(bp-P[v],axis=1);i=dd.argmin();d=dd[i]
      if d>.03:
        out=np.array([0,.75,-.66]);k=.55+.45*np.sin(P[v,1]*19+P[v,2]*7);P[v]+=out*min(d*1.9,.3)*(.55+.6*k)+np.array([np.sign(P[v,0])*.02,0,0])
    elif P[v,2]<-1.6: P[v]+=n[v]*np.array([1.2,.6,1.])*.075*sm(3.2,2.5,P[v,1])
  return P
P1,W1,F1,M1=loop(P,W,F,Mt);P=hairdo(P,F,Mt);s1=(hairdo(P1,F1,M1),W1,F1,M1);meta=[mesh('at',*coat(*s1)),mesh('takim',*tack(*s1)),mesh('at-k',*coat(P,W,F,Mt)),mesh('takim-k',*tack(P,W,F,Mt))]
def quat(R):
  u,_,v=np.linalg.svd(R);R=u@v;K=np.array([[R[0,0]-R[1,1]-R[2,2],0,0,0],[R[0,1]+R[1,0],R[1,1]-R[0,0]-R[2,2],0,0],[R[0,2]+R[2,0],R[1,2]+R[2,1],R[2,2]-R[0,0]-R[1,1],0],[R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1],R[0,0]+R[1,1]+R[2,2]]])/3
  a,b=np.linalg.eigh(K);return b[:,-1]
clips={}
for nm,src,fps in [('idle','Idle',12),('walk','Walk',24),('gallop','Gallop',40),('look','Idle_2',12)]:
  T,fr=anim(src,fps);Q=np.zeros((len(fr),len(order),4));V_=np.zeros((len(fr),len(order),3))
  for f,w in enumerate(fr):
    D={j:w[j][:3,:3]@np.linalg.inv(bind[j][:3,:3]) for j in order};pt={j:w[j][:3,3] for j in order}
    for i,j in enumerate(order):
      u,_,v=np.linalg.svd(D[j]);D[j]=u@v
    for i,j in enumerate(order):
      pr=par[j];A=D[pr] if pr in bi else np.eye(3);Q[f,i]=quat(A.T@D[j]);V_[f,i]=A.T@(pt[j]-(pt[pr] if pr in bi else 0))
      if f and Q[f,i]@Q[f-1,i]<0: Q[f,i]*=-1
  c=dict(n=len(fr),fps=round((len(fr)-1)/T,4),q=[],t=[],s=[])
  for i,j in enumerate(order):
    if np.abs(np.abs(Q[:,i,3])-1).max()>1e-6: c['q'].append([i,put(np.round(Q[:,i]*32767).astype('<i2'))])
    home=np.array(bones[i][2])-(np.array(bones[bones[i][1]][2]) if bones[i][1]>=0 else 0)
    if np.abs(V_[:,i]-home).max()>.004: c['t'].append([i,put(V_[:,i].astype('<f4'))])
  clips[nm]=c;print(nm,c['n'],len(c['q']),len(c['t']))
js=json.dumps(dict(bones=bones,meta=meta,clips=clips),separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(OUT,'wb').write(struct.pack('<I',len(js))+js+bytes(blob));print(len(js)+len(blob))
