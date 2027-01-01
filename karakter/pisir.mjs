// Doku bölünmesi çok parçalı Tripo modelini yalnız biçimine göre küçültür: node karakter/pisir.mjs <model.glb> <hazırlık klasörü> <üçgen...>. Ham ağ H*, sade ağ L<üçgen>* dosyalarına yazılır, dokuyu pisir.py yeniden çıkarır
import fs from 'fs';import path from 'path';import {MeshoptSimplifier as S} from 'meshoptimizer';import {glb} from '../boss/glb.mjs';await S.ready
const [,,GLB,OUT,...R]=process.argv,{g,pr,acc,image}=glb(GLB),m=g.materials[0],P=acc(pr.attributes.POSITION),N=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),I=acc(pr.indices),yaz=(f,a)=>fs.writeFileSync(path.join(OUT,f),Buffer.from(a.buffer,a.byteOffset,a.byteLength))
let tx={renk:m.pbrMetallicRoughness.baseColorTexture,orm:m.pbrMetallicRoughness.metallicRoughnessTexture,norm:m.normalTexture};for(let k in tx)fs.writeFileSync(path.join(OUT,k+'.img'),image(tx[k].index))
yaz('HP',P);yaz('HN',N);yaz('HU',U);yaz('HI',I)
let mp=new Map,J=new Uint32Array(I.length),w=[];I.forEach((v,i)=>{let k=[0,1,2].map(c=>Math.round(P[v*3+c]*50000)).join();if(!mp.has(k)){mp.set(k,w.length);w.push(v)}J[i]=mp.get(k)})
let p=new Float32Array(w.length*3);w.forEach((v,i)=>p.set(P.subarray(v*3,v*3+3),i*3));console.log('kaynaşık köşe',w.length)
for(let r of R){let [x,e]=S.simplify(J,p,3,r*3,1,[]),q=new Map,y=Uint32Array.from(x,v=>{if(!q.has(v))q.set(v,q.size);return q.get(v)}),o=new Float32Array(q.size*3);for(let [a,i] of q)o.set(p.subarray(a*3,a*3+3),i*3);yaz('L'+r+'P',o);yaz('L'+r+'I',y);console.log(r,y.length/3,'köşe',q.size,'hata',e.toFixed(4))}
