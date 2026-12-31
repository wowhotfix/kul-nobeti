// Tripo insan bosslarını oyuna hazırlar: node boss/yap.mjs <model.glb> <AnimationLibrary_Godot_Standard.gltf> <boss1|boss2|boss3> <hazırlık klasörü>  (npm: three meshoptimizer)
// Modeli küçültür, iskelet ve ağırlık takar, Quaternius hareketlerini (CC0) yeni ölçüye uyarlar. Çıktı: <ad>.bin, renk.img, orm.img, norm.img
import fs from 'fs';import path from 'path';import * as T from 'three';import {yukle,yumusat,zemin,paketle} from './ortak.mjs'
const [,,GLB,ANIM,NAME,OUT]=process.argv,V=T.Vector3,Q=T.Quaternion
const M=yukle(GLB,OUT),{P,n}=M
let J,weigh
// her bossun eklem yerleri ve ağırlık kuralı kendi resminden ölçüldü
function iskelet(){if(NAME=='boss1'){J=[['pelvis',-1,[0,.535,0]],['spine_01','pelvis',[0,.585,0]],['spine_02','spine_01',[0,.64,0]],['spine_03','spine_02',[0,.705,0]],['neck_01','spine_03',[0,.835,-.01]],['Head','neck_01',[0,.865,0]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['clavicle_'+s,'spine_03',[x*.03,.8,-.01]],['upperarm_'+s,'clavicle_'+s,[x*.135,.785,-.02]],['lowerarm_'+s,'upperarm_'+s,[x*.207,.665,-.01]],['hand_'+s,'lowerarm_'+s,[x*.263,.538,.015]],['fingers_'+s,'hand_'+s,[x*.277,.488,.022]],['thigh_'+s,'pelvis',[x*.068,.52,.003]],['calf_'+s,'thigh_'+s,[x*.107,.34,.018]],['foot_'+s,'calf_'+s,[x*.145,.078,-.015]],['ball_'+s,'foot_'+s,[x*.152,.022,.06]])
}else if(NAME=='boss2'){J=[['pelvis',-1,[0,.55,0]],['spine_01','pelvis',[0,.63,0]],['spine_02','spine_01',[0,.67,0]],['spine_03','spine_02',[0,.71,-.005]],['neck_01','spine_03',[0,.855,-.01]],['Head','neck_01',[0,.88,-.005]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['clavicle_'+s,'spine_03',[x*.03,.79,-.02]],['upperarm_'+s,'clavicle_'+s,[x*.125,.775,-.025]],['lowerarm_'+s,'upperarm_'+s,[x*.177,.65,-.02]],['hand_'+s,'lowerarm_'+s,[x*.226,.53,.025]],['fingers_'+s,'hand_'+s,[x*.24,.485,.035]],['thigh_'+s,'pelvis',[x*.058,.525,0]],['calf_'+s,'thigh_'+s,[x*.092,.292,-.005]],['foot_'+s,'calf_'+s,[x*.112,.085,-.028]],['ball_'+s,'foot_'+s,[x*.118,.022,.04]])
}else{J=[['pelvis',-1,[0,.53,0]],['spine_01','pelvis',[0,.59,0]],['spine_02','spine_01',[0,.64,0]],['spine_03','spine_02',[0,.7,-.005]],['neck_01','spine_03',[0,.835,-.02]],['Head','neck_01',[0,.865,-.01]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['clavicle_'+s,'spine_03',[x*.03,.79,-.02]],['upperarm_'+s,'clavicle_'+s,[x*.125,.775,-.025]],['lowerarm_'+s,'upperarm_'+s,[x*.198,.65,-.01]],['hand_'+s,'lowerarm_'+s,[x*.262,.53,.045]],['fingers_'+s,'hand_'+s,[x*.28,.478,.055]],['thigh_'+s,'pelvis',[x*.062,.52,0]],['calf_'+s,'thigh_'+s,[x*.075,.3,.005]],['foot_'+s,'calf_'+s,[x*.1,.075,-.035]],['ball_'+s,'foot_'+s,[x*.108,.022,.04]])
}}
iskelet()
const names=J.map(j=>j[0]),ix=Object.fromEntries(names.map((k,i)=>[k,i])),B=J.length,pos=J.map(j=>new V(...j[2])),par=J.map(j=>j[1]===-1?-1:ix[j[1]])
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(o,k,w)=>{for(let q in o)o[q]*=1-w;o[k]=(o[k]||0)+w}
const lin=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){let [a,p]=t[i-1],[c,q]=t[i];return p+(q-p)*Math.max(0,(x-a)/(c-a))}return t.at(-1)[1]}
if(NAME=='boss1'){const edge=[[.4,.2],[.5,.185],[.61,.14],[.66,.121],[.72,.112],[.76,.1],[1,.1]]
weigh=(x0,h,d)=>{let s=x0>=0?'l':'r',x=Math.abs(x0),o={}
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
}else if(NAME=='boss2'){const edge=[[.4,.14],[.52,.155],[.55,.145],[.58,.132],[.61,.112],[.64,.1],[.67,.1],[.7,.096],[1,.096]]
weigh=(x0,h,d)=>{let s=x0>=0?'l':'r',x=Math.abs(x0),o={}
if(x>lin(edge,h)&&h>.4&&h<.86){
let e=pos[ix['lowerarm_l']],w=pos[ix['hand_l']],f=pos[ix['fingers_l']],p=new V(x,h,d),along=(u,v)=>{let k=v.clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
o['upperarm_'+s]=1;mix(o,'lowerarm_'+s,sm(-.02,.012,along(e,w)));mix(o,'hand_'+s,sm(-.01,.012,along(w,f)));mix(o,'fingers_'+s,sm(-.006,.01,along(f,new V(.25,.435,.045))))
let top=sm(.7,.8,h)*(1-sm(.13,.2,x)*.6);mix(o,'clavicle_'+s,top*.75);return o}
o.pelvis=1
if(h>.52){mix(o,'spine_01',sm(.6,.65,h));mix(o,'spine_02',sm(.655,.685,h));mix(o,'spine_03',sm(.68,.715,h))
if(h>.72)mix(o,'clavicle_'+s,sm(.06,.11,x)*sm(.72,.78,h)*.6)
let hd=x<.075?sm(.862,.878,h):0;if(x<.075)mix(o,'neck_01',sm(.85,.868,h)*(1-hd)*.6);mix(o,'Head',hd)}
if(h<.56){let plate=h>.5&&h<.62?sm(.07,.095,x)*.45:0,w=sm(.555,.465,h)*(1-plate),near=h>.38?.5*(1-sm(0,.025,x)):0
mix(o,'thigh_'+s,w);if(near){let k=o['thigh_'+s]*near;o['thigh_'+s]-=k;let t='thigh_'+(s=='l'?'r':'l');o[t]=(o[t]||0)+k}
mix(o,'calf_'+s,sm(.315,.27,h));mix(o,'foot_'+s,sm(.1,.068,h));mix(o,'ball_'+s,sm(.02,.055,d)*sm(.08,.055,h))}
return o}
}else{const edge=[[.4,.17],[.5,.17],[.55,.16],[.6,.138],[.64,.115],[.67,.102],[.7,.1],[.75,.1],[1,.1]]
weigh=(x0,h,d)=>{let s=x0>=0?'l':'r',x=Math.abs(x0),o={}
if(x>lin(edge,h)&&h>.4&&h<.86){
let e=pos[ix['lowerarm_l']],w=pos[ix['hand_l']],f=pos[ix['fingers_l']],p=new V(x,h,d),along=(u,v)=>{let k=v.clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
o['upperarm_'+s]=1;mix(o,'lowerarm_'+s,sm(-.02,.012,along(e,w)));mix(o,'hand_'+s,sm(-.01,.012,along(w,f)));mix(o,'fingers_'+s,sm(-.006,.01,along(f,new V(.295,.43,.06))))
let top=sm(.7,.8,h)*(1-sm(.13,.2,x)*.6);mix(o,'clavicle_'+s,top*.75);return o}
o.pelvis=1
if(h>.52){mix(o,'spine_01',sm(.595,.625,h));mix(o,'spine_02',sm(.63,.66,h));mix(o,'spine_03',sm(.655,.69,h))
if(h>.72)mix(o,'clavicle_'+s,sm(.06,.11,x)*sm(.72,.78,h)*.6)
let hd=x<.075?sm(.838,.872,h):0;if(x<.075)mix(o,'neck_01',sm(.815,.84,h)*(1-hd)*.8);mix(o,'Head',hd)}
if(h<.56){let plate=h>.42?sm(.07,.095,x)*.45:0,w=sm(.55,.45,h)*(1-plate),near=h>.38?.5*(1-sm(0,.025,x)):0
mix(o,'thigh_'+s,w);if(near){let k=o['thigh_'+s]*near;o['thigh_'+s]-=k;let t='thigh_'+(s=='l'?'r':'l');o[t]=(o[t]||0)+k}
mix(o,'calf_'+s,sm(.325,.275,h));mix(o,'foot_'+s,sm(.095,.062,h));mix(o,'ball_'+s,sm(.02,.055,d)*sm(.08,.055,h))}
return o}
}
let W=new Float32Array(n*B);for(let i=0;i<n;i++){let o=weigh(P[i*3],P[i*3+1],P[i*3+2]);for(let k in o)W[i*B+ix[k]]=o[k]}
yumusat(W,M,B,6)
// --- hareketler
const an=JSON.parse(fs.readFileSync(ANIM)),ab=fs.readFileSync(path.join(path.dirname(ANIM),decodeURIComponent(an.buffers[0].uri))),aa=i=>{let a=an.accessors[i],v=an.bufferViews[a.bufferView],k={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type],o=(v.byteOffset||0)+(a.byteOffset||0);return new Float32Array(ab.buffer.slice(ab.byteOffset+o,ab.byteOffset+o+a.count*k*4))}
const pa={};an.nodes.forEach((x,i)=>(x.children||[]).forEach(c=>pa[c]=i))
const src=k=>({pelvis:'DEF-hips',spine_01:'DEF-spine.001',spine_02:'DEF-spine.002',spine_03:'DEF-spine.003',neck_01:'DEF-neck',Head:'DEF-head'})[k]||'DEF-'+{clavicle:'shoulder',upperarm:'upper_arm',lowerarm:'forearm',hand:'hand',thigh:'thigh',calf:'shin',foot:'foot',ball:'toe'}[k.split('_')[0]]+'.'+k.at(-1).toUpperCase()
const sk=an.skins[0],ib=aa(sk.inverseBindMatrices),bind={};sk.joints.forEach((j,i)=>bind[an.nodes[j].name]=new T.Matrix4().fromArray(ib,i*16).invert())
const nodeOf=Object.fromEntries(an.nodes.map((x,i)=>[x.name,i])),rotOf=m=>new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(m)),pOf=m=>new V().setFromMatrixPosition(m)
const hip0=pOf(bind['DEF-hips']),HS=pos[ix.thigh_l].y/pOf(bind['DEF-thigh.L']).y;console.log('kaynak kalça',hip0.toArray(),'sol kol',pOf(bind['DEF-upper_arm.L']).toArray(),pOf(bind['DEF-forearm.L']).toArray())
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
zemin(list,M,W,pos,par)
paketle(path.join(OUT,NAME+'.bin'),NAME,J,par,M,W,list,{agirlik:[.25,.25,.25,4,4]})
