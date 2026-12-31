// Bossun silahını paketine ekler: node boss/silah.mjs <silah.glb> <boss.bin> <hazırlık klasörü>. Sap +Y, ağız +Z beklenir.
// Silah sağ el kemiğine göre yerleşir: kol sarkarken sap öne uzanır, ağız aşağı bakar
import fs from 'fs';import path from 'path';import * as T from 'three';import {MeshoptSimplifier as S} from 'meshoptimizer';import {glb} from './glb.mjs';await S.ready
const [,,GLB,BIN,OUT]=process.argv,{g,pr,acc,image}=glb(GLB),m0=g.materials[0]
fs.writeFileSync(path.join(OUT,'s-renk.jpg'),image(m0.pbrMetallicRoughness.baseColorTexture.index));fs.writeFileSync(path.join(OUT,'s-orm.jpg'),image(m0.pbrMetallicRoughness.metallicRoughnessTexture.index));fs.writeFileSync(path.join(OUT,'s-norm.png'),image(m0.normalTexture.index))
const P=acc(pr.attributes.POSITION),N=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),I=acc(pr.indices),n=P.length/3
const OLCU={boss1:{THIN:.68,LEN:.56,GRIP:-.2,EL:[-.262,.482,.022]},boss2:{THIN:1,YASSI:.6,LEN:.62,GRIP:-.32,EL:[-.226,.482,.034]},boss3:{THIN:.66,LEN:.6,GRIP:-.32,EL:[-.263,.476,.055],SAP:[-.4,-.22],GEC:-.23},boss5:{THIN:.62,LEN:1,GRIP:.03,EL:[-.236,.468,.05],SAP:[-.2,.1],GEC:.2}},NAME=path.basename(BIN,'.bin')
// thin: sapın inceltilmesi, yassi: tüm silahın kalınlığı, len: boy, grip: avucun saptaki yeri, el: avucun gövdedeki yeri, sap: sapın aralığı, gec: inceltmenin bittiği yer
const {THIN,LEN,GRIP,EL,YASSI=1,SAP=[-.35,-.05],GEC=.13}=OLCU[NAME]
let lo=9,hi=-9;for(let i=0;i<n;i++)if(P[i*3+1]<SAP[1]&&P[i*3+1]>SAP[0]){lo=Math.min(lo,P[i*3+2]);hi=Math.max(hi,P[i*3+2])}const AX=(lo+hi)/2;console.log('sap ekseni',AX,'kalınlık',hi-lo)
for(let i=0;i<n;i++){let y=P[i*3+1],u=Math.min(1,Math.max(0,(y-GEC)/.08)),k=THIN+(1-THIN)*u*u*(3-2*u);P[i*3]*=k*YASSI;P[i*3+2]=(P[i*3+2]-AX)*k}
const A=new Float32Array(n*5);for(let i=0;i<n;i++){A.set(N.subarray(i*3,i*3+3),i*5);A[i*5+3]=U[i*2];A[i*5+4]=U[i*2+1]}
const buf=fs.readFileSync(BIN),hl=buf.readUInt32LE(0),J=JSON.parse(buf.subarray(4,4+hl)),r=Object.values(J.rigs)[0],hand=r.bones.find(b=>b[0]=='hand_r')[2]
let blob=buf.subarray(4+hl);if(r.arm)blob=blob.subarray(0,r.arm.p) // önceki silah değişir
let chunks=[blob],off=blob.length;const add=a=>{let q=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(q);off+=q.length;let p=(4-off%4)%4;if(p){chunks.push(Buffer.alloc(p));off+=p}return o}
// sap -> öne ve biraz yukarı, ağız -> aşağı
const Y=new T.Vector3(.06,.12,1).normalize(),Z=new T.Vector3(0,-1,0).addScaledVector(Y,Y.y).normalize(),X=new T.Vector3().crossVectors(Y,Z),M=new T.Matrix4().makeBasis(X,Y,Z),at=new T.Vector3(...EL).sub(new T.Vector3(...hand))
function mesh(tris,nm){let [i]=S.simplifyWithAttributes(I,P,3,A,5,NAME=="boss1"?[.2,.2,.2,1,1]:[.2,.2,.2,4,4],null,tris*3,1,['Permissive']);let m=new Map,x=new Uint16Array(i.length);i.forEach((v,k)=>{if(!m.has(v))m.set(v,m.size);x[k]=m.get(v)});let c=m.size,p=new Int16Array(c*3),nn=new Int8Array(c*4),u=new Uint16Array(c*2),v=new T.Vector3
for(let [a,k] of m){v.set(P[a*3],P[a*3+1]-GRIP,P[a*3+2]).multiplyScalar(LEN).applyMatrix4(M).add(at);v.toArray().forEach((q,z)=>p[k*3+z]=Math.round(q*32767));v.fromArray(N,a*3).applyMatrix4(M).toArray().forEach((q,z)=>nn[k*4+z]=Math.round(q*127));for(let z=0;z<2;z++)u[k*2+z]=Math.round(Math.min(1,Math.max(0,U[a*2+z]))*65535)}
console.log(nm,i.length/3,'üçgen',c,'köşe');return{name:nm,n:c,i:i.length,e:1,p:add(p),q:add(nn),x:add(x),uv:[0,0,1,1],u:add(u)}}
r.arm=mesh(4000,'silah');r.armLite=mesh(1500,'silah-tel')
let head=Buffer.from(JSON.stringify(J));while(head.length%4)head=Buffer.concat([head,Buffer.from(' ')]);let len=Buffer.alloc(4);len.writeUInt32LE(head.length);fs.writeFileSync(BIN,Buffer.concat([len,head,...chunks]));console.log('bayt',4+head.length+off)
