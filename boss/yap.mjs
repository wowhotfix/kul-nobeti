// Tripo insan bosslarını oyuna hazırlar: node boss/yap.mjs <model.glb> <AnimationLibrary_Godot_Standard.gltf> <boss1|boss2|boss3|boss5|boss6> <hazırlık klasörü>  (npm: three meshoptimizer)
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
}else if(NAME=='boss5'){J=[['pelvis',-1,[0,.54,-.005]],['spine_01','pelvis',[0,.6,-.005]],['spine_02','spine_01',[0,.65,-.005]],['spine_03','spine_02',[0,.7,-.01]],['neck_01','spine_03',[0,.825,-.015]],['Head','neck_01',[0,.85,-.005]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['clavicle_'+s,'spine_03',[x*.03,.775,-.02]],['upperarm_'+s,'clavicle_'+s,[x*.12,.745,-.018]],['lowerarm_'+s,'upperarm_'+s,[x*.18,.625,-.012]],['hand_'+s,'lowerarm_'+s,[x*.23,.52,.035]],['fingers_'+s,'hand_'+s,[x*.245,.465,.055]],['thigh_'+s,'pelvis',[x*.06,.52,-.005]],['calf_'+s,'thigh_'+s,[x*.093,.3,-.005]],['foot_'+s,'calf_'+s,[x*.11,.085,-.03]],['ball_'+s,'foot_'+s,[x*.117,.022,.045]])
// Gelgit Pençesi: ortası x=.028, kolları eşit değil, sağ kıskaç büyük. fingers: kıskacın oynayan iç parmağı
}else if(NAME=='boss6'){const c=.028;J=[['pelvis',-1,[c,.54,-.065]],['spine_01','pelvis',[c,.61,-.07]],['spine_02','spine_01',[c,.665,-.07]],['spine_03','spine_02',[c,.72,-.075]],['neck_01','spine_03',[c,.86,-.07]],['Head','neck_01',[c,.885,-.05]]]
for(let [s,x] of [['l',1],['r',-1]]){let [u,e,h,f]=s=='l'?[[.225,.77,-.09],[.325,.655,-.1],[.385,.55,-.05],[.365,.475,.02]]:[[-.185,.77,-.085],[-.262,.69,-.08],[-.32,.6,.02],[-.27,.51,.1]]
J.push(['clavicle_'+s,'spine_03',[c+x*.05,.81,-.08]],['upperarm_'+s,'clavicle_'+s,u],['lowerarm_'+s,'upperarm_'+s,e],['hand_'+s,'lowerarm_'+s,h],['fingers_'+s,'hand_'+s,f],['thigh_'+s,'pelvis',[c+x*.1,.51,-.06]],['calf_'+s,'thigh_'+s,[c+x*.142,.33,-.055]],['foot_'+s,'calf_'+s,[c+x*.163,.1,-.09]],['ball_'+s,'foot_'+s,[c+x*.175,.025,.02]])}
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
}else if(NAME=='boss5'){const edge=[[.38,.165],[.5,.16],[.55,.148],[.58,.135],[.61,.118],[.64,.106],[.68,.1],[.7,.096],[1,.096]]
weigh=(x0,h,d)=>{let s=x0>=0?'l':'r',x=Math.abs(x0),o={}
if(x>lin(edge,h)&&h>.38&&h<.86){
let e=pos[ix['lowerarm_l']],w=pos[ix['hand_l']],f=pos[ix['fingers_l']],p=new V(x,h,d),along=(u,v)=>{let k=v.clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
o['upperarm_'+s]=1;mix(o,'lowerarm_'+s,sm(-.02,.012,along(e,w)));mix(o,'hand_'+s,sm(-.01,.012,along(w,f)));mix(o,'fingers_'+s,sm(-.006,.01,along(f,new V(.257,.41,.07))))
// dikenli omuzluk tek parça kalsın: üst yarısı köprücükle, alt katı kolla
mix(o,'clavicle_'+s,sm(.665,.75,h)*(1-sm(.15,.24,x)*.3)*.8);return o}
o.pelvis=1
if(h>.54){mix(o,'spine_01',sm(.59,.63,h));mix(o,'spine_02',sm(.635,.67,h));mix(o,'spine_03',sm(.67,.71,h))
if(h>.69)mix(o,'clavicle_'+s,sm(.05,.1,x)*sm(.69,.76,h)*.7)
let r=Math.hypot(x,d+.005),hd=x<.07&&(h>.858||r<.052||d>.03&&h>.828)?sm(.828,.85,h):0;if(h<.86&&x<.045&&r<.05)mix(o,'neck_01',sm(.8,.825,h)*(1-hd)*.7);mix(o,'Head',hd)}
// zırh etek: ön ve arka levha iki bacağa ortak, yanlar kendi bacağına; bacağın kendisi tam uyar
if(h<.6){let t=(.52-h)/.22,ax=.06+.033*t,rr=Math.hypot(x-ax,d+.005),etek=h>.345?sm(.046,.058,h<.4?rr:9):0,w=sm(.59,.42,h)*(1-etek*.3),pay=etek?.5+.5*sm(0,.09,x):1
let t2='thigh_'+(s=='l'?'r':'l');mix(o,'thigh_'+s,w);if(pay<1){let k=o['thigh_'+s]*(1-pay);o['thigh_'+s]-=k;o[t2]=(o[t2]||0)+k}
if(!etek)mix(o,'calf_'+s,sm(.325,.275,h));mix(o,'foot_'+s,sm(.105,.07,h));mix(o,'ball_'+s,sm(.02,.055,d)*sm(.085,.055,h))}
return o}
}else if(NAME=='boss6'){const sag=[[.23,.208],[.5,.206],[.6,.2],[.64,.175],[.68,.15],[.72,.142],[.8,.138],[1,.138]],sol=[[.23,.285],[.5,.28],[.6,.245],[.65,.21],[.7,.187],[.75,.18],[.8,.178],[1,.178]]
weigh=(x0,h,d)=>{let X=x0-.028,s=X>=0?'l':'r',x=Math.abs(X),o={}
if(Math.abs(x0)>lin(s=='l'?sol:sag,h)&&h>.23&&h<.945){let e=pos[ix['lowerarm_'+s]],w=pos[ix['hand_'+s]],f=pos[ix['fingers_'+s]],p=new V(x0,h,d),along=(u,v)=>{let k=v.clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
o['upperarm_'+s]=1;mix(o,'lowerarm_'+s,sm(-.03,.02,along(e,w)));mix(o,'hand_'+s,sm(-.015,.03,along(w,f)))
let ic=s=='r'?h>.285&&h<.5&&-x0<lin([[.29,.268],[.35,.28],[.42,.305],[.5,.315]],h):h>.325&&h<.485&&x0<lin([[.33,.362],[.4,.377],[.48,.392]],h)
if(ic)mix(o,'fingers_'+s,sm(.5,.465,h));mix(o,'clavicle_'+s,sm(.745,.81,h)*.85);return o}
o.pelvis=1
if(h>.54){mix(o,'spine_01',sm(.59,.635,h));mix(o,'spine_02',sm(.645,.685,h));mix(o,'spine_03',sm(.69,.735,h))
if(h>.72)mix(o,'clavicle_'+s,sm(.09,.16,x)*sm(.72,.79,h)*.6)
let hd=x<.158?Math.max(sm(-.01,.012,h-(.893-.27*d)),x<.085&&d>.015?sm(.815,.835,h):0):0;if(x<.12)mix(o,'neck_01',sm(.84,.88,h)*(1-hd)*.6);mix(o,'Head',hd)}
if(h<.62){let kasik=sm(.05,.09,x),plak=h>.41?sm(.15,.185,x)*.3:0,w=sm(.6,.45,h)*(h>.47?kasik:1)*(1-plak)
mix(o,'thigh_'+s,w);mix(o,'calf_'+s,sm(.37,.3,h));mix(o,'foot_'+s,sm(.13,.09,h));mix(o,'ball_'+s,sm(-.01,.035,d)*sm(.1,.06,h))}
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
// eklemi, kemiğin üstündeki parçaya göre ek açıyla çevirir
const ek=(q,k,ax,a,f)=>q[ix[k]][f].premultiply(new Q().setFromAxisAngle(new V(...ax),a))
let ed=()=>undefined,grip=1
// Küllerin Beyi asasını yere dik tutar: sağ dirsek bükük durur, vururken açılır
if(NAME=='boss5')ed=k=>(q,h,n)=>{for(let f=0;f<n;f++){let u=f/(n-1),b=k=='atk'?1-sm(0,.2,u)+sm(.85,1,u):k=='die'?1-sm(0,.5,u):1;ek(q,'upperarm_l',[0,0,1],.14,f);ek(q,'upperarm_r',[0,0,1],-.14-.1*b,f);ek(q,'lowerarm_r',[1,0,0],-1.05*b,f)
// cast: asa ve sol el kalkar, büyü birikir, .8'de asa yere vurulur. bolt: kristal öne uzanır, yarıda küre çıkar
if(k=='cast'||k=='bolt'){let c=k=='cast',a=c?sm(0,.32,u)*(1-sm(.7,.81,u)):sm(.22,.48,u)*(1-sm(.62,1,u)),g=c?sm(.7,.81,u)*(1-sm(.9,1,u)):sm(0,.2,u)*(1-sm(.22,.45,u)),x=[1,0,0],tr=c?.03*Math.sin(u*70)*a:0
ek(q,'upperarm_r',x,(c?-1.75:-.85)*a+(c?-.2:.35)*g+tr,f);ek(q,'lowerarm_r',x,(c?.7:.55)*a,f);ek(q,'hand_r',x,(c?1.05:.95)*a+(c?.1:-.25)*g,f)
ek(q,'upperarm_l',x,(c?-1.5:.35)*a-.1*g,f);ek(q,'lowerarm_l',x,(c?-.55:-.3)*a,f);if(c)ek(q,'upperarm_l',[0,0,1],.75*a,f)
ek(q,'spine_02',x,(c?-.14:.12)*a+(c?.3:-.1)*g,f);ek(q,'Head',x,(c?-.12:0)*a-.1*g,f)}}}
// Gelgit Pençesi: kıskaçlar bacaklara değmesin diye kollar açık; iç parmak nefesle oynar, vuruşta kapanır
if(NAME=='boss6'){grip=0;ed=k=>(q,h,n)=>{for(let f=0;f<n;f++){let u=f/(n-1),b=k=='atk'?.45:1,ac=k=='idle'?.12+.1*Math.sin(u*Math.PI*2):k=='walk'?.1:k=='atk'?.42*sm(0,.4,u)*(1-sm(.7,.8,u))-.12*sm(.72,.8,u)*(1-sm(.9,1,u)):.25
ek(q,'upperarm_l',[0,0,1],.5,f);ek(q,'upperarm_r',[0,0,1],-.5*b,f);ek(q,'fingers_l',[0,0,1],-ac,f);ek(q,'fingers_r',[0,0,1],ac,f)}}}
const C=(k,nm,o)=>clip(nm,{...o,grip,edit:ed(k)}),list={idle:C('idle','Idle_Loop',{fps:12}),walk:C('walk','Walk_Loop',{}),atk:C('atk','Sword_Attack',{fps:20,warp:swing}),hit:C('hit','Hit_Chest',{fps:20}),die:C('die','Death01',{fps:15})}
if(NAME=='boss5')Object.assign(list,{cast:C('cast','Idle_Loop',{to:1.05,fps:24}),bolt:C('bolt','Idle_Loop',{to:.7,fps:24})})
zemin(list,M,W,pos,par)
paketle(path.join(OUT,NAME+'.bin'),NAME,J,par,M,W,list,{agirlik:[.25,.25,.25,4,4]})
