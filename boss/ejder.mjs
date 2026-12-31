// Buzdiş: node boss/ejder.mjs <model.glb> <boss4> <hazırlık klasörü>. Ejder iskeleti, ağırlıkları ve elle yazılmış hareketleri
import path from 'path';import * as T from 'three';import {yukle,yumusat,zemin,paketle} from './ortak.mjs'
const [,,GLB,NAME,OUT]=process.argv,V=T.Vector3,Q=T.Quaternion,M=yukle(GLB,OUT),{P,n}=M
const J=[['pelvis',-1,[0,.34,.25]],['spine_01','pelvis',[0,.43,.26]],['spine_02','spine_01',[0,.53,.26]],['neck_01','spine_02',[0,.64,.25]],['neck_02','neck_01',[0,.72,.27]],['Head','neck_02',[0,.775,.33]]
,['tail_01','pelvis',[0,.3,.17]],['tail_02','tail_01',[.035,.25,.03]],['tail_03','tail_02',[.09,.2,-.1]],['tail_04','tail_03',[.17,.165,-.22]],['tail_05','tail_04',[.29,.18,-.35]]]
for(let [s,x] of [['l',1],['r',-1]])J.push(['wing_01_'+s,'spine_02',[x*.09,.6,.2]],['wing_02_'+s,'wing_01_'+s,[x*.2,.625,.17]],['wing_03_'+s,'wing_02_'+s,[x*.225,.8,.18]],['wing_04_'+s,'wing_03_'+s,[x*.35,.67,.14]]
,['upperarm_'+s,'spine_02',[x*.085,.55,.27]],['lowerarm_'+s,'upperarm_'+s,[x*.135,.48,.27]],['hand_'+s,'lowerarm_'+s,[x*.205,.43,.35]],['thigh_'+s,'pelvis',[x*.085,.33,.28]],['calf_'+s,'thigh_'+s,[x*.115,.21,.31]],['foot_'+s,'calf_'+s,[x*.14,.08,.28]])
const names=J.map(j=>j[0]),ix=Object.fromEntries(names.map((k,i)=>[k,i])),B=J.length,pos=J.map(j=>new V(...j[2])),par=J.map(j=>j[1]===-1?-1:ix[j[1]])
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(o,k,w)=>{for(let q in o)o[q]*=1-w;o[k]=(o[k]||0)+w}
const lin=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){let [a,p]=t[i-1],[c,q]=t[i];return p+(q-p)*Math.max(0,(x-a)/(c-a))}return t.at(-1)[1]}
function weigh(x0,h,d){let s=x0>=0?'l':'r',x=Math.abs(x0),o={pelvis:1}
// gövde ve boyun
mix(o,'spine_01',sm(.36,.45,h));mix(o,'spine_02',sm(.46,.55,h));mix(o,'neck_01',sm(.61,.67,h)*(1-sm(.09,.12,x)));mix(o,'neck_02',sm(.68,.74,h)*(1-sm(.09,.12,x)))
if(x<.13&&h>.64)mix(o,'Head',Math.max(sm(.82,.845,h)*sm(.02,.03,x),sm(.285,.345,d+(h-.75)*.5)*sm(.655,.7,h)))
// kuyruk: boydan boya tek yön, d ile ilerler
let t=sm(.225,.13,d)*sm(.46,.38,h);if(h<.46&&d<.225&&!(x>.2&&d>.02&&h>.3)){mix(o,'tail_01',t);mix(o,'tail_02',sm(.08,-.02,d));mix(o,'tail_03',sm(-.05,-.15,d));mix(o,'tail_04',sm(-.17,-.27,d));mix(o,'tail_05',sm(-.3,-.4,d))}
// kanat: gövdenin arkasındaki düzlem
if(d<.235&&d>-.03&&h>.33&&(x>.2||h>.42)){let w=sm(...(h>.54?[.095,.15]:[.075,.12]),x)*(x>.2?1:sm(.235,.205,d));mix(o,'wing_01_'+s,w)
if(w>0){mix(o,'wing_02_'+s,w*sm(.16,.225,x));mix(o,'wing_03_'+s,w*Math.max(sm(.77,.81,h),sm(.215,.28,x)));mix(o,'wing_04_'+s,w*sm(.29,.41,x))}}
// kol
else if(d>.2&&h>.34&&h<.62&&x>.06&&(h>.44||x>.15||d>.35&&x>.13)){let p=new V(x,h,d),al=(a,b)=>{let u=pos[ix[a+'_l']],k=pos[ix[b+'_l']].clone().sub(u);return p.clone().sub(u).dot(k)/k.length()}
mix(o,'upperarm_'+s,sm(.065,.1,x)*sm(.61,.56,h));mix(o,'lowerarm_'+s,sm(-.02,.02,al('lowerarm','hand'))*sm(.1,.13,x));mix(o,'hand_'+s,sm(-.015,.015,al('lowerarm','hand')-pos[ix.lowerarm_l].distanceTo(pos[ix.hand_l]))*sm(.13,.16,x))}
// bacak
if(d>.18&&h<.42&&!(x>.15&&h>.33)){let w=sm(...(h>.17?[.04,.085]:[.03,.05]),x)*sm(.42,.31,h)*sm(.18,.21,d);mix(o,'thigh_'+s,w);if(w>.3){mix(o,'calf_'+s,sm(.24,.18,h));mix(o,'foot_'+s,sm(.105,.06,h))}}
return o}
let W=new Float32Array(n*B);for(let i=0;i<n;i++){let o=weigh(P[i*3],P[i*3+1],P[i*3+2]);for(let k in o)W[i*B+ix[k]]=o[k]}
yumusat(W,M,B,7)
// dönme noktası ayakların ortasına gelsin
const KAY=.2;for(let i=0;i<n;i++)P[i*3+2]-=KAY;pos.forEach((p,i)=>{p.z-=KAY;J[i][2][2]-=KAY})
// --- hareketler. Dönüş [x öne eğilme, y sola dönme, z] radyan; adı _ ile biten kemik iki yana aynalanır
const TAU=Math.PI*2,sin=(u,f=0)=>Math.sin((u+f)*TAU)
function clip(sec,fps,pose){let cnt=Math.round(sec*fps)+1,q=names.map(()=>[]),hipT=[];for(let f=0;f<cnt;f++){let p=pose(f/(cnt-1)),r={};for(let k in p)if(k!='at'){if(k.endsWith('_')){r[k+'l']=p[k];r[k+'r']=[p[k][0],-p[k][1],-p[k][2]]}}for(let k in p)if(k!='at'&&!k.endsWith('_'))r[k]=(r[k]||[0,0,0]).map((v,i)=>v+p[k][i])
names.forEach((k,i)=>q[i].push(new Q().setFromEuler(new T.Euler(...(r[k]||[0,0,0]),'YXZ'))));hipT.push(pos[0].clone().add(new V(...(p.at||[0,0,0]))))}return{n:cnt,fps,q,hipT}}
const tail=(u,a,up=0)=>Object.fromEntries([1,2,3,4,5].map(i=>['tail_0'+i,[up+a*.25*sin(u,-.1*i),a*(.5+.18*i)*sin(u,-.13*i),0]]))
// anahtar pozlar arası yumuşak geçiş
const keys=(ks,u)=>{let i=1;while(i<ks.length-1&&u>ks[i][0])i++;let [a,p]=ks[i-1],[b,q]=ks[i],w=sm(a,b,u),o={};for(let k of new Set([...Object.keys(p),...Object.keys(q)]))o[k]=[0,1,2].map(z=>(p[k]?.[z]||0)*(1-w)+(q[k]?.[z]||0)*w);return o}
const plus=(a,b)=>{let o={...a};for(let k in b)o[k]=(o[k]||[0,0,0]).map((v,i)=>v+b[k][i]);return o}
const kalk={pelvis:[-.12,0,0],spine_01:[-.14,0,0],spine_02:[-.16,0,0],neck_01:[-.22,0,0],neck_02:[-.12,0,0],Head:[.35,0,0],wing_01_:[-.1,-.1,.42],wing_02_:[0,0,.22],wing_03_:[0,0,.15],wing_04_:[0,-.1,.12],upperarm_:[-.75,0,.35],lowerarm_:[-.5,0,0],thigh_:[.1,0,0],tail_01:[.12,0,0],tail_02:[.12,0,0],at:[0,.0,-.03]}
const vur={pelvis:[.3,0,0],spine_01:[.24,0,0],spine_02:[.26,0,0],neck_01:[.3,0,0],neck_02:[.15,0,0],Head:[-.55,0,0],wing_01_:[0,-.75,-.3],wing_02_:[0,-.35,-.12],wing_03_:[0,-.2,-.1],wing_04_:[0,-.2,-.15],upperarm_:[.35,-.4,-.1],lowerarm_:[.35,-.2,0],hand_:[.4,0,0],thigh_:[-.42,0,0],calf_:[.25,0,0],foot_:[-.13,0,0],tail_01:[-.15,.2,0],tail_02:[-.1,.25,0],tail_03:[0,.25,0],at:[0,-.01,.07]}
const sars={pelvis:[-.06,.1,0],spine_01:[-.12,.1,0],spine_02:[-.16,.12,0],neck_01:[-.25,.15,0],neck_02:[-.1,.1,0],Head:[.15,.2,.12],wing_01_:[0,.25,.22],wing_03_:[0,.1,.15],upperarm_:[-.4,0,.3],thigh_:[.06,0,0],tail_02:[0,-.25,0],tail_04:[0,-.25,0],at:[0,0,-.03]}
const diz={pelvis:[.45,0,.06],spine_01:[.15,0,0],spine_02:[.12,0,0],neck_01:[-.1,.2,0],Head:[-.1,.2,.15],wing_01_:[0,-.1,-.25],wing_03_:[0,0,-.2],upperarm_:[-.3,0,.2],thigh_:[-.75,0,0],calf_:[1.15,0,0],foot_:[-.55,0,0],tail_01:[-.4,0,0],at:[0,-.07,.05]}
const yat={pelvis:[1.38,0,.08],spine_01:[.08,0,0],spine_02:[.04,0,0],neck_01:[.06,.15,.05],neck_02:[-.1,.15,.05],Head:[-1.25,.1,.15],wing_01_:[-.12,0,-.12],wing_02_:[0,0,-.15],wing_03_:[-.08,0,-.1],wing_04_:[-.1,0,-.1],upperarm_:[-1,.4,.5],lowerarm_:[-.4,.3,0],hand_:[-.4,0,0],thigh_:[-.12,0,.3],calf_:[.25,0,0],foot_:[.6,0,0],tail_01:[-1.15,.05,0],tail_02:[-.42,.1,0],tail_03:[-.02,.1,0],tail_04:[.2,.1,0],tail_05:[.1,.1,0],at:[0,-.2,-.14]}
const list={idle:clip(3.2,12,u=>({spine_01:[.02*sin(u),0,0],spine_02:[.035*sin(u,-.05),0,0],neck_01:[.05*sin(u,-.15),.05*sin(u),0],neck_02:[.04*sin(u,-.22),.05*sin(u,-.1),0],Head:[-.07*sin(u,-.15),.06*sin(u,-.15),0],wing_01_:[0,.05*sin(u,-.1),.09*sin(u)],wing_02_:[0,0,.05*sin(u,-.08)],wing_03_:[0,.05*sin(u,-.15),.08*sin(u,-.12)],wing_04_:[0,.06*sin(u,-.2),.08*sin(u,-.2)],upperarm_:[.07*sin(u,-.1),0,.05*sin(u)],lowerarm_:[-.08*sin(u,-.2),0,0],...tail(u,.13)})),
walk:clip(1.2,15,u=>{let L=(s,f)=>({['thigh_'+s]:[-.42*sin(u,f),0,0],['calf_'+s]:[.12+.42*Math.max(0,sin(u,f+.25)),0,0],['foot_'+s]:[.3*sin(u,f)-.1-.25*Math.max(0,sin(u,f+.25)),0,0]});return{pelvis:[.12,.07*sin(u),.05*sin(u,.25)],spine_01:[.03*sin(u*2),-.05*sin(u),-.04*sin(u,.25)],spine_02:[.04,-.05*sin(u),-.03*sin(u,.25)],neck_01:[.03*sin(u*2,-.1),.03*sin(u),0],Head:[-.14-.04*sin(u*2,-.1),0,0],wing_01_:[0,.05,.08*sin(u*2)],wing_03_:[0,0,.07*sin(u*2,-.15)],wing_04_:[0,0,.08*sin(u*2,-.25)],upperarm_l:[.22*sin(u),0,0],upperarm_r:[-.22*sin(u),0,0],...L('l',0),...L('r',.5),...tail(u,.2,-.03)}}),
atk:clip(1.2,20,u=>plus(keys([[0,{}],[.52,kalk],[.62,kalk],[.8,vur],[.87,vur],[1,{}]],u),{Head:[0,0,.05*sin(u*2)]})),
hit:clip(.5,20,u=>keys([[0,{}],[.3,sars],[1,{}]],u)),
die:clip(1.8,15,u=>keys([[0,{}],[.16,sars],[.45,diz],[.8,yat],[1,yat]],u))}
const {die,...ayak}=list
zemin(ayak,M,W,pos,par,(x,h,d)=>h<.1&&d>.17-KAY);zemin({die},M,W,pos,par,(x,h,d)=>h<.1&&d>.17-KAY||Math.abs(x)<.12&&h>.3&&h<.8)
paketle(path.join(OUT,NAME+'.bin'),NAME,J,par,M,W,list,{agirlik:[.25,.25,.25,4,4]})
