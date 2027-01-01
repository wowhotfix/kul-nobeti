// Tripo köpeğini oyunun köpek iskeletine oturtur: node kopek/yap.mjs <altin|saldiri|sifa> <model.glb> <hazırlık klasörü> <çıktı.bin>  (npm: three meshoptimizer)
// Gövdeyi kendi eksenine döndürür, yana bakan baş ve kuyruğu düzeltir, kemik ağırlığı verir, bilgisayar ve telefon için küçültür. Dokuları doku.py yazar.
import fs from 'fs';import {MeshoptSimplifier as MS} from 'meshoptimizer';import {yukle,yumusat} from '../boss/ortak.mjs'
const [,,KIND,GLB,OUT,FILE]=process.argv
// yaw: gövdenin modeldeki eğikliği, S: boy, head/tail: başın ve kuyruğun yana bakışı (derece), belly: bacağın gövdeden ayrıldığı yükseklik. Yerler [y,z]
const C={altin:{yaw:-12.1,S:.84,head:10,tail:28,belly:[.28,.28],hip:[.42,-.17],chest:[.42,.08],neck:[.45,.16],skull:[.57,.23],t:[[.455,-.2],[.48,-.3],[.505,-.4]],f:[.36,.19],h:[.4,-.17],knee:[.28,-.13]},
saldiri:{yaw:-6.6,S:.9,head:25,tail:20,belly:[.23,.27],hip:[.41,-.2],chest:[.41,.08],neck:[.43,.17],skull:[.53,.25],t:[[.435,-.24],[.415,-.33],[.41,-.42]],f:[.34,.21],h:[.39,-.2],knee:[.27,-.155]},
sifa:{yaw:-40.9,S:.86,head:42,tail:4,belly:[.25,.27],hip:[.42,-.2],chest:[.42,.08],neck:[.45,.14],skull:[.56,.21],t:[[.43,-.29],[.43,-.41],[.45,-.54]],f:[.36,.19],h:[.4,-.2],knee:[.27,-.17]}}[KIND]
const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},m=yukle(GLB,OUT),{P,N,U,n}=m,rad=Math.PI/180
// kopuk uçan parçalar atılır
{let par=[...Array(n).keys()],key=new Map,f=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i},I=m.I
for(let i=0;i<n;i++){let q=[0,1,2].map(j=>Math.round(P[i*3+j]*2e4)).join();if(key.has(q))par[i]=key.get(q);else key.set(q,i)}
for(let t=0;t<I.length;t+=3){par[f(I[t])]=f(I[t+1]);par[f(I[t+1])]=f(I[t+2])}
let cnt={};for(let i=0;i<n;i++){let r=f(i);cnt[r]=(cnt[r]||0)+1}let big=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];m.I=I.filter((_,t)=>f(I[t-t%3])==big)}
const used=new Set(m.I),turn=(i,a,x0=0,z0=0)=>{let c=Math.cos(a),s=Math.sin(a),x=P[i*3]-x0,z=P[i*3+2]-z0;P[i*3]=x*c+z*s+x0;P[i*3+2]=z*c-x*s+z0;x=N[i*3];z=N[i*3+2];N[i*3]=x*c+z*s;N[i*3+2]=z*c-x*s}
for(let i=0;i<n;i++){turn(i,-C.yaw*rad);for(let j=0;j<3;j++)P[i*3+j]*=C.S}
{let low=[...used].filter(i=>P[i*3+1]<.025);for(let j of [0,2]){let lo=9,hi=-9;for(let i of low){lo=Math.min(lo,P[i*3+j]);hi=Math.max(hi,P[i*3+j])}for(let i=0;i<n;i++)P[i*3+j]-=(lo+hi)/2}}
// baş boyun boyunca, kuyruk kökünden başlayarak öne/arkaya çevrilir
const ny=C.skull[0]-C.neck[0],nz=C.skull[1]-C.neck[1],nl=ny*ny+nz*nz,along=(y,z)=>((y-C.neck[0])*ny+(z-C.neck[1])*nz)/nl
for(let i=0;i<n;i++){let y=P[i*3+1],z=P[i*3+2];if(z>0&&y>.3)turn(i,-C.head*rad*st(-.25,1,along(y,z)),0,C.neck[1]+.03)
else if(y>.3&&z<C.t[0][1]+.02)turn(i,C.tail*rad*st(C.t[0][1]+.02,C.t[0][1]-.07,z),0,C.t[0][1])}
// eklemler: bacakların ortası dilimlerden bulunur
const mid=(f,s,y,h=.012)=>{let x=0,z=0,c=0;for(let i of used)if(Math.abs(P[i*3+1]-y)<h&&P[i*3+2]>0==f&&P[i*3]>0==s>0){x+=P[i*3];z+=P[i*3+2];c++}return[x/c,y,z/c]}
const B=[['hip',-1,[0,...C.hip]],['chest',0,[0,...C.chest]],['neck',1,[0,...C.neck]],['head',2,[0,...C.skull]],['tail1',0,[0,...C.t[0]]],['tail2',4,[0,...C.t[1]]],['tail3',5,[0,...C.t[2]]]],L={}
for(let [k,f,s] of [['fl',1,1],['fr',1,-1],['bl',0,1],['br',0,-1]]){let a=mid(!!f,s,.15),paw=mid(!!f,s,.05),i=B.length,x=a[0]*.92,d=f?a[2]-mid(true,-s,.15)[2]:a[2]-mid(false,-s,.15)[2]
let list=f?[[x,C.f[0],C.f[1]+d/2],mid(true,s,.16),paw]:[[x*.85,C.h[0],C.h[1]+d/2],[x*.95,C.knee[0],C.knee[1]+d/2],a,[paw[0],.045,paw[2]+.005]];L[k]=i;list.forEach((p,j)=>B.push([k+(j+1),j?i+j-1:f?1:0,p]));console.log(k,list.map(p=>p.map(v=>+v.toFixed(3)).join()).join(' | '))}
const W=new Float32Array(n*B.length)
for(let i=0;i<n;i++){let [x,y,z]=P.subarray(i*3,i*3+3),f=z>0,k=(f?'f':'b')+(x>0?'l':'r'),o=L[k],c=f?3:4,J=j=>B[o+j][2],add=(b,v)=>W[i*B.length+b]+=v
let ax=J(c-1)[2];for(let j=0;j<c-1;j++)if(y<=J(j)[1]&&y>J(j+1)[1])ax=J(j+1)[2]+(J(j)[2]-J(j+1)[2])*(y-J(j+1)[1])/(J(j)[1]-J(j+1)[1]);if(y>J(0)[1])ax=J(0)[2]
let b=C.belly[f?0:1],r=f?.075:.1,tail=y>.28?st(C.t[0][1]+.02,C.t[0][1]-.05,z):0,leg=y<b-.03?1:(1-st(b,b+.15,y))*st(.005,.055,Math.abs(x))*(1-st(r,r+.06,Math.abs(z-ax)))*(1-tail)
let g=[1];for(let j=1;j<c;j++){let h=j==c-1?.02:.035,s=st(J(j)[1]-h,J(j)[1]+h,y);g[j]=g[j-1]*(1-s);g[j-1]*=s}g.forEach((v,j)=>add(o+j,leg*v))
let q=1-leg,t2=st(C.t[1][1]+.05,C.t[1][1]-.05,z),t3=st(C.t[2][1]+.05,C.t[2][1]-.05,z);add(4,q*tail*(1-t2));add(5,q*tail*t2*(1-t3));add(6,q*tail*t2*t3)
let u=along(y,z),ch=st(-.14,.08,z),nk=f?st(-.3,.45,u)*st(.3,.4,y):0,hd=st(.5,1.05,u);q*=1-tail;add(0,q*(1-ch));add(1,q*ch*(1-nk));add(2,q*ch*nk*(1-hd));add(3,q*ch*nk*hd)}
yumusat(W,m,B.length,5)
const A5=new Float32Array(n*5);for(let i=0;i<n;i++){A5.set(N.subarray(i*3,i*3+3),i*5);A5[i*5+3]=U[i*2];A5[i*5+4]=U[i*2+1]}
let ch=[],off=0;const add=a=>{let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;ch.push(b);off+=b.length;let z=(4-off%4)%4;if(z){ch.push(Buffer.alloc(z));off+=z}return o}
const mesh=(tris,name)=>{let [ix,err]=MS.simplifyWithAttributes(m.I,P,3,A5,5,[.25,.25,.25,1,1],null,tris*3,1,['Permissive']),map=new Map,x=new Uint16Array(ix.length);ix.forEach((v,i)=>{if(!map.has(v))map.set(v,map.size);x[i]=map.get(v)})
let c=map.size,p=new Int16Array(c*3),q=new Int8Array(c*4),u=new Uint16Array(c*2),j=new Uint8Array(c*4),w=new Uint8Array(c*4),bn=B.length
for(let [a,k] of map){for(let z=0;z<3;z++){p[k*3+z]=Math.round(P[a*3+z]*32767);q[k*4+z]=Math.round(N[a*3+z]*127)}for(let z=0;z<2;z++)u[k*2+z]=Math.round(Math.min(1,Math.max(0,U[a*2+z]))*65535)
let l=[...Array(bn).keys()].map(z=>[z,W[a*bn+z]]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,z)=>a+z[1],0),left=255;for(let z=3;z>=0;z--){let r=z?Math.min(left,Math.round(l[z][1]/s*255)):left;left-=r;j[k*4+z]=l[z][0];w[k*4+z]=r}}
console.log(name,ix.length/3,'üçgen',c,'köşe, hata',err.toFixed(4));return{name,n:c,i:x.length,e:1,p:add(p),q:add(q),u:add(u),uv:[0,0,1,1],j:add(j),w:add(w),x:add(x)}}
let meta=[mesh(9000,'pc'),mesh(3600,'tel')],top=0;for(let i of used)top=Math.max(top,P[i*3+1])
let head=Buffer.from(JSON.stringify({bones:B.map(b=>[b[0],b[1],b[2].map(v=>+v.toFixed(4))]),top:+top.toFixed(3),meta}));while(head.length%4)head=Buffer.concat([head,Buffer.from(' ')])
let len=Buffer.alloc(4);len.writeUInt32LE(head.length);fs.writeFileSync(FILE,Buffer.concat([len,head,...ch]));console.log(KIND,'boy',top.toFixed(3),'bayt',4+head.length+off)
