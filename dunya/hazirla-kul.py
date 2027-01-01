# 40-60 kül haritasından oyunun okuyacağı dunya/kul.json ile N haritasının resmi dunya/kul.webp'yi üretir.
# Kullanım: python3 dunya/hazirla-kul.py harita.json   (Emre'nin çizimi: dunya/kul-cizim.json, 40-60 düzenleyicisinin kaydı, 11 zemin türü)
# Emre'nin çizdiği her kamp yerine yan yana iki kamp kurulur: ilki tam çizdiği yerde, ikincisi yakınında ve minibosslu.
import json,re,heapq,math,sys
d=json.load(open(sys.argv[1]));N=512;CELL=2
g=bytearray()
for k,n in re.findall(r'([A-K])([0-9a-z]+)',d['g']): g+=bytes([ord(k)-65])*int(n,36)
assert len(g)==N*N
SU,DAG,LAV=4,5,8;bad=lambda p:g[p] in(SU,DAG,LAV)
# ayaklar: ana yolun geçtiği noktalar (metre). Kamplar yan yollarda kalır
LEGS=[[(-372,331),(-237,283),(-212,233),(-247,203),(-262,158),(-204,100),(-144,138),(-32,28),(5,5)],
[(5,5),(-32,28),(-50,-62),(28,-122),(100,-88),(133,-167),(198,-185),(238,-249),(296,-222),(348,-290),(379,-349)]]
cell=lambda x,z:int(z/CELL+N/2)*N+int(x/CELL+N/2)
mid=lambda p:((p%N+.5-N/2)*CELL,(p//N+.5-N/2)*CELL)
def away(test,most):
    D=[most]*(N*N);q=[p for p in range(N*N) if test(p)]
    for p in q:D[p]=0
    for p in q:
        if D[p]>=most-1: continue
        for e in(p-1,p+1,p-N,p+N):
            if 0<=e<N*N and D[e]>D[p]+1:D[e]=D[p]+1;q.append(e)
    return D
wall=away(bad,8);edge=away(lambda p:g[p]!=3,5)
cost=[0 if bad(p) or wall[p]<2 else (1+.8*(5-edge[p])/5 if g[p]==3 else 5) for p in range(N*N)]
def path(a,b):
    D={a:0};F={a:-1};h=[(0,a)];done=set()
    while h:
        c,p=heapq.heappop(h)
        if p in done: continue
        done.add(p)
        if p==b: break
        for y in(-1,0,1):
            for x in(-1,0,1):
                e=p+y*N+x
                if (x or y) and 0<=e<N*N and cost[e]:
                    w=c+cost[e]*(1.414 if x and y else 1)
                    if w<D.get(e,1e9):D[e]=w;F[e]=p;heapq.heappush(h,(w,e))
    l=[];p=b
    while p>=0:l.append(p);p=F[p]
    return l[::-1]
def smooth(P,r):
    o=[]
    for i in range(len(P)):
        k=min(r,i,len(P)-1-i);w=P[i-k:i+k+1];o.append((sum(q[0] for q in w)/len(w),sum(q[1] for q in w)/len(w)))
    return o
legs=[]
for pts in LEGS:
    line=[]
    for a,b in zip(pts,pts[1:]):l=path(cell(*a),cell(*b));line+=l if not line else l[1:]
    P=[mid(p) for p in line]
    for _ in range(3):P=smooth(P,5)
    S=[0]
    for a,b in zip(P,P[1:]):S.append(S[-1]+math.dist(a,b))
    n=round(S[-1]/2);way=[];j=0
    for i in range(n+1):
        s=S[-1]*i/n
        while j<len(S)-2 and S[j+1]<s:j+=1
        u=(s-S[j])/(S[j+1]-S[j] or 1);way.append([round(P[j][k]+(P[j+1][k]-P[j][k])*u,2) for k in(0,1)])
    legs.append({'way':way,'camps':[]})
    print('yol',round(S[-1]),'m, engel',sum(bad(cell(*q)) for q in way))
camps=[(p['x'],p['z']) for p in d['places'] if not p.get('boss')];boss=[(p['x'],p['z']) for p in d['places'] if p.get('boss')]
near=lambda p,l:min((math.dist(p,q),i) for i,q in enumerate(l))
tour=legs[0]['way']+legs[1]['way'];done=[]
def room(x,z,r):
    k=int(r/CELL)+1;c=cell(x,z);return all(not bad(c+j*N+i) for j in range(-k,k+1) for i in range(-k,k+1) if math.hypot(i,j)*CELL<=r)
def face(a,b):return round(math.atan2(a[1]-b[1],a[0]-b[0]),3) # a, b'nin hangi yönünde: kampın sırtı oraya bakar
for p in camps:
    l=0 if near(p,legs[0]['way'])[0]<near(p,legs[1]['way'])[0] else 1;w=legs[l]['way'];assert room(*p,10),p
    # yolun geldiği taraf: kamptan yola giden çizilmiş patikanın ilk adımları
    gap,i=near(p,w);come=path(cell(*p),cell(*w[i]));legs[l]['camps'].append({'x':p[0],'z':p[1],'s':i*2,'h':face(p,mid(come[min(9,len(come)-1)])),'gap':round(gap)})
for l in legs:
    l['camps'].sort(key=lambda c:c['s']);assert len(l['camps'])==6
    out=[]
    for n,c in enumerate(l['camps']):
        best=None
        for a in range(0,360,6):
            for r in range(30,47,3):
                x=c['x']+math.cos(a*math.pi/180)*r;z=c['z']+math.sin(a*math.pi/180)*r
                if not room(x,z,13) or near((x,z),tour)[0]<20 or near((x,z),boss)[0]<32: continue
                if any(math.dist((x,z),q)<36 for q in camps if q!=(c['x'],c['z'])) or any(math.dist((x,z),q)<36 for q in done): continue
                if any(bad(cell(c['x']+(x-c['x'])*u/20,c['z']+(z-c['z'])*u/20)) for u in range(21)): continue
                s=-abs(r-36)*.3-near((x,z),tour)[0]*.05-sum(g[cell(x+i,z+j)]==3 for i in range(-10,11,2) for j in range(-10,11,2))*.3
                if best is None or s>best[0]:best=(s,x,z)
        assert best,c;done.append((best[1],best[2]));x,z=round(best[1],1),round(best[2],1)
        out+=[{**c,'g':n%3,'k':0},{'x':x,'z':z,'s':c['s'],'h':face((x,z),(c['x'],c['z'])),'g':n%3,'k':1,'from':[c['x'],c['z']]}]
    l['camps']=out;print([(c['x'],c['z'],c['s'],c.get('gap')) for c in out])
json.dump({'n':N,'cell':CELL,'g':d['g'],'places':[],'legs':legs},open('dunya/kul.json','w'),separators=(',',':'))
# --- N haritasının resmi
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,zoom
W=1200;a=np.frombuffer(bytes(g),np.uint8).reshape(N,N);R=np.random.default_rng(5)
part=lambda ks,s=1.3:G(zoom(np.isin(a,ks).astype(float),W/N,order=1),s).clip(0,1)
noise=sum(G(R.normal(size=(W,W)),s)*s*k for s,k in((2,.5),(7,.8),(24,1.1)))
sea=part([SU]);rock=part([DAG]);lav=part([LAV]);koz=part([9]);mor=part([10]);road=part([3],1.6)
img=np.ones((W,W,3))*[.25,.2,.25];mix=lambda img,c,m:img*(1-m[...,None])+np.array(c)*m[...,None]
img=mix(img,[.085,.06,.065],koz);img=mix(img,[.34,.13,.47],mor);img*=(1+noise*.32)[...,None]
crack=np.exp(-(G(R.normal(size=(W,W)),9)*9/.035)**2);img+=(koz*(1-road)*crack)[...,None]*np.array([.75,.13,.03])+(mor*(1-road)*crack)[...,None]*np.array([.3,.1,.42])
h=G(rock,7)*3+G(R.normal(size=(W,W)),5)*5*.8*rock;gy,gx=np.gradient(h);img=mix(img,[.33,.29,.34],rock)*(1-(gx+gy)*9*rock).clip(.35,1.9)[...,None]
img+=(G(lav,16)*.9)[...,None]*np.array([.7,.14,.02]);img=mix(img,[1,.42,.08],lav)*(1+.3*noise*lav)[...,None]
img=mix(img,[.05,.03,.04],(G(road,2.5)*1.3).clip(0,1)*.8);img=mix(img,[.72,.6,.52],road**2)
deep=G(sea,22);img=mix(img,[.07,.045,.13],sea)*(1-.45*sea*deep)[...,None];img+=(np.exp(-((G(sea,3)-.62)/.16)**2)*.35)[...,None]*np.array([.5,.25,.6])
Image.fromarray((img.clip(0,1)*255).astype('uint8')).save('dunya/kul.webp',quality=82,method=6)
