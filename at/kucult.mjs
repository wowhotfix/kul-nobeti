// Savaş atı 1. adım: node at/kucult.mjs <model.glb> <hazırlık klasörü> (npm: meshoptimizer). Modeli 16 bin ve 6 bin üçgene indirir, dokuları çıkarır
// 2. adım: at/dose.py pc 1024 <klasör> ve at/dose.py tel 512 <klasör>  3. adım: at/giydir.py at.bin <klasör> at2.bin, dokular tex/at2*.webp olur
import fs from 'fs';import {MeshoptDecoder as D,MeshoptSimplifier as S} from 'meshoptimizer';await D.ready;await S.ready
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n)
process.chdir(process.argv[3]);const names=['renk.jpg','orm.jpg','normal.png'];for(let i of [0,1,2]){let v=g.bufferViews[i];fs.writeFileSync(names[i],bin.subarray(v.byteOffset,v.byteOffset+v.byteLength))}
const dec=i=>{let e=g.bufferViews[i].extensions.EXT_meshopt_compression,o=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(o,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter||'NONE');return o}
const P=new Float32Array(dec(3).buffer),N=new Int8Array(dec(4).buffer),U=new Float32Array(dec(5).buffer),I=new Uint32Array(dec(6).buffer),c=P.length/3
fs.writeFileSync('P.bin',P);fs.writeFileSync('N.bin',N);fs.writeFileSync('U.bin',U)
const A=new Float32Array(c*5);for(let i=0;i<c;i++){for(let k=0;k<3;k++)A[i*5+k]=N[i*4+k]/127;A[i*5+3]=U[i*2];A[i*5+4]=U[i*2+1]}
let cur=I;for(let [nm,t,w] of [['ara',200000,.5],['pc',16000,.25],['tel',6000,.15]]){let t0=Date.now(),[i,e]=S.simplifyWithAttributes(cur,P,3,A,5,[w,w,w,1,1],null,t*3,1,nm=='ara'?[]:['Permissive']);cur=i
let m=new Map,ix=new Uint32Array(i.length);i.forEach((v,k)=>{if(!m.has(v))m.set(v,m.size);ix[k]=m.get(v)});let q=[...m.keys()],F=(a,s,st)=>{let o=new Float32Array(q.length*s);q.forEach((v,k)=>{for(let j=0;j<s;j++)o[k*s+j]=a[v*st+j]});return o}
console.log(nm,i.length/3,q.length,e,Date.now()-t0);fs.writeFileSync(nm+'.json',JSON.stringify({p:[...F(P,3,3)],n:[...F(A,3,5)],u:[...F(U,2,2)],i:[...ix]}))}
