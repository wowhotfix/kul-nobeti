# Haritadan oyunun okuyacağı dunya/kurt.json dosyasını üretir: arazi, yerler ve bölgenin yolu.
# Kullanım: python3 dunya/hazirla.py harita.json   (harita.json: harita düzenleyicisinin kaydı)
import json,re,heapq,math,sys
d=json.load(open(sys.argv[1]));N=512;CELL=2
LEGS=5 # bölge 5 ayaktır: her ayakta 3 kamp, sonunda bir boss; bir ayağın bossu sonrakinin başlangıcıdır
g=bytearray()
for k,n in re.findall(r'([A-H])([0-9a-z]+)',d['g']): g+=bytes([ord(k)-65])*int(n,36)
assert len(g)==N*N
def np36(n):
    o=''
    while n:o='0123456789abcdefghijklmnopqrstuvwxyz'[n%36]+o;n//=36
    return o
COST=[4,2.6,3.4,1,0,0,3.4,3.4]
# kenardan uzak dur: su ve dağa yakın kare pahalıdır
def away(bad,most):
    D=[most]*(N*N);q=[p for p in range(N*N) if bad(p)]
    for p in q:D[p]=0
    for p in q:
        if D[p]>=most-1: continue
        i=p%N
        for e in ([p-1] if i else [])+([p+1] if i<N-1 else [])+([p-N] if p>=N else [])+([p+N] if p<N*N-N else []):
            if D[e]>D[p]+1:D[e]=D[p]+1;q.append(e)
    return D
wall=away(lambda p:not COST[g[p]],6);edge=away(lambda p:g[p]!=3,5)
cost=[0 if not COST[g[p]] or wall[p]<2 else COST[g[p]]*(1+.5*(6-wall[p])/6)*(1+.8*(5-edge[p])/5 if g[p]==3 else 1) for p in range(N*N)]
pts={'start':d['start'],**dict(enumerate(d['places']))}
cell=lambda q:int(q['z']/CELL+N/2)*N+int(q['x']/CELL+N/2)
used=set()
def reach(a):
    D={a:0};h=[(0,a)]
    while h:
        c,p=heapq.heappop(h)
        if c>D[p]:continue
        for y in(-1,0,1):
            for x in(-1,0,1):
                e=p+y*N+x
                if (x or y) and 0<=p%N+x<N and 0<=e<N*N and cost[e]:
                    w=c+cost[e]*(1.414 if x and y else 1)
                    if w<D.get(e,1e9):D[e]=w;heapq.heappush(h,(w,e))
    return D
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
                if (x or y) and 0<=p%N+x<N and 0<=e<N*N and cost[e]:
                    w=c+cost[e]*(1.414 if x and y else 1)*(6 if e in used else 1)
                    if w<D.get(e,1e9):D[e]=w;F[e]=p;heapq.heappush(h,(w,e))
    l=[];p=b
    while p>=0:l.append(p);p=F[p]
    return l[::-1]
# sıra: üç kamp, bir boss; toplam yol en kısa olacak biçimde aranır
import random
R=random.Random(4);boss=[i for i,p in enumerate(d['places']) if p.get('boss')];camp=[i for i,p in enumerate(d['places']) if not p.get('boss')];assert len(boss)==LEGS and len(camp)==3*LEGS
dist={}
for k in pts:
    D=reach(cell(pts[k]))
    for m in pts:dist[k,m]=D.get(cell(pts[m]),1e9)
def order(b,c):
    o=['start']
    for i in range(LEGS):o+=c[i*3:i*3+3]+[b[i]]
    return o
# ilk ayak başlangıca yakın olsun: başa dönüş de sayılır
size=lambda o:sum(dist[a,b] for a,b in zip(o,o[1:]))+.6*dist[o[-1],o[0]]
# yerler önceki haritadakiyle aynıysa sıra değişmez: kampların seviyesi ve görevleri yerinde kalır. Baştan aramak için sona "yeniden" yaz
try:
    was=json.load(open('dunya/kurt.json'));same=was['places']==[[p['x'],p['z'],1 if p.get('boss') else 0] for p in d['places']] and len(sys.argv)<3
except OSError:same=False
best=(0,['start']+[k for l in was['legs'] for k in l['route']]) if same else None
for tour in range(0 if same else 30):
    b=boss[:];c=camp[:];R.shuffle(b);R.shuffle(c);now=size(order(b,c));T=300
    while T>1:
        l=c if R.random()<.8 else b;i,j=R.sample(range(len(l)),2);l[i],l[j]=l[j],l[i];n=size(order(b,c))
        if n<now or R.random()<math.exp((now-n)/T):now=n
        else:l[i],l[j]=l[j],l[i]
        T*=.9985
    if not best or now<best[0]:best=(now,order(b,c))
O=best[1];print('sıra',O)
def smooth(P,r):
    o=[]
    for i in range(len(P)):
        k=min(r,i,len(P)-1-i);w=P[i-k:i+k+1];o.append((sum(q[0] for q in w)/len(w),sum(q[1] for q in w)/len(w)))
    return o
legs=[];prev=None
for g0 in range(LEGS):
    used.clear();stops=O[g0*4:g0*4+5];line=[];marks=[0]
    for a,b in zip(stops,stops[1:]):
        l=path(cell(pts[a]),cell(pts[b]));line+=l if not line else l[1:];marks.append(len(line)-1)
        for p in l[:-12]:
            for y in range(-4,5):
                for x in range(-4,5):used.add(p+y*N+x)
    P=[((p%N+.5-N/2)*CELL,(p//N+.5-N/2)*CELL) for p in line]
    for _ in range(3):P=smooth(P,5)
    S=[0]
    for a,b in zip(P,P[1:]):S.append(S[-1]+math.dist(a,b))
    n=round(S[-1]/2);way=[];j=0
    for i in range(n+1):
        s=S[-1]*i/n
        while j<len(S)-2 and S[j+1]<s:j+=1
        u=(s-S[j])/(S[j+1]-S[j] or 1);way.append([round(P[j][0]+(P[j+1][0]-P[j][0])*u,2),round(P[j][1]+(P[j+1][1]-P[j][1])*u,2)])
    legs.append({'route':stops[1:],'way':way,'marks':[round(S[m]) for m in marks]})
    near=min([math.dist(a,b) for i,a in enumerate(way) for b in way[i+15:]] or [99])
    bends=[abs(math.atan2(math.sin(q),math.cos(q))) for q in [math.atan2(c[1]-b[1],c[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]) for a,b,c in zip(way,way[1:],way[2:])]]
    print('ayak',g0+1,stops,'yol',round(S[-1]),'m, duraklar',legs[-1]['marks'],'kollar arası en az',round(near,1),'yolda engel',sum(not COST[g[cell({'x':x,'z':z})]] for x,z in way),'en dar',min(wall[cell({'x':x,'z':z})] for x,z in way)*CELL,'en keskin dönüş',round(2/max(bends),1))
# yolun geçtiği yer en az 10 metre açık kalır: dar geçitte kenardaki su ve dağ kareleri toprağa döner
fix=0
for l in legs:
    for x,z in l['way']:
        c,r=int(x/CELL+N/2),int(z/CELL+N/2)
        for y in range(-3,4):
            for u in range(-3,4):
                e=(r+y)*N+c+u
                if u*u+y*y<=8 and not COST[g[e]]:g[e]=3;fix+=1
print('genişletilen kare',fix)
import itertools
flat=''.join(chr(65+k)+np36(len(list(v))) for k,v in itertools.groupby(g))
json.dump({'n':N,'cell':CELL,'g':flat,'places':[[p['x'],p['z'],1 if p.get('boss') else 0] for p in d['places']],'legs':legs},open('dunya/kurt.json','w'),separators=(',',':'))
