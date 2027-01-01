// Tripo karakterini ya da tam takım zırhı oyunun iskeletine giydirir: node karakter/yap.mjs <govde|t1|t1c|t2> <model.glb> <hero.bin> <hazırlık klasörü> <çıktı.bin>  (npm: three meshoptimizer)
// Modeli küçültür, duruşunu iskelete uydurur, kemik ağırlığı verir, takılıp çıkan parçalara ayırır (gövde: hero.bin'deki skin_* adları, zırh: kask, göğüs, pantolon, eldiven, bot). renk/orm/norm.img hazırlık klasörüne çıkar.
import fs from 'fs';import {Vector3,Quaternion} from 'three';import {MeshoptSimplifier as MS} from 'meshoptimizer';import {yukle,yumusat} from '../boss/ortak.mjs'
const [,,KIND,GLB,HERO,OUT,FILE]=process.argv,V=(...a)=>new Vector3(...a),T1C=KIND=='t1c',T1=KIND=='t1'||T1C,T2=KIND!='govde',S=T1?1.86:T2?1.93:1.84 // T2: tam takım zırh, T1: onun lacivert şövalye olanı (oyunda T0), T1C: koyu çelik pençe zırhı (oyunda T1)
const hb=fs.readFileSync(HERO),bones=JSON.parse(hb.subarray(4,4+hb.readUInt32LE(0))).bones,id=n=>bones.findIndex(b=>b[0]==n),at=n=>V(...bones[id(n)][2])
const M=yukle(GLB,OUT),{P,N,U,I,n}=M,B=bones.length;for(let i=0;i<P.length;i++)P[i]*=S
const st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k
// J: modelin eklemleri (sol taraf), G: iskeletin eklemleri
const J=T1C?{sho:V(.225,1.44,-.02),elb:V(.35,1.222,-.005),wri:V(.472,1.032,.055),hip:V(.122,1.0,0),knee:V(.15,.605,-.01),ank:V(.184,.12,-.05)}:T1?{sho:V(.21,1.44,-.02),elb:V(.308,1.232,-.005),wri:V(.43,1.035,.055),hip:V(.12,1.0,0),knee:V(.148,.6,-.01),ank:V(.178,.12,-.05)}:T2?{sho:V(.215,1.45,-.015),elb:V(.395,1.23,.005),wri:V(.535,1.03,.06),hip:V(.125,1.03,0),knee:V(.155,.62,-.01),ank:V(.185,.135,-.06)}:{sho:V(.205,1.43,-.03),elb:V(.327,1.19,-.032),wri:V(.452,.965,.04),hip:V(.115,.96,0),knee:V(.147,.53,-.04),ank:V(.158,.11,-.065)}
const G={sho:at('upperarm_l'),elb:at('lowerarm_l'),wri:at('hand_l'),hip:at('thigh_l'),knee:at('calf_l'),ank:at('foot_l')}
G.sho.add(V(.012,.004,.012));G.hip.x+=.016;G.knee.x+=.018;G.ank.add(V(.02,.042,-.004));J.hand=J.wri.clone().add(T1?V(.04,-.2,.06):T2?V(.1,-.19,.055):V(.07,-.165,.02))
if(T2){G.sho.add(V(.022,.006,0));G.hip.x+=.012;G.knee.x+=.012;G.ank.add(V(.01,.03,0))}
;G.hand=G.wri.clone().add(V(.01,-1,.06).normalize().multiplyScalar(J.hand.distanceTo(J.wri)))
const seg=(A,C,A2,C2,wide=1)=>{let d=C.clone().sub(A),e=C2.clone().sub(A2),k=e.length()/d.length();d.normalize();e.normalize();let q=new Quaternion().setFromUnitVectors(d,e);return p=>{let r=p.clone().sub(A),u=r.dot(d);r.addScaledVector(d,-u).multiplyScalar(wide);return r.applyQuaternion(q).addScaledVector(e,u*k).add(A2)}}
const mv={upperarm:seg(J.sho,J.elb,G.sho,G.elb,.9),lowerarm:seg(J.elb,J.wri,G.elb,G.wri,.92),hand:seg(J.wri,J.hand,G.wri,G.hand,.95),thigh:seg(J.hip,J.knee,G.hip,G.knee,.93),calf:seg(J.knee,J.ank,G.knee,G.ank,.92),
foot:p=>V(G.ank.x+(p.x-J.ank.x)*.93,p.y*G.ank.y/J.ank.y-.012,G.ank.z+(p.z-J.ank.z)*.95),torso:p=>T1?V(p.x*.99,.97+(p.y-1)*.985,p.z*.98-.025):T2?V(p.x*.97,.97+(p.y-1.03)*.985,p.z*.97-.03):V(p.x*.97,p.y-.008,p.z*.97-.026),Head:p=>T1?V(p.x*1.05,1.575+(p.y-1.6)*1.05,p.z*1.05-.02):T2?V(p.x*1.06,1.58+(p.y-1.65)*1.06,p.z*1.06-.03):V(p.x,p.y-.008,p.z-.022)}
mv.ball=mv.foot
const away=(p,A,C)=>{let d=C.clone().sub(A),u=Math.min(1,Math.max(0,p.clone().sub(A).dot(d)/d.lengthSq()));return p.distanceTo(A.clone().addScaledVector(d,u))}
// zırh: omuzluk kolla yarı yarıya, kalça plakası bacakla yarı yarıya oynar; kask bütünüyle kafadadır
const isHelm=p=>p.y>(T1C?1.652-.45*Math.max(0,p.z-.02):T1?1.632-.5*Math.max(0,p.z-.02):1.69-.4*Math.max(0,p.z-.03))&&p.x<(T1&&!T1C?.105:.13),isTas=p=>p.y>(T1C?.775:.825)&&p.y<1.12&&p.x>.06&&(away(p,J.hip,J.knee)>(T1?.098:.112)||p.y>1.05),isPad=p=>p.x>(T1?.112:.14)&&p.y>1.5||p.x>.2&&p.y>1.25&&away(p,J.sho,J.elb)>(T1C?.085:.105)
function plateWeights(p){let o={},add=(k,v)=>{if(v>1e-4)o[k]=(o[k]||0)+v}
if(isHelm(p))return{Head:1}
if(isPad(p)){let k=st(T1?.11:.14,.3,p.x);return{upperarm:.3+.3*k,clavicle:.5-.2*k,spine_03:.2-.1*k}}
let arm=p.y>1.3?(T1?st(.17,.23,p.x):st(.19,.25,p.x)):p.y>.75&&p.x>(T1?mix(.3,.187,st(1,1.27,p.y)):mix(.285,.225,st(1.05,1.27,p.y)))?1:0
if(arm>0){let u=along(p,J.sho,J.elb),v=along(p,J.elb,J.wri),low=st(.86,1.1,u),h=st(.92,1.06,v);if(v>-.02&&away(p,J.elb,J.wri)>.05&&u>.8)low=1
add('hand',arm*low*h);add('lowerarm',arm*low*(1-h));add('upperarm',arm*(1-low))}
let b=1-arm
if(b>0){let tas=isTas(p),leg=tas&&!T1?.5*st(1.1,.95,p.y)*st(.05,.13,p.x):(T1?1-st(.8,1.08,p.y):1-st(.9,1.04,p.y))*mix(1,st(T1?-.05:0,T1?.1:.07,p.x),T1?st(.76,.9,p.y):+(p.y>.9)),k=p.y>.5&&p.z>.055?.5:st(.54,.66,p.y),f=st(.13,.24,p.y),ball=st(.05,.1,p.z)*(1-f)
if(p.y<.6&&p.y>.5&&p.z<=.055)k=st(.57,.66,p.y)
add('thigh',b*leg*k);add('calf',b*leg*(1-k)*f);add('ball',b*leg*(1-k)*ball);add('foot',b*leg*(1-k)*(1-f-ball))
let t=b*(1-leg),s1=st(1.08,1.18,p.y),s2=st(1.18,1.29,p.y),s3=st(1.3,1.42,p.y),nk=st(1.58,1.66,p.y)*(1-st(.11,.14,p.x))
add('pelvis',t*(1-s1));add('spine_01',t*s1*(1-s2));add('spine_02',t*s2*(1-s3));add('spine_03',t*s3*(1-nk));add('neck_01',t*nk)}
return o}
const along=(p,A,C)=>{let d=C.clone().sub(A);return p.clone().sub(A).dot(d)/d.lengthSq()}
function weights(p){let o={},add=(k,v)=>{if(v>1e-4)o[k]=(o[k]||0)+v}
// kol: koltuk altının üstünde eklemden geçen eğik sınır, altında aradaki boşluk
let line=p.y<1.3?mix(.3,.2,st(.95,1.29,p.y)):mix(.2,.195,st(1.3,1.5,p.y)),soft=mix(.004,.045,st(1.28,1.42,p.y)),arm=p.y>1.54?0:st(line-soft,line+soft,p.x)
if(p.y<1.25&&p.y>.75)arm=p.x>(p.y>1.15?mix(.235,.2,st(1.15,1.25,p.y)):.255)?1:0
if(arm>0){let u=along(p,J.sho,J.elb),low=st(.84,1.14,u),h=st(.88,1.06,along(p,J.elb,J.wri)),cl=(1-st(-.05,.3,u))*.3
add('hand',arm*low*h);add('lowerarm',arm*low*(1-h));add('upperarm',arm*(1-low)*(1-cl));add('clavicle',arm*(1-low)*cl)}
let b=1-arm
if(b>0){let leg=1-st(.84,1.02,p.y+(p.z<-.05?.03:0)),k=st(.44,.62,p.y),f=st(.08,.2,p.y),ball=st(.03,.09,p.z)*(1-f);leg*=p.y>.8?mix(.5,1,st(0,.07,p.x)):1
add('thigh',b*leg*k);add('calf',b*leg*(1-k)*f);add('ball',b*leg*(1-k)*ball);add('foot',b*leg*(1-k)*(1-f-ball))
let t=b*(1-leg),s1=st(1.02,1.12,p.y),s2=st(1.12,1.23,p.y),s3=st(1.24,1.37,p.y),nk=st(1.5,1.56,p.y+(p.z>.03?.015:0)),hd=st(1.56,1.64,p.y+(p.z>.03?.035:0)),cl=st(.07,.17,p.x)*st(1.34,1.45,p.y)*.55
add('pelvis',t*(1-s1));add('spine_01',t*s1*(1-s2));add('spine_02',t*s2*(1-s3));add('spine_03',t*s3*(1-nk)*(1-cl));add('clavicle',t*s3*(1-nk)*cl);add('neck_01',t*nk*(1-hd));add('Head',t*nk*hd)}
return o}
// ağırlıkları ağ üstünde yumuşat (eklemlerde keskin kat olmasın), sonra duruşu onlarla karıştır
const W=new Float32Array(n*B),raw=P.slice(),key=(k,s)=>id(/pelvis|spine|neck|Head/.test(k)?k:k+s)
for(let i=0;i<n;i++){let s=P[i*3]<0?'_r':'_l',w=(T2?plateWeights:weights)(V(Math.abs(P[i*3]),P[i*3+1],P[i*3+2]));for(let k in w)W[i*B+key(k,s)]=w[k]}
yumusat(W,M,B,T1?4:T2?2:6)
const names=bones.map(b=>b[0].replace(/_[lr]$/,'')),side=bones.map(b=>/_r$/.test(b[0])?-1:1)
// parmaklar kılıç sapını saracak biçimde kıvrılır: a aşağı, n avuç yönü, f ileri. Başparmak yalnız hafif kapanır
function curl(q){let a=G.wri.y-q.y,m=G.wri.x-q.x+.01,f=q.z-G.wri.z,a0=.1,r=T2?.026:.022,th0=st(.035,.055,f)*(1-st(.1,.13,a));let k=Math.max(0,a-a0);f=mix(f,f*.85,st(.05,.14,a))
if(k>0){let th=Math.min(k/r,2.9),rest=k-th*r,c=r+.01-m;m=r+.01-c*Math.cos(th)+rest*Math.sin(th);a=a0+c*Math.sin(th)+rest*Math.cos(th)}
m+=th0*.022;return V(G.wri.x+.01-m,G.wri.y-a,G.wri.z+f)}
function put(p,i,w){let o=V();for(let b=0;b<B;b++){let v=w[i*B+b];if(v<1e-4)continue;let k=names[b],q=V(p.x*side[b],p.y,p.z),t=/upper|lower|hand|thigh|calf|foot|ball|clav/.test(k);if(!t)q.x=p.x
q=k=='hand'?curl(mv.hand(q)):k=='clavicle'?mv.torso(q).lerp(mv.upperarm(q),st(.15,.24,q.x)):(mv[k]||(k=='Head'||k=='neck_01'?mv.Head:mv.torso))(q);if(t)q.x*=side[b];o.addScaledVector(q,v)}return o}
for(let i=0;i<n;i++){let s=0;for(let b=0;b<B;b++)s+=W[i*B+b];for(let b=0;b<B;b++)W[i*B+b]/=s
let p=V(raw[i*3],raw[i*3+1],raw[i*3+2]),q=put(p,i,W),h=.0015,D=[V(1,0,0),V(0,1,0),V(0,0,1)].map(d=>put(p.clone().addScaledVector(d,h),i,W).sub(put(p.clone().addScaledVector(d,-h),i,W)))
let m=D[1].clone().cross(D[2]).multiplyScalar(N[i*3]).add(D[2].clone().cross(D[0]).multiplyScalar(N[i*3+1])).add(D[0].clone().cross(D[1]).multiplyScalar(N[i*3+2])).normalize();P.set(q.toArray(),i*3);N.set(m.toArray(),i*3)}
// T1 eteğinin alt yüzü koşarken kenar ışığında bembeyaz parlıyordu: normali öne (arkada geriye) çevrilir
if(T1)for(let i=0;i<n;i++)if(Math.abs(P[i*3])<.12&&P[i*3+1]>.68&&P[i*3+1]<.92&&N[i*3+1]<-.25)N.set(V(N[i*3]*.3,-.1,P[i*3+2]>-.02?1:-1).normalize().toArray(),i*3)
// küçültme: kafa ayrı ve daha sık örgülü kalır
const PARTS=T2?['helm','chest','pants','gloves','boots']:['head','neck','torso','upperarm','forearm','hand','thigh','calf','foot'],BUD=JSON.parse(process.env.BUD||(T2?'{"helm":3200,"chest":10500,"pants":2600,"gloves":3600,"boots":2600}':'{"head":4000,"neck":300,"torso":1900,"upperarm":900,"forearm":800,"hand":1800,"thigh":1300,"calf":1000,"foot":1100}')),lists=PARTS.map(()=>[])
for(let t=0;t<I.length;t+=3){let v=[I[t],I[t+1],I[t+2]],c=[0,1,2].map(k=>v.reduce((a,i)=>a+raw[i*3+k],0)/3),x=Math.abs(c[0]),y=c[1],p=V(x,y,c[2]),g={};for(let i of v)for(let b=0;b<B;b++)g[names[b]]=(g[names[b]]||0)+W[i*B+b]/3
let arm=(g.upperarm||0)+(g.lowerarm||0)+(g.hand||0)>.5,k
if(T2){let u=along(p,J.elb,J.wri);k=isHelm(p)?0:isPad(p)?1:arm?(u>.04||u>-.35&&away(p,J.elb,J.wri)>(T1?.068:.085)&&p.y<1.33&&along(p,J.sho,J.elb)>.7?3:1):isTas(p)||p.y>1.0?1:p.y>.59||p.y>.5&&p.z>.055?2:4}
else if(arm){let a=along(p,J.elb,J.wri);k=(g.hand||0)>.5?5:a>-.06?4:3}
else k=y>1.575&&x<.13?0:y>1.545-(c[2]>-.02?.09:0)+x*.15&&x<.13?1:y>.94?2:y>.52?6:y>.16?7:8
lists[k].push(...v)}
const A5=new Float32Array(n*5);for(let i=0;i<n;i++){A5.set(N.subarray(i*3,i*3+3),i*5);A5[i*5+3]=U[i*2];A5[i*5+4]=U[i*2+1]}
let all=[],parts={};PARTS.forEach((k,j)=>{let [i,e]=MS.simplifyWithAttributes(Uint32Array.from(lists[j]),P,3,A5,5,k=='head'?[.5,.5,.5,1.5,1.5]:[.25,.25,.25,1,1],null,BUD[k]*3,1,['LockBorder']);parts[T2?k:'skin_'+k]=[all.length,i.length];console.log(k,lists[j].length/3,'->',i.length/3,'hata',e.toFixed(4));for(let v of i)all.push(v)})
let map=new Map,x=new Uint16Array(all.length);all.forEach((v,i)=>{if(!map.has(v))map.set(v,map.size);x[i]=map.get(v)});let c=map.size,e=2,p=new Int16Array(c*3),q=new Int8Array(c*4),u=new Uint16Array(c*2),jj=new Uint8Array(c*4),ww=new Uint8Array(c*4)
for(let [a,k] of map){for(let z=0;z<3;z++){p[k*3+z]=Math.round(P[a*3+z]/e*32767);q[k*4+z]=Math.round(N[a*3+z]*127)}for(let z=0;z<2;z++)u[k*2+z]=Math.round(Math.min(1,Math.max(0,U[a*2+z]))*65535)
let l=[...Array(B).keys()].map(z=>[z,W[a*B+z]]).sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,z)=>a+z[1],0),left=255;for(let z=3;z>=0;z--){let r=z?Math.min(left,Math.round(l[z][1]/s*255)):left;left-=r;jj[k*4+z]=l[z][0];ww[k*4+z]=r}}
let ch=[],off=0;const add=a=>{let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;ch.push(b);off+=b.length;let z=(4-off%4)%4;if(z){ch.push(Buffer.alloc(z));off+=z}return o}
let meta={name:KIND,n:c,i:x.length,e,p:add(p),q:add(q),u:add(u),uv:[0,0,1,1],j:add(jj),w:add(ww),x:add(x)},head=Buffer.from(JSON.stringify({meta:[meta],parts}));while(head.length%4)head=Buffer.concat([head,Buffer.from(' ')])
let len=Buffer.alloc(4);len.writeUInt32LE(head.length);fs.writeFileSync(FILE,Buffer.concat([len,head,...ch]));console.log('üçgen',x.length/3,'köşe',c,'bayt',4+head.length+off)
