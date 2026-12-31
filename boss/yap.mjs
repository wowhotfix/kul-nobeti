// Tripo bosslarını oyuna hazırlar: node boss/yap.mjs <model.glb> <AnimationLibrary_Godot_Standard.gltf> <ad> <hazırlık klasörü>  (npm: three meshoptimizer)
// Modeli küçültür, iskelet ve ağırlık takar, Quaternius hareketlerini (CC0) yeni ölçüye uyarlar. Çıktı: <ad>.bin ve renk.png
import fs from 'fs';import path from 'path';import * as T from 'three';import {MeshoptSimplifier as S} from 'meshoptimizer';await S.ready
const [,,GLB,ANIM,NAME,OUT]=process.argv,V=T.Vector3,Q=T.Quaternion
import {glb} from './glb.mjs';const {g,pr,acc,image}=glb(GLB)
const P0=acc(pr.attributes.POSITION),N0=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),I=acc(pr.indices),n=P0.length/3
fs.writeFileSync(path.join(OUT,'renk.png'),image(g.materials[0].pbrMetallicRoughness.baseColorTexture.index))
// model +X'e bakıyor: oyunda +Z ön. Boy 1, ayak tabanı 0
const P=new Float32Array(n*3),N=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=-P0[i*3+2];P[i*3+1]=P0[i*3+1]+.5;P[i*3+2]=P0[i*3];N[i*3]=-N0[i*3+2];N[i*3+1]=N0[i*3+1];N[i*3+2]=N0[i*3]}
// eklem yerleri: resimden ölçüldü
const J=[['pelvis',-1,[0,.535,0]],['spine_01','pelvis',[0,.585,0]],['spine_02','spine_01',[0,.64,0]],['spine_03','spine_02',[0,.705,0]],['neck_01','spine_03',[0,.835,-.01]],['Head','neck_01',[0,.865,0]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['clavicle_'+s,'spine_03',[x*.03,.8,-.01]],['upperarm_'+s,'clavicle_'+s,[x*.135,.785,-.02]],['lowerarm_'+s,'upperarm_'+s,[x*.207,.665,-.01]],['hand_'+s,'lowerarm_'+s,[x*.263,.538,.015]],['fingers_'+s,'hand_'+s,[x*.277,.488,.022]],['thigh_'+s,'pelvis',[x*.068,.52,.003]],['calf_'+s,'thigh_'+s,[x*.107,.34,.018]],['foot_'+s,'calf_'+s,[x*.145,.078,-.015]],['ball_'+s,'foot_'+s,[x*.152,.022,.06]])
const names=J.map(j=>j[0]),ix=Object.fromEntries(names.map((k,i)=>[k,i])),B=J.length,pos=J.map(j=>new V(...j[2])),par=J.map(j=>j[1]===-1?-1:ix[j[1]])
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(o,k,w)=>{for(let q in o)o[q]*=1-w;o[k]=(o[k]||0)+w}
const lin=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){let [a,p]=t[i-1],[c,q]=t[i];return p+(q-p)*Math.max(0,(x-a)/(c-a))}return t.at(-1)[1]}
const edge=[[.4,.2],[.5,.185],[.61,.14],[.66,.121],[.72,.112],[.76,.1],[1,.1]]
function weigh(x0,h,d){let s=x0>=0?'l':'r',x=Math.abs(x0),o={}
if(x>lin(edge,h)&&h>.38&&h<.9){ // kol
let a=pos[ix['upperarm_l']],e=pos[ix['lowerarm_l']],w=pos[ix['hand_l']],p=new V(x,h,d),along=(u,v)=>{let k=v.clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
o['upperarm_'+s]=1;mix(o,'lowerarm_'+s,sm(-.022,.008,along(e,w)));mix(o,'hand_'+s,sm(-.008,.01,along(w,pos[ix['fingers_l']])));mix(o,'fingers_'+s,sm(-.006,.01,along(pos[ix['fingers_l']],new V(.29,.42,.03))))
// omuzluk ve kürk: çoğu köprücükle, bir kısmı kolla gider
let top=sm(.7,.8,h)*(1-sm(.14,.24,x)*.45);mix(o,'clavicle_'+s,top*.75);let q=sm(.76,.86,h)*(1-sm(.1,.17,x));mix(o,'spine_03',q*.6);return o}
if(h>.6||h>.52){o.pelvis=1;mix(o,'spine_01',sm(.585,.625,h));mix(o,'spine_02',sm(.63,.675,h));mix(o,'spine_03',sm(.69,.74,h))
if(h>.74)mix(o,'clavicle_'+s,sm(.045,.11,x)*sm(.74,.79,h)*.6)
let hd=h>.905?1:x<.06&&d>-.075?sm(.842,.862,h):0;if(x<.06&&h<.905)mix(o,'neck_01',sm(.825,.845,h)*(1-hd)*.7);mix(o,'Head',hd)}else o.pelvis=1
if(h<.56){let ax=lin([[.078,.145],[.34,.107],[.52,.068]],h),az=lin([[.078,-.015],[.34,.018],[.52,.003]],h),r=Math.hypot(x-ax,d-az),flap=x<.042&&h>.38&&Math.abs(d)>.05
let plate=h>.36?sm(.05,.066,r):0,w=sm(.55,.45,h)*(1-plate*.42);if(flap){let k=sm(.55,.4,h)*.34;mix(o,'thigh_l',k/2);mix(o,'thigh_r',k/(2-k))}else mix(o,'thigh_'+s,w)
if(!(plate>.5&&h>.36)){mix(o,'calf_'+s,sm(.36,.315,h));mix(o,'foot_'+s,sm(.105,.072,h));mix(o,'ball_'+s,sm(.045,.075,d)*sm(.09,.06,h))}}
return o}
let W=new Float32Array(n*B);for(let i=0;i<n;i++){let o=weigh(P[i*3],P[i*3+1],P[i*3+2]);for(let k in o)W[i*B+ix[k]]=o[k]}
// ağ üstünde yumuşatma: aynı yerdeki köşeler tek sayılır
{let key=new Map,id=new Uint32Array(n);for(let i=0;i<n;i++){let k=[0,1,2].map(c=>Math.round(P[i*3+c]*20000)).join();if(!key.has(k))key.set(k,key.size);id[i]=key.get(k)}
let m=key.size,A=new Float32Array(m*B),c=new Float32Array(m);for(let i=0;i<n;i++){c[id[i]]++;for(let k=0;k<B;k++)A[id[i]*B+k]+=W[i*B+k]}for(let i=0;i<m;i++)for(let k=0;k<B;k++)A[i*B+k]/=c[i]
for(let t=0;t<6;t++){let X=A.slice(),q=new Float32Array(m).fill(1);for(let f=0;f<I.length;f+=3)for(let [a,b] of [[0,1],[1,2],[2,0]]){a=id[I[f+a]];b=id[I[f+b]];if(a==b)continue;q[a]++;q[b]++;for(let k=0;k<B;k++){X[a*B+k]+=A[b*B+k];X[b*B+k]+=A[a*B+k]}}for(let i=0;i<m;i++)for(let k=0;k<B;k++)A[i*B+k]=X[i*B+k]/q[i]}
for(let i=0;i<n;i++)for(let k=0;k<B;k++)W[i*B+k]=A[id[i]*B+k];console.log('köşe',n,'tekil',m)}
// --- hareketler
const an=JSON.parse(fs.readFileSync(ANIM)),ab=fs.readFileSync(path.join(path.dirname(ANIM),decodeURIComponent(an.buffers[0].uri))),aa=i=>{let a=an.accessors[i],v=an.bufferViews[a.bufferView],k={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type],o=(v.byteOffset||0)+(a.byteOffset||0);return new Float32Array(ab.buffer.slice(ab.byteOffset+o,ab.byteOffset+o+a.count*k*4))}
const pa={};an.nodes.forEach((x,i)=>(x.children||[]).forEach(c=>pa[c]=i))
const src=k=>({pelvis:'DEF-hips',spine_01:'DEF-spine.001',spine_02:'DEF-spine.002',spine_03:'DEF-spine.003',neck_01:'DEF-neck',Head:'DEF-head'})[k]||'DEF-'+{clavicle:'shoulder',upperarm:'upper_arm',lowerarm:'forearm',hand:'hand',thigh:'thigh',calf:'shin',foot:'foot',ball:'toe'}[k.split('_')[0]]+'.'+k.at(-1).toUpperCase()
const sk=an.skins[0],ib=aa(sk.inverseBindMatrices),bind={};sk.joints.forEach((j,i)=>bind[an.nodes[j].name]=new T.Matrix4().fromArray(ib,i*16).invert())
const nodeOf=Object.fromEntries(an.nodes.map((x,i)=>[x.name,i])),rotOf=m=>new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(m)),pOf=m=>new V().setFromMatrixPosition(m)
const hip0=pOf(bind['DEF-hips']),HS=.52/pOf(bind['DEF-thigh.L']).y;console.log('kaynak kalça',hip0.toArray(),'sol kol',pOf(bind['DEF-upper_arm.L']).toArray(),pOf(bind['DEF-forearm.L']).toArray())
// kol çizimdeki A duruşundan kaynağın duruşuna getirilir
const Rfix=names.map((k,i)=>{let [a,s]=k.split('_'),nx={upperarm:'lowerarm_',lowerarm:'hand_',hand:'hand_'}[a];if(a=='fingers')return null;if(!nx)return new Q
let u=a=='hand'?'lowerarm_'+s:k,v=nx+s,A=pos[ix[v]].clone().sub(pos[ix[u]]).normalize(),C=pOf(bind[src(v)]).sub(pOf(bind[src(u)])).normalize();return new Q().setFromUnitVectors(A,C)})
function clip(nm,{fps=15,from=0,to,ground=true,warp=u=>u,edit,grip=1}){let c=an.animations.find(a=>a.name==nm),tr={},end=0;for(let h of c.channels){let s=c.samplers[h.sampler],t=aa(s.input);end=Math.max(end,t.at(-1));(tr[h.target.node]??={})[h.target.path]={t,v:aa(s.output),step:s.interpolation=='STEP'}}
to??=end;let cnt=Math.max(2,Math.round((to-from)*fps)+1),q=names.map(()=>[]),hipT=[]
let get=(i,p,time,d)=>{let k=tr[i]?.[p];if(!k)return d;let l=p=='rotation'?4:3,j=0;while(j<k.t.length-2&&k.t[j+1]<time)j++;let j2=Math.min(k.t.length-1,j+1),u=k.t[j2]>k.t[j]?Math.min(1,Math.max(0,(time-k.t[j])/(k.t[j2]-k.t[j]))):0;return l==4?new Q().fromArray(k.v,j*4).slerp(new Q().fromArray(k.v,j2*4),u):new V().fromArray(k.v,j*3).lerp(new V().fromArray(k.v,j2*3),u)}
for(let f=0;f<cnt;f++){let time=from+(to-from)*warp(f/(cnt-1)),G={},glob=i=>{if(G[i])return G[i];let x=an.nodes[i],m=new T.Matrix4().compose(get(i,'translation',time,new V(...x.translation||[0,0,0])),get(i,'rotation',time,new Q(...x.rotation||[0,0,0,1])),new V(1,1,1));return G[i]=pa[i]!==undefined?glob(pa[i]).clone().multiply(m):m}
let Dq=names.map((k,i)=>{if(!Rfix[i])return null;let m=glob(nodeOf[src(k)]);return rotOf(m).multiply(rotOf(bind[src(k)]).invert()).multiply(Rfix[i])})
names.forEach((k,i)=>{let p=par[i]<0?new Q:Dq[par[i]],r;if(!Dq[i]){let s=k.at(-1)=='l'?1:-1;r=new Q().setFromAxisAngle(new V(0,0,1).applyAxisAngle(new V(0,1,0),0),0);r.setFromAxisAngle(new V(.05*s,.1,-1).normalize(),s*1.05*grip)}else r=p.clone().invert().multiply(Dq[i]);q[i].push(r)})
hipT.push(pOf(glob(nodeOf['DEF-hips'])).sub(hip0).multiplyScalar(HS).add(pos[0]))}
if(edit)edit(q,hipT,cnt)
return{n:cnt,fps:(cnt-1)/(to-from),q,hipT,ground}}
// oyunda hasar, saldırının beşte dördünde iner: silah önce kalkar, tam o anda çarpar
const swing=u=>lin([[0,0],[.35,.2],[.6,.27],[.8,.46],[1,.66]],u)
const list={idle:clip('Idle_Loop',{fps:12}),walk:clip('Walk_Loop',{}),atk:clip('Sword_Attack',{fps:20,warp:swing}),hit:clip('Hit_Chest',{fps:20}),die:clip('Death01',{fps:15})}
// ayaklar yere bassın: her karede en alçak köşe 0'a
const low=[];for(let i=0;i<n;i+=5)low.push(i)
function bonesAt(c,f){let M=[];for(let i=0;i<B;i++){let t=i?pos[i].clone().sub(pos[par[i]]):c.hipT[f],m=new T.Matrix4().compose(t,c.q[i][f],new V(1,1,1));M[i]=i?M[par[i]].clone().multiply(m):m}return M.map((m,i)=>m.clone().multiply(new T.Matrix4().makeTranslation(-pos[i].x,-pos[i].y,-pos[i].z)))}
for(let k in list){let c=list[k],lift=[];for(let f=0;f<c.n;f++){let M=bonesAt(c,f),mn=9;for(let i of low){let y=0;for(let j=0;j<B;j++){let w=W[i*B+j];if(w>.02){let e=M[j].elements;y+=w*(e[1]*P[i*3]+e[5]*P[i*3+1]+e[9]*P[i*3+2]+e[13])}}mn=Math.min(mn,y)}lift.push(mn)}
c.hipT.forEach((v,f)=>v.y-=lift[f]);console.log(k,c.n,'kare, taban',Math.min(...lift).toFixed(3),Math.max(...lift).toFixed(3))}
// --- küçültme ve paket
const A5=new Float32Array(n*5);for(let i=0;i<n;i++){A5.set(N.subarray(i*3,i*3+3),i*5);A5[i*5+3]=U[i*2];A5[i*5+4]=U[i*2+1]}
let chunks=[],off=0;const add=a=>{let q=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(q);off+=q.length;let p=(4-off%4)%4;if(p){chunks.push(Buffer.alloc(p));off+=p}return o}
function mesh(tris,nm){let [i]=S.simplifyWithAttributes(I,P,3,A5,5,[.25,.25,.25,1,1],null,tris*3,1,['Permissive']);let m=new Map,x=new Uint16Array(i.length);i.forEach((v,k)=>{if(!m.has(v))m.set(v,m.size);x[k]=m.get(v)});let c=m.size,p=new Int16Array(c*3),nn=new Int8Array(c*4),u=new Uint16Array(c*2),j=new Uint8Array(c*4),w=new Uint8Array(c*4)
for(let [a,k] of m){for(let q=0;q<3;q++){p[k*3+q]=Math.round(P[a*3+q]*32767);nn[k*4+q]=Math.round(N[a*3+q]*127)}for(let q=0;q<2;q++)u[k*2+q]=Math.round(Math.min(1,Math.max(0,U[a*2+q]))*65535)
let e=[...Array(B).keys()].map(z=>[z,W[a*B+z]]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=e.reduce((a,z)=>a+z[1],0),left=255;e.forEach(([z,v],q)=>{let r=q==3?left:Math.min(left,Math.round(v/s*255));left-=r;j[k*4+q]=z;w[k*4+q]=r})
if(left>0)w[k*4]+=0}
console.log(nm,i.length/3,'üçgen',c,'köşe');return{name:nm,n:c,i:i.length,e:1,p:add(p),q:add(nn),x:add(x),uv:[0,0,1,1],u:add(u),j:add(j),w:add(w)}}
const meshes=[mesh(14000,'pc'),mesh(6000,'tel')],clips={}
for(let k in list){let c=list[k],o=clips[k]={n:c.n,fps:c.fps,q:[],t:[],s:[]};c.q.forEach((l,i)=>{let a=new Int16Array(c.n*4),pr=null;l.forEach((q,f)=>{if(pr&&pr.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);pr=q;q.toArray().forEach((v,z)=>a[f*4+z]=Math.round(v*32767))});o.q.push([i,add(a)])});o.t.push([0,add(new Float32Array(c.hipT.flatMap(v=>v.toArray())))])}
let head=Buffer.from(JSON.stringify({rigs:{[NAME]:{bones:J.map((j,i)=>[j[0],par[i],j[2]]),h:1,lo:0,mesh:meshes[0],lite:meshes[1],clips}}}));while(head.length%4)head=Buffer.concat([head,Buffer.from(' ')])
let len=Buffer.alloc(4);len.writeUInt32LE(head.length);fs.writeFileSync(path.join(OUT,NAME+'.bin'),Buffer.concat([len,head,...chunks]));console.log('bayt',4+head.length+off)
