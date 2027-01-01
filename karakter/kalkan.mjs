// Tripo kalkanını oyun paketine çevirir: node karakter/kalkan.mjs <kalkan.glb> <hazırlık klasörü> <boy> <üçgen> <çıktı.bin> [<üçgen> <çıktı.bin>]. Ön yüz +Z, üst +Y, sıfır noktası iç yüzün ortası
import fs from 'fs';import path from 'path';import {MeshoptSimplifier as S} from 'meshoptimizer';import {glb} from '../boss/glb.mjs';await S.ready
const [,,GLB,OUT,BOY,...R]=process.argv,{g,pr,acc,image}=glb(GLB),m=g.materials[0],p0=acc(pr.attributes.POSITION),n0=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),n=p0.length/3
let tx={renk:m.pbrMetallicRoughness.baseColorTexture,orm:m.pbrMetallicRoughness.metallicRoughnessTexture,norm:m.normalTexture};for(let k in tx)fs.writeFileSync(path.join(OUT,k+'.img'),image(tx[k].index))
// Tripo bazı modelleri +X'e baktırıyor: YON=z ise model zaten +Z'ye bakar
const don=(a,i)=>process.env.YON=='z'?[a[i],a[i+1],a[i+2]]:[-a[i+2],a[i+1],a[i]]
const P=new Float32Array(n*3),N=new Float32Array(n*3);let lo=[9,9,9],hi=[-9,-9,-9]
for(let i=0;i<n;i++){P.set(don(p0,i*3),i*3);N.set(don(n0,i*3),i*3);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}}
let s=BOY/(hi[1]-lo[1]),mid=[0,1].map(k=>(lo[k]+hi[k])/2),back=9;for(let i=0;i<n;i++)if(Math.hypot(P[i*3]-mid[0],P[i*3+1]-mid[1])<.12)back=Math.min(back,P[i*3+2]);mid[2]=back
for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=(P[i*3+k]-mid[k])*s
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
