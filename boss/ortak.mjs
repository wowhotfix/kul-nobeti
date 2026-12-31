// Boss hazırlama araçları: yükleme, ağırlık yumuşatma, yere bastırma, paketleme
import fs from 'fs';import path from 'path';import * as T from 'three';import {MeshoptSimplifier as S} from 'meshoptimizer';import {glb} from './glb.mjs';await S.ready
// model +X'e bakıyor: oyunda +Z ön. Ayak tabanı 0. Milyonluk modeller önce 60 bin üçgene iner
export function yukle(GLB,OUT){const {g,pr,acc,image}=glb(GLB),m=g.materials[0],p0=acc(pr.attributes.POSITION),n0=acc(pr.attributes.NORMAL),u0=acc(pr.attributes.TEXCOORD_0);let ix=acc(pr.indices)
let tx={renk:m.pbrMetallicRoughness.baseColorTexture,orm:m.pbrMetallicRoughness.metallicRoughnessTexture,norm:m.normalTexture};for(let k in tx)if(tx[k])fs.writeFileSync(path.join(OUT,k+'.img'),image(tx[k].index))
if(ix.length>240000){let c=p0.length/3,a=new Float32Array(c*5);for(let i=0;i<c;i++){a.set(n0.subarray(i*3,i*3+3),i*5);a[i*5+3]=u0[i*2];a[i*5+4]=u0[i*2+1]}[ix]=S.simplifyWithAttributes(ix,p0,3,a,5,[.25,.25,.25,1,1],null,180000,1,[])}
let mp=new Map,I=new Uint32Array(ix.length);ix.forEach((v,k)=>{if(!mp.has(v))mp.set(v,mp.size);I[k]=mp.get(v)});let n=mp.size,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),lo=9;for(let i=1;i<p0.length;i+=3)lo=Math.min(lo,p0[i])
for(let [v,i] of mp){P[i*3]=-p0[v*3+2];P[i*3+1]=p0[v*3+1]-lo;P[i*3+2]=p0[v*3];N[i*3]=-n0[v*3+2];N[i*3+1]=n0[v*3+1];N[i*3+2]=n0[v*3];U[i*2]=u0[v*2];U[i*2+1]=u0[v*2+1]}
console.log('köşe',n,'üçgen',I.length/3);return{P,N,U,I,n}}
// ağ üstünde yumuşatma: aynı yerdeki köşeler tek sayılır
export function yumusat(W,{P,I,n},B,tur){let key=new Map,id=new Uint32Array(n);for(let i=0;i<n;i++){let k=[0,1,2].map(c=>Math.round(P[i*3+c]*20000)).join();if(!key.has(k))key.set(k,key.size);id[i]=key.get(k)}
let m=key.size,A=new Float32Array(m*B),c=new Float32Array(m);for(let i=0;i<n;i++){c[id[i]]++;for(let k=0;k<B;k++)A[id[i]*B+k]+=W[i*B+k]}for(let i=0;i<m;i++)for(let k=0;k<B;k++)A[i*B+k]/=c[i]
for(let t=0;t<tur;t++){let X=A.slice(),q=new Float32Array(m).fill(1);for(let f=0;f<I.length;f+=3)for(let [a,b] of [[0,1],[1,2],[2,0]]){a=id[I[f+a]];b=id[I[f+b]];if(a==b)continue;q[a]++;q[b]++;for(let k=0;k<B;k++){X[a*B+k]+=A[b*B+k];X[b*B+k]+=A[a*B+k]}}for(let i=0;i<m;i++)for(let k=0;k<B;k++)A[i*B+k]=X[i*B+k]/q[i]}
for(let i=0;i<n;i++)for(let k=0;k<B;k++)W[i*B+k]=A[id[i]*B+k]}
// ayaklar yere bassın: her karede en alçak köşe 0'a. c.q[kemik][kare], c.hipT[kare]
export function zemin(list,{P,n},W,pos,par,sayilir=()=>true){const B=pos.length,V=T.Vector3,low=[];for(let i=0;i<n;i+=7)if(sayilir(P[i*3],P[i*3+1],P[i*3+2]))low.push(i)
for(let k in list){let c=list[k],lift=[];for(let f=0;f<c.n;f++){let M=[];for(let i=0;i<B;i++){let m=new T.Matrix4().compose(i?pos[i].clone().sub(pos[par[i]]):c.hipT[f],c.q[i][f],new V(1,1,1));M[i]=i?M[par[i]].clone().multiply(m):m}M=M.map((m,i)=>m.clone().multiply(new T.Matrix4().makeTranslation(-pos[i].x,-pos[i].y,-pos[i].z)))
let mn=9;for(let i of low){let y=0;for(let j=0;j<B;j++){let w=W[i*B+j];if(w>.02){let e=M[j].elements;y+=w*(e[1]*P[i*3]+e[5]*P[i*3+1]+e[9]*P[i*3+2]+e[13])}}mn=Math.min(mn,y)}lift.push(mn)}
c.hipT.forEach((v,f)=>v.y-=lift[f]);console.log(k,c.n,'kare, taban',Math.min(...lift).toFixed(3),Math.max(...lift).toFixed(3))}}
export function paketle(file,name,J,par,{P,N,U,I,n},W,list,ek={}){const B=J.length,A5=new Float32Array(n*5);for(let i=0;i<n;i++){A5.set(N.subarray(i*3,i*3+3),i*5);A5[i*5+3]=U[i*2];A5[i*5+4]=U[i*2+1]}
let chunks=[],off=0;const add=a=>{let q=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(q);off+=q.length;let p=(4-off%4)%4;if(p){chunks.push(Buffer.alloc(p));off+=p}return o}
function mesh(tris,nm){let [i,hata]=S.simplifyWithAttributes(I,P,3,A5,5,ek.agirlik||[.25,.25,.25,1,1],null,tris*3,1,['Permissive']);let m=new Map,x=new Uint16Array(i.length);i.forEach((v,k)=>{if(!m.has(v))m.set(v,m.size);x[k]=m.get(v)});let c=m.size,p=new Int16Array(c*3),nn=new Int8Array(c*4),u=new Uint16Array(c*2),j=new Uint8Array(c*4),w=new Uint8Array(c*4)
for(let [a,k] of m){for(let q=0;q<3;q++){p[k*3+q]=Math.max(-32767,Math.min(32767,Math.round(P[a*3+q]*32767)));nn[k*4+q]=Math.round(N[a*3+q]*127)}for(let q=0;q<2;q++)u[k*2+q]=Math.round(Math.min(1,Math.max(0,U[a*2+q]))*65535)
let e=[...Array(B).keys()].map(z=>[z,W[a*B+z]]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=e.reduce((a,z)=>a+z[1],0),left=255;e.forEach(([z,v],q)=>{let r=q==3?left:Math.min(left,Math.round(v/s*255));left-=r;j[k*4+q]=z;w[k*4+q]=r})
if(left>0)w[k*4]+=0}
console.log(nm,'hata',hata.toFixed(4),i.length/3,'üçgen',c,'köşe');return{name:nm,n:c,i:i.length,e:1,p:add(p),q:add(nn),x:add(x),uv:[0,0,1,1],u:add(u),j:add(j),w:add(w)}}
const meshes=[mesh(14000,'pc'),mesh(6000,'tel')],clips={}
for(let k in list){let c=list[k],o=clips[k]={n:c.n,fps:c.fps,q:[],t:[],s:[]};c.q.forEach((l,i)=>{let a=new Int16Array(c.n*4),pr=null;l.forEach((q,f)=>{if(pr&&pr.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);pr=q;q.toArray().forEach((v,z)=>a[f*4+z]=Math.round(v*32767))});o.q.push([i,add(a)])});o.t.push([0,add(new Float32Array(c.hipT.flatMap(v=>v.toArray())))])}
let head=Buffer.from(JSON.stringify({rigs:{[name]:{bones:J.map((j,i)=>[j[0],par[i],j[2]]),h:1,lo:0,mesh:meshes[0],lite:meshes[1],clips}}}));while(head.length%4)head=Buffer.concat([head,Buffer.from(' ')])
let len=Buffer.alloc(4);len.writeUInt32LE(head.length);fs.writeFileSync(file,Buffer.concat([len,head,...chunks]));console.log('bayt',4+head.length+off)}
