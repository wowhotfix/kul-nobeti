// Tripo kalkanını, (KILIC=1) kılıcını ya da (KASK=1) kaskını oyun paketine çevirir: node karakter/kalkan.mjs <kalkan.glb> <hazırlık klasörü> <boy> <üçgen> <çıktı.bin> [<üçgen> <çıktı.bin>]. Ön yüz +Z, üst +Y, sıfır noktası iç yüzün ortası
import fs from 'fs';import path from 'path';import {MeshoptSimplifier as S} from 'meshoptimizer';import {glb} from '../boss/glb.mjs';await S.ready
const [,,GLB,OUT,BOY,...R]=process.argv,{g,pr,acc,image}=glb(GLB),m=g.materials[0],p0=acc(pr.attributes.POSITION),n0=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),n=p0.length/3
let tx={renk:m.pbrMetallicRoughness.baseColorTexture,orm:m.pbrMetallicRoughness.metallicRoughnessTexture,norm:m.normalTexture};for(let k in tx)fs.writeFileSync(path.join(OUT,k+'.img'),image(tx[k].index))
// Tripo bazı modelleri +X'e baktırıyor: YON=z ise model zaten +Z'ye bakar
const don=(a,i)=>process.env.YON=='z'?[a[i],a[i+1],a[i+2]]:[-a[i+2],a[i+1],a[i]]
const P=new Float32Array(n*3),N=new Float32Array(n*3);let lo=[9,9,9],hi=[-9,-9,-9]
for(let i=0;i<n;i++){P.set(don(p0,i*3),i*3);N.set(don(n0,i*3),i*3);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}}
let s=BOY/(hi[1]-lo[1]),mid=[0,1].map(k=>(lo[k]+hi[k])/2),back=9;for(let i=0;i<n;i++)if(Math.hypot(P[i*3]-mid[0],P[i*3+1]-mid[1])<.12)back=Math.min(back,P[i*3+2]);mid[2]=back
for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=(P[i*3+k]-mid[k])*s
// KILIC=1: kılıç. Tripo onu eğik ve kalas gibi kalın çıkarıyor: ekseni dikleşir, namlu incelip kenarlara doğru keskinleşir, sıfır noktası kabzanın ortasıdır
if(process.env.KILIC){let orta=(a,b)=>{let l=9,h=-9;for(let i=0;i<n;i++){let y=P[i*3+1]/BOY+.5;if(y>a&&y<b){l=Math.min(l,P[i*3+2]);h=Math.max(h,P[i*3+2])}}return(l+h)/2}
let z0=orta(.4,.42),z1=orta(.88,.9),a=Math.atan2(z1-z0,.48*BOY),c=Math.cos(a),d=Math.sin(a),yo=-.33*BOY;const kay=z0-Math.tan(a)*(.41-.17)*BOY
for(let i=0;i<n;i++){let y=P[i*3+1]-yo,z=P[i*3+2]-kay,u=N[i*3+1],v=N[i*3+2];P[i*3+1]=y*c+z*d;P[i*3+2]=z*c-y*d;N[i*3+1]=u*c+v*d;N[i*3+2]=v*c-u*d}
let L=.15*BOY,en=[...Array(60)].fill(.001);for(let i=0;i<n;i++){let y=P[i*3+1]/BOY;if(y>.17){let k=Math.min(59,Math.floor((y-.17)/.67*60));en[k]=Math.max(en[k],Math.abs(P[i*3]))}}
let gen=y=>{let k=Math.min(58.99,Math.max(0,(y/BOY-.17)/.67*60-.5)),i=Math.floor(k);return en[i]+(en[i+1]-en[i])*(k-i)},ss=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),f=(x,y,z)=>{let k=ss((y/BOY-.158)/.02),w=Math.min(1,Math.abs(x)/Math.max(gen(y),.002));let g=.8-.28*ss((-.075-y/BOY)/.02)-.18*ss((y/BOY-.075)/.02);return z*(g+(.42*(1-.85*w**2)-g)*k)} // topuz ve çapraz da yassılır, kabza yuvarlak kalır
for(let i=0;i<n;i++){let [x,y,z]=P.subarray(i*3,i*3+3),h=.0008,X=(f(x+h,y,z)-f(x-h,y,z))/2/h,Y=(f(x,y+h,z)-f(x,y-h,z))/2/h,Z=Math.max(.05,(f(x,y,z+h)-f(x,y,z-h))/2/h),w=N[i*3+2]/Z,q=[N[i*3]-X*w,N[i*3+1]-Y*w,w],l=Math.hypot(...q)||1;P[i*3+2]=f(x,y,z);N.set(q.map(v=>v/l),i*3);P[i*3]*=1-.14*ss((y/BOY-.158)/.02)}console.log('eğim',a)}
// KASK=1: kask. Kafanın yerine (karakterin düz duruşundaki yeri) konur, altı boyna doğru daralır
if(process.env.KASK){let z=(lo[2]+hi[2])/2;z=(z-mid[2])*s;for(let i=0;i<n;i++){let y=P[i*3+1]/BOY+.5,k=1-.16*Math.max(0,1-y/.45);P[i*3]*=k;P[i*3+2]=(P[i*3+2]-z)*k-.012;P[i*3+1]+=1.712}}
console.log('boy',hi.map((h,k)=>((h-lo[k])*s).toFixed(3)).join(' x '))
let I=new Uint32Array(acc(pr.indices))
if(I.length>400000)[I]=S.simplify(I,P,3,300000,1,[]);console.log('ön',I.length/3)
// yalnız kullanılan köşeler
let mp=new Map,J=new Uint32Array(I.length);I.forEach((v,k)=>{if(!mp.has(v))mp.set(v,mp.size);J[k]=mp.get(v)});let c=mp.size,P1=new Float32Array(c*3),A=new Float32Array(c*5)
for(let [v,i] of mp){P1.set(P.subarray(v*3,v*3+3),i*3);A.set(N.subarray(v*3,v*3+3),i*5);A[i*5+3]=U[v*2];A[i*5+4]=U[v*2+1]}
for(let r=0;r<R.length;r+=2){let [x0,err]=S.simplifyWithAttributes(J,P1,3,A,5,[.25,.25,.25,.5,.5],null,R[r]*3,1,[]),q=new Map,x=new Uint16Array(x0.length);x0.forEach((v,i)=>{if(!q.has(v))q.set(v,q.size);x[i]=q.get(v)})
let k=q.size,e=Math.max(...P1.map(Math.abs).reduce((a,v)=>v>a[0]?[v]:a,[0])),p=new Int16Array(k*3),nn=new Int8Array(k*4),u=new Uint16Array(k*2);for(let [a,i] of q){for(let z=0;z<3;z++){p[i*3+z]=Math.round(P1[a*3+z]/e*32767);nn[i*4+z]=Math.round(A[a*5+z]*127)}for(let z=0;z<2;z++)u[i*2+z]=Math.round(Math.min(1,Math.max(0,A[a*5+3+z]))*65535)}
let ch=[],off=0,add=a=>{let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;ch.push(b);off+=b.length;let z=(4-off%4)%4;if(z){ch.push(Buffer.alloc(z));off+=z}return o}
let meta={name:'kalkan',n:k,i:x.length,e,p:add(p),q:add(nn),u:add(u),uv:[0,0,1,1],x:add(x)},h=Buffer.from(JSON.stringify({meta:[meta]}));while(h.length%4)h=Buffer.concat([h,Buffer.from(' ')])
let l=Buffer.alloc(4);l.writeUInt32LE(h.length);fs.writeFileSync(R[r+1],Buffer.concat([l,h,...ch]));console.log(R[r+1],x.length/3,'üçgen',k,'köşe hata',err.toFixed(4),'bayt',4+h.length+off)}
