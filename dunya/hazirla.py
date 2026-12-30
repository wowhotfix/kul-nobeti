# Haritadan oyunun okuyacağı dunya/kurt.json dosyasını üretir: arazi, yerler ve bölgenin yolu.
# Kullanım: python3 dunya/hazirla.py harita.json   (harita.json: harita düzenleyicisinin kaydı)
import json,re,heapq,math,sys
d=json.load(open(sys.argv[1]));N=512;CELL=2
ROUTE=['start',1,16,2,8] # bölgenin yolu: başlangıç, uğranan kamplar, sonda boss
g=bytearray()
for k,n in re.findall(r'([A-H])([0-9a-z]+)',d['g']): g+=bytes([ord(k)-65])*int(n,36)
assert len(g)==N*N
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
line=[];marks=[0]
for a,b in zip(ROUTE,ROUTE[1:]):
    l=path(cell(pts[a]),cell(pts[b]));line+=l if not line else l[1:];marks.append(len(line)-1)
    for p in l[:-12]:
        for y in range(-4,5):
            for x in range(-4,5):used.add(p+y*N+x)
P=[((p%N+.5-N/2)*CELL,(p//N+.5-N/2)*CELL) for p in line]
def smooth(P,r):
    o=[]
    for i in range(len(P)):
        k=min(r,i,len(P)-1-i);w=P[i-k:i+k+1];o.append((sum(q[0] for q in w)/len(w),sum(q[1] for q in w)/len(w)))
    return o
for _ in range(3):P=smooth(P,5)
S=[0]
for a,b in zip(P,P[1:]):S.append(S[-1]+math.dist(a,b))
n=round(S[-1]/2);way=[];j=0
for i in range(n+1):
    s=S[-1]*i/n
    while j<len(S)-2 and S[j+1]<s:j+=1
    u=(s-S[j])/(S[j+1]-S[j] or 1);way.append([round(P[j][0]+(P[j+1][0]-P[j][0])*u,2),round(P[j][1]+(P[j+1][1]-P[j][1])*u,2)])
json.dump({'n':N,'cell':CELL,'g':d['g'],'places':[[p['x'],p['z'],1 if p.get('boss') else 0] for p in d['places']],'route':ROUTE[1:],'way':way,'marks':[round(S[m]) for m in marks]},open('dunya/kurt.json','w'),separators=(',',':'))
near=min(math.dist(a,b) for i,a in enumerate(way) for b in way[i+15:])
print('yol',round(S[-1]),'m, duraklar',[round(S[m]) for m in marks],'kollar arası en az',round(near,1),'yolda engel',sum(not COST[g[cell({'x':x,'z':z})]] for x,z in way),'en dar',min(wall[cell({'x':x,'z':z})] for x,z in way)*CELL)
bends=[abs(math.atan2(*[math.sin(q),math.cos(q)][0:2])) for q in [math.atan2(c[1]-b[1],c[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]) for a,b,c in zip(way,way[1:],way[2:])]];print('en keskin dönüş yarıçapı',round(2/max(bends),1))
