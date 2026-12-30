import json,struct,numpy as np,sys
T=json.load(open('/home/user/ez/trees.json'));info={'models':{}};B=bytearray()
def put(a):
    while len(B)%4:B.append(0)
    at=len(B);B.extend(a.tobytes());return at
def pack(name,m,far):
    p,n,u,x=(np.array(m[k],float) for k in 'pnux');p=p.reshape(-1,3);n=n.reshape(-1,3);u=u.reshape(-1,2).copy();u[:,1]=1-u[:,1];e=float(abs(p).max());lo=u.min(0);d=np.maximum(u.max(0)-lo,1e-6)
    assert len(p)<65536
    n4=np.zeros((len(p),4),'i1');n4[:,:3]=np.round(np.nan_to_num(n)*127)
    return dict(name=name,n=len(p),i=len(x),e=round(e,5),p=put(np.round(p/e*32767).astype('<i2')),q=put(n4),u=put(np.round((u-lo)/d*65535).astype('<u2')),uv=[*map(float,lo),*map(float,d)],x=put(x.astype('<u2')),far=far)
for k,(b,l) in T.items():
    H=max(l['p'][1::3]);s=8/H if 'Cali' not in k else 1.5/H
    for m in(b,l):m['p']=[v*s for v in m['p']]
    P=np.array(b['p']).reshape(-1,3)
    # kök boynu: gövde yere doğru genişler
    if 'Cali' not in k:
        f=np.clip(1-P[:,1]/1.1,0,1)**2*1.1;P[:,0]*=1+f;P[:,2]*=1+f
        a=np.arctan2(P[:,2],P[:,0]);r=1+.22*np.cos(a*3+1)*np.clip(1-P[:,1]/.8,0,1);P[:,0]*=r;P[:,2]*=r;b['p']=P.ravel().tolist()
    pine='Cam' in k;bark='Bark_DeadTree' if pine else 'Bark_NormalTree';leaf='Leaves_Cam' if pine else 'Leaves_TwistedTree' if 'Hus' in k or 'Cali' in k else 'Leaves_NormalTree'
    n=len(b['x'])
    info['models'][k]=[pack(bark,b,n),pack(leaf,l,0)]
    print(k,n//3,len(l['x'])//3)
h=json.dumps(info,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open('/home/user/kul-nobeti/dunya/agac.bin','wb').write(struct.pack('<I',len(h))+h+bytes(B));print(4+len(h)+len(B))
