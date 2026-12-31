# Poly Haven (CC0) paketlerinden oyun boyunda doku ve bitki parçaları çıkarır.
# Kullanım: python3 dunya/foto.py <açılmış paketlerin klasörü> <cam_a/b/c.png klasörü> <parca.json>
import sys,json,struct,math,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
Image.MAX_IMAGE_PIXELS=None
src,cams,parts=sys.argv[1:4]
op=lambda k,f:Image.open(f'{src}/{k}/textures/{k}_{f}')
def grey(im):return im.convert('I').point(lambda v:v/257).convert('L') if im.mode.startswith('I') else im.convert('L')
def bleed(im):
    a=np.asarray(im).astype(float);al=a[...,3:]/255;c=a[...,:3]*al;out=None
    for s in(1.5,5,16,50):
        w=G(al[...,0],s);f=np.stack([G(c[...,i],s) for i in range(3)],2)/(w[...,None]+1e-6);ok=w[...,None]>.004;out=np.where(ok,f,0) if out is None else np.where(out.sum(2,keepdims=True)>1,out,np.where(ok,f,0))
    return Image.fromarray(np.dstack([np.where(al>.5,a[...,:3],out),a[...,3]]).clip(0,255).astype('uint8'))
# --- yapraklı orman zemini: renk, tonu oyunun ormanına yaklaştırılmış; kabartı gerçek yükseklik ölçümünden
n=1024;c=np.asarray(op('forest_leaves_02','diffuse_4k.jpg').convert('RGB').resize((n,n),Image.LANCZOS)).astype(float)/255
l=c@[.3,.59,.11];c=(l[...,None]*.18+c*.82)*[.70,.78,.66];Image.fromarray((c.clip(0,1)*255).astype('uint8')).save('tex/z-yaprak.webp',quality=82,method=6)
h=np.asarray(op('forest_leaves_02','disp_4k.png').convert('I').convert('F').resize((512,512),Image.BOX)).astype(float);h-=G(h,60,mode='wrap')*.7;lo,hi=np.percentile(h,[1,99]);h=((h-lo)/(hi-lo)).clip(0,1)
k=7;gx=np.gradient(G(h,.5,mode='wrap'),axis=1)*k;gz=np.gradient(G(h,.5,mode='wrap'),axis=0)*k
Image.fromarray((np.stack([(-gx).clip(-1,1)*.5+.5,(-gz).clip(-1,1)*.5+.5,h],2)*255+.5).astype('uint8')).save('tex/z-yaprak-k.webp',quality=88,method=6)
# --- bitki tablosu: ot öbekleri, çam fidanı, eğrelti
A=Image.new('RGBA',(1024,1024),(0,0,0,0));d=op('grass_medium_01','diff_4k.jpg').convert('RGB');d.putalpha(grey(op('grass_medium_01','alpha_4k.png')))
for box,at in(((809,3050,2070,3600),(0,0,512,256)),((968,3637,2050,4000),(512,0,1024,256)),((2358,3538,3192,4030),(512,256,1024,512))):A.paste(d.crop(box).resize((at[2]-at[0]-8,at[3]-at[1]-4),Image.LANCZOS),(at[0]+4,at[1]+4))
cam=[Image.open(f'{cams}/cam_{q}.png').convert('RGBA') for q in'abc'];a=cam[0];b=a.getbbox();A.paste(a.crop(b).resize((500,760),Image.LANCZOS),(6,260))
f=op('fern_02','diff_4k.jpg').convert('RGB');f.putalpha(grey(op('fern_02','alpha_4k.png')));A.paste(f.resize((512,512),Image.LANCZOS),(512,512))
q=np.asarray(A).astype(float);q[...,:3]=255*(q[...,:3]/255)**.8;q[...,3]=(q[...,3]*1.25).clip(0,255);bleed(Image.fromarray(q.astype('uint8'))).save('tex/p-bitki.webp',quality=84,method=6)
# --- büyük çamın dalı: üç fidan üst üste, gövdenin çıplak altı kesik; renk oyundan gelir, burada yalnız açık koyu
D=Image.new('RGBA',(768,768),(0,0,0,0))
for i,im in enumerate((cam[2],cam[1].transpose(0),cam[0])):
    b=im.getbbox();im=im.crop((b[0],b[1],b[2],int(b[1]+(b[3]-b[1])*.86))).resize((760,764),Image.LANCZOS);D.alpha_composite(im,(4,2))
D=D.resize((512,512),Image.LANCZOS);q=np.asarray(D).astype(float);l=q[...,:3]@[.3,.59,.11];m=q[...,3]>90;l=l/np.percentile(l[m],95);l=(.5+(l-np.median(l[m]))*1.5).clip(.1,1)*245;q=np.dstack([l,l*.985,l*.94,(q[...,3]*1.25).clip(0,255)]);bleed(Image.fromarray(q.astype('uint8'))).save('tex/dal-cam.webp',quality=86,method=6)
# --- kütük dokusu
t=np.asarray(op('dead_tree_trunk','diff_4k.jpg').convert('RGB').resize((768,768),Image.LANCZOS)).astype(float)/255;Image.fromarray(((t**.72)*255).astype('uint8')).save('tex/p-kutuk.webp',quality=82,method=6)
# --- yapraklı ağacın dalı, gövdesi ve kabuğu
D=Image.new('RGBA',(768,768),(0,0,0,0))
for f in('ts_k1','ts_k2'):
    im=Image.open(f'{cams}/{f}.png').convert('RGBA');im=im.crop(im.getbbox()).resize((760,760),Image.LANCZOS)
    if f=='ts_k2':im=im.transpose(0)
    q=np.asarray(im).astype(float);q[...,:3]*={'ts_k1':.62,'ts_k0':.82,'ts_k2':1.}[f];D.alpha_composite(Image.fromarray(q.astype('uint8')),(4,4))
D=D.resize((512,512),Image.LANCZOS);q=np.asarray(D).astype(float);l=q[...,:3]@[.3,.59,.11];m=q[...,3]>120;l=l/np.percentile(l[m],96);l=(.62+(l-np.median(l[m]))*.85).clip(.2,1)*245;q=np.dstack([l,l,l*.95,(q[...,3]*1.2).clip(0,255)]);bleed(Image.fromarray(q.astype('uint8'))).save('tex/dal-mese.webp',quality=84,method=6)
op('tree_small_02','diff_4k.jpg').convert('RGB').resize((768,768),Image.LANCZOS).save('tex/p-govde.webp',quality=80,method=6)
op('tree_small_02','branch_diff_4k.png').convert('RGB').resize((512,512),Image.LANCZOS).save('tex/p-kabuk.webp',quality=80,method=6)
# --- modeller
P=json.load(open(parts))
from scipy.cluster.vq import kmeans2
from scipy.spatial import cKDTree
L=np.load(f'{cams}/yaprak.npy');L=np.stack([L[:,0],L[:,2],-L[:,1]],1);gov=json.load(open(f'{cams}/govde.json'))
def tree(seed,n,sx,sy):
    R=np.random.default_rng(seed);c,lab=kmeans2(L,n,seed=seed,minit='++');m=dict(p=[],n=[],u=[],x=[])
    for i in range(n):
        q=L[lab==i]
        if len(q)<20:continue
        r=max(.26,np.sqrt(((q-c[i])**2).sum(1).mean())*1.55);a=R.random()*3.14
        for j in(0,1):
            t=a+j*1.57;h=np.array([math.cos(t),0,math.sin(t)]);v=np.array([R.uniform(-.35,.35),1,R.uniform(-.35,.35)]);v/=np.linalg.norm(v);b=len(m['p'])//3
            for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):
                w=(c[i]+h*su*r+v*sv*r)*[sx,sy,1];m['p']+=w.tolist();m['n']+=[0,1,0];m['u']+=[(su+1)/2,(sv+1)/2]
            m['x']+=[b,b+1,b+2,b,b+2,b+3]
    g={k:list(v) for k,v in gov.items()}
    for i in range(0,len(g['p']),3):g['p'][i]*=sx;g['p'][i+1]*=sy
    if sx<0:x=g['x'];g['x']=[x[i+k] for i in range(0,len(x),3) for k in(0,2,1)]
    return [('Govde',g),('Leaves_Mese',m)]
MORE={'Agac_1':tree(1,175,1,1),'Agac_2':tree(5,160,-1.12,1.12)}
for k,m in P.items():
    if k[0]=='E':m['u']=[(v*.5+.5 if i%2==0 else v*.5) for i,v in enumerate(m['u'])] # tablo sağ alt çeyrek
def cards(rect,w,h,k,lean):
    m=dict(p=[],n=[],u=[],x=[]);x0,y0,x1,y1=[v/1024 for v in rect]
    for i in range(k):
        a=math.pi*i/k+.3;c,s=math.cos(a)*w/2,math.sin(a)*w/2;o=lean*(i-(k-1)/2);ox,oz=-math.sin(a)*o,math.cos(a)*o;b=len(m['p'])//3
        for q,(sx,sy) in enumerate(((-1,0),(1,0),(1,1),(-1,1))):m['p']+=[c*sx+ox*(1+sy),h*sy,s*sx+oz*(1+sy)];m['n']+=[0,1,0];m['u']+=[x1 if sx>0 else x0,1-(y0 if sy else y1)]
        m['x']+=[b,b+1,b+2,b,b+2,b+3]
    return m
P['Grass_P1']=cards((4,4,508,254),.95,.5,3,.12);P['Grass_P2']=cards((516,4,1020,254),1.05,.42,3,.1);P['Grass_P3']=cards((516,260,1020,510),.85,.55,3,.1);P['Fidan_1']=cards((6,260,506,1020),1.15,1.75,3,0)
info={'models':{}};B=bytearray()
def put(a):
    while len(B)%4:B.append(0)
    at=len(B);B.extend(a.tobytes());return at
for k,name,m in[(k,'Kutuk' if k[0]=='K' else 'Bitki',m) for k,m in P.items()]+[(k,a,m) for k,l in MORE.items() for a,m in l]:
    p,nn,u,x=(np.array(m[q],float) for q in'pnux');p=p.reshape(-1,3);nn=nn.reshape(-1,3);u=u.reshape(-1,2);u[:,1]=1-u[:,1];e=float(abs(p).max());lo=u.min(0);dd=np.maximum(u.max(0)-lo,1e-6);n4=np.zeros((len(p),4),'i1');n4[:,:3]=np.round(nn*127)
    info['models'].setdefault(k,[]).append(dict(name=name,n=len(p),i=len(x),e=round(e,5),p=put(np.round(p/e*32767).astype('<i2')),q=put(n4),u=put(np.round((u-lo)/dd*65535).astype('<u2')),uv=[*map(float,lo),*map(float,dd)],x=put(x.astype('<u2'))));print(k,len(x)//3,p.min(0).round(2),p.max(0).round(2))
h=json.dumps(info,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open('dunya/foto.bin','wb').write(struct.pack('<I',len(h))+h+bytes(B))
